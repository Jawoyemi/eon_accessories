package controllers

import (
	"encoding/json"
	"fmt"
	"io"
	"log"
	"math"
	"net/http"
	"os"
	"strings"
	"time"

	"eon-payment-service/config"
	"eon-payment-service/models"
	"eon-payment-service/services"
	"eon-payment-service/utils"

	"github.com/gin-gonic/gin"
	"github.com/go-resty/resty/v2"
	"gorm.io/gorm"
)

type PaymentController struct {
	paystack *services.PaystackService
}

func NewPaymentController(ps *services.PaystackService) *PaymentController {
	return &PaymentController{paystack: ps}
}

func requirePaymentKey(c *gin.Context) bool {
	apiKey := os.Getenv("PAYMENT_API_KEY")
	if apiKey == "" {
		c.JSON(http.StatusServiceUnavailable, gin.H{"error": "Payment API key is not configured"})
		return false
	}

	provided := c.GetHeader("x-payment-key")
	if provided != apiKey {
		c.JSON(http.StatusForbidden, gin.H{"error": "Invalid payment API key"})
		return false
	}
	return true
}

type orderTotalRow struct {
	Total float64
}

func getOrderTotal(orderID uint) (float64, error) {
	var row orderTotalRow
	if err := config.DB.Table("orders").Select("total").Where("id = ?", orderID).First(&row).Error; err != nil {
		return 0, fmt.Errorf("order not found: %w", err)
	}
	return row.Total, nil
}

// GetOrderTotalForReconciliation exposes order total lookup for background jobs.
func GetOrderTotalForReconciliation(orderID uint) (float64, error) {
	return getOrderTotal(orderID)
}

