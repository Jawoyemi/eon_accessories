package services

import (
	"crypto/hmac"
	"crypto/sha512"
	"encoding/hex"
	"fmt"
	"os"
	"time"

	"github.com/go-resty/resty/v2"
	"github.com/google/uuid"
)

type PaystackService struct {
	client *resty.Client
	secret string
}

func NewPaystackService() *PaystackService {
	secret := os.Getenv("PAYSTACK_SECRET_KEY")
	if secret == "" {
		fmt.Println("CRITICAL: PAYSTACK_SECRET_KEY is missing in environment!")
	}

	client := resty.New().
		SetBaseURL("https://api.paystack.co").
		SetHeader("Authorization", "Bearer "+secret).
		SetHeader("Content-Type", "application/json").
		SetTimeout(30 * time.Second). // Increased from 10s for unstable connections
		SetRetryCount(5).             // Increased retries
		SetRetryWaitTime(1 * time.Second).
		SetRetryMaxWaitTime(10 * time.Second)

	return &PaystackService{
		client: client,
		secret: secret,
	}
}

func (s *PaystackService) GenerateReference() string {
	return fmt.Sprintf("PAY-%s", uuid.New().String())
}

func (s *PaystackService) VerifySignature(payload []byte, signature string) bool {
	hash := hmac.New(sha512.New, []byte(s.secret))
	hash.Write(payload)
	expectedSignature := hex.EncodeToString(hash.Sum(nil))
	return hmac.Equal([]byte(expectedSignature), []byte(signature))
}

type InitializeResponse struct {
	Status  bool   `json:"status"`
	Message string `json:"message"`
	Data    struct {
		AuthorizationURL string `json:"authorization_url"`
		AccessCode       string `json:"access_code"`
		Reference        string `json:"reference"`
	} `json:"data"`
}

func (s *PaystackService) InitializeTransaction(email string, amount float64, reference string, orderID uint, callbackURL string) (*InitializeResponse, error) {
	// Paystack expects amount in kobo (multiply by 100)
	amountInKobo := int64(amount * 100)

	var result InitializeResponse
	resp, err := s.client.R().
		SetBody(map[string]interface{}{
			"email":        email,
			"amount":       amountInKobo,
			"reference":    reference,
			"callback_url": callbackURL,
			"metadata": map[string]interface{}{
				"order_id": orderID,
			},
		}).
		SetResult(&result).
		Post("/transaction/initialize")

	if err != nil {
		return nil, err
	}

	if !resp.IsSuccess() {
		return nil, fmt.Errorf("paystack initialization failed: %s", resp.String())
	}

	return &result, nil
}

type VerificationResponse struct {
	Status  bool   `json:"status"`
	Message string `json:"message"`
	Data    struct {
		Status          string    `json:"status"`
		Reference       string    `json:"reference"`
		Amount          int64     `json:"amount"` // Paystack returns amount in kobo (int)
		PaidAt          time.Time `json:"paid_at"`
		GatewayResponse string    `json:"gateway_response"`
	} `json:"data"`
}

func (s *PaystackService) VerifyTransaction(reference string) (*VerificationResponse, error) {
	var result VerificationResponse
	resp, err := s.client.R().
		SetResult(&result).
		Get("/transaction/verify/" + reference)

	if err != nil {
		return nil, err
	}

	if !resp.IsSuccess() {
		return nil, fmt.Errorf("paystack verification failed: %s", resp.String())
	}

	return &result, nil
}