// InitializePayment handles creating a PENDING transaction and calling Paystack
func (pc *PaymentController) InitializePayment(c *gin.Context) {
	if !requirePaymentKey(c) {
		return
	}
	var input struct {
		OrderID uint    `json:"order_id" binding:"required"`
		Amount  float64 `json:"amount" binding:"required"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	orderTotal, err := getOrderTotal(input.OrderID)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Order not found"})
		return
	}

	if math.Abs(input.Amount-orderTotal) > 0.01 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid amount for order"})
		return
	}

	// DUPLICATE PREVENTION: Check if order already has a successful payment
	var existingSuccess models.Transaction
	if err := config.DB.Where("order_id = ? AND status = ?", input.OrderID, models.TransactionSuccess).First(&existingSuccess).Error; err == nil {
		log.Printf("[PAYMENT] Order %d already has successful payment (ref: %s)", input.OrderID, existingSuccess.Reference)
		c.JSON(http.StatusConflict, gin.H{
			"error":     "Order already paid",
			"reference": existingSuccess.Reference,
			"message":   "This order has already been paid. No new payment needed.",
		})
		return
	}

	var user struct{ Email string }
	err = config.DB.Table("users").
		Select("users.email").
		Joins("join orders on orders.user_id = users.id").
		Where("orders.id = ?", input.OrderID).
		Scan(&user).Error

	if err != nil || user.Email == "" {
		c.JSON(http.StatusNotFound, gin.H{"error": "Order or User not found"})
		return
	}

	// Idempotency: Reuse existing PENDING transaction if one already exists
	var transaction models.Transaction
	res := config.DB.Where("order_id = ? AND status = ?", input.OrderID, models.TransactionPending).First(&transaction)

	reference := ""
	if res.Error == nil {
		reference = transaction.Reference
		log.Printf("[PAYMENT] Reusing existing PENDING transaction (ref: %s) for Order %d", reference, input.OrderID)
		if math.Abs(transaction.Amount-orderTotal) > 0.01 {
			transaction.Amount = orderTotal
			if err := config.DB.Save(&transaction).Error; err != nil {
				utils.LogPaymentError(reference, input.OrderID, err)
				c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update transaction amount"})
				return
			}
		}
	} else {
		reference = pc.paystack.GenerateReference()
		transaction = models.Transaction{
			Reference: reference,
			OrderID:   input.OrderID,
			Amount:    orderTotal,
			Status:    models.TransactionPending,
		}

		if err := config.DB.Create(&transaction).Error; err != nil {
			utils.LogPaymentError(reference, input.OrderID, err)
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create transaction record"})
			return
		}
		log.Printf("[PAYMENT] Created new transaction (ref: %s) for Order %d", reference, input.OrderID)
	}

	frontendURL := os.Getenv("FRONTEND_URL")
	if frontendURL == "" {
		frontendURL = "http://localhost:5173"
	}
	callbackURL := fmt.Sprintf("%s/checkout?status=success&order_id=%d&reference=%s", frontendURL, input.OrderID, reference)

	log.Printf("[PAYMENT] Initializing transaction with Paystack for Order %d (ref: %s)...", input.OrderID, reference)
	psResult, err := pc.paystack.InitializeTransaction(user.Email, orderTotal, reference, input.OrderID, callbackURL)
	if err != nil {
		log.Printf("[PAYMENT] ERROR: Paystack initialization failed for Order %d: %v", input.OrderID, err)
		utils.LogPaymentError(reference, input.OrderID, err)
		c.JSON(http.StatusBadGateway, gin.H{"error": "Failed to initialize payment with gateway"})
		return
	}

	log.Printf("[PAYMENT] Successfully initialized Paystack for Order %d. Redirecting user.", input.OrderID)
	c.JSON(http.StatusOK, psResult)
}

// VerifyPayment manually checks the status (called by frontend on redirect)
func (pc *PaymentController) VerifyPayment(c *gin.Context) {
	if !requirePaymentKey(c) {
		return
	}
	reference := c.Param("reference")
	if reference == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Reference is required"})
		return
	}

	result, err := pc.paystack.VerifyTransaction(reference)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	if result.Data.Status == "success" {
		var transaction models.Transaction
		if err := config.DB.Where("reference = ?", reference).First(&transaction).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Transaction not found"})
			return
		}

		orderTotal, err := getOrderTotal(transaction.OrderID)
		if err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Order not found"})
			return
		}

		amountPaid := float64(result.Data.Amount) / 100
		if math.Abs(amountPaid-orderTotal) > 0.01 {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Payment amount mismatch"})
			return
		}

		err = pc.HandleSuccessfulPayment(reference, fmt.Sprintf("MANUAL_VERIFY: %s", result.Data.GatewayResponse))
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
		c.JSON(http.StatusOK, gin.H{"status": "success", "message": "Payment verified"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"status": result.Data.Status, "message": "Payment not successful yet"})
}

// Webhook handles Paystack notifications
func (pc *PaymentController) Webhook(c *gin.Context) {
	payload, err := io.ReadAll(c.Request.Body)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Failed to read body"})
		return
	}

	signature := c.GetHeader("x-paystack-signature")
	if !pc.paystack.VerifySignature(payload, signature) {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid signature"})
		return
	}

	var event struct {
		Event string `json:"event"`
		Data  struct {
			Reference string `json:"reference"`
			Status    string `json:"status"`
			Amount    int64  `json:"amount"`
		} `json:"data"`
	}

	if err := json.Unmarshal(payload, &event); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid JSON"})
		return
	}

	if event.Event != "charge.success" {
		c.JSON(http.StatusOK, gin.H{"message": "Event ignored"})
		return
	}

	var transaction models.Transaction
	if err := config.DB.Where("reference = ?", event.Data.Reference).First(&transaction).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Transaction not found"})
		return
	}

	amountPaid := float64(event.Data.Amount) / 100
	if math.Abs(amountPaid-transaction.Amount) > 0.01 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Payment amount mismatch"})
		return
	}

	err = pc.HandleSuccessfulPayment(event.Data.Reference, string(payload))
	if err != nil {
		utils.LogPaymentError(event.Data.Reference, 0, err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Webhook processed successfully"})
}

// HandleSuccessfulPayment updates the internal transaction state and notifies FastAPI SYNCHRONOUSLY
// to ensure order is marked as PAID before we mark our transaction as SUCCESS
func (pc *PaymentController) HandleSuccessfulPayment(reference string, rawLog string) error {
	var transaction models.Transaction
	if err := config.DB.Where("reference = ?", reference).First(&transaction).Error; err != nil {
		return fmt.Errorf("transaction not found: %w", err)
	}

	orderTotal, err := getOrderTotal(transaction.OrderID)
	if err != nil {
		return err
	}
	if math.Abs(transaction.Amount-orderTotal) > 0.01 {
		return fmt.Errorf("amount mismatch for order %d", transaction.OrderID)
	}

	// Already processed - idempotent return
	if transaction.Status == models.TransactionSuccess {
		log.Printf("[PAYMENT] Transaction %s already SUCCESS, skipping", reference)
		return nil
	}

	log.Printf("[PAYMENT] Processing successful payment for Order %d (ref: %s)", transaction.OrderID, reference)

	// CRITICAL: Notify FastAPI SYNCHRONOUSLY to mark order as PAID
	// This must succeed before we mark our transaction as SUCCESS
	err = notifyFastAPIPaymentSuccess(transaction.OrderID, reference, transaction.Amount)
	if err != nil {
		log.Printf("[PAYMENT] ERROR: Failed to notify FastAPI for Order %d: %v", transaction.OrderID, err)
		// Don't mark transaction as SUCCESS if FastAPI failed
		// This allows retries via webhook or manual verification
		return fmt.Errorf("failed to update order status: %w", err)
	}

	// Only NOW mark transaction as SUCCESS (after FastAPI confirmed)
	return config.DB.Transaction(func(tx *gorm.DB) error {
		transaction.Status = models.TransactionSuccess
		transaction.Verified = true
		transaction.RawGatewayResponse = rawLog
		if err := tx.Save(&transaction).Error; err != nil {
			return err
		}
		log.Printf("[PAYMENT] SUCCESS: Transaction %s marked as SUCCESS, Order %d is PAID", reference, transaction.OrderID)
		return nil
	})
}

// notifyFastAPIPaymentSuccess calls FastAPI to mark order as paid with retries
func notifyFastAPIPaymentSuccess(orderID uint, reference string, amount float64) error {
	fastApiURL := os.Getenv("FASTAPI_URL")
	if fastApiURL == "" {
		fastApiURL = "http://localhost:8000"
	} else if !strings.Contains(fastApiURL, "://") {
		fastApiURL = "http://" + fastApiURL
	}

	internalKey := os.Getenv("INTERNAL_API_KEY")

	client := resty.New().
		SetTimeout(30 * time.Second).
		SetRetryCount(5).
		SetRetryWaitTime(2 * time.Second).
		SetRetryMaxWaitTime(30 * time.Second)

	payload := map[string]interface{}{
		"order_id":  orderID,
		"reference": reference,
		"amount":    amount,
	}

	log.Printf("[PAYMENT] Calling FastAPI to mark Order %d as PAID...", orderID)

	resp, err := client.R().
		SetHeader("x-internal-key", internalKey).
		SetHeader("Content-Type", "application/json").
		SetBody(payload).
		Post(fastApiURL + "/api/internal/payment-success-notification")

	if err != nil {
		return fmt.Errorf("request failed: %w", err)
	}

	if !resp.IsSuccess() {
		return fmt.Errorf("FastAPI returned error (status %d): %s", resp.StatusCode(), resp.String())
	}

	log.Printf("[PAYMENT] FastAPI confirmed Order %d marked as PAID", orderID)
	return nil
}
