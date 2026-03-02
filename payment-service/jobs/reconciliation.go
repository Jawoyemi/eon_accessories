package jobs

import (
	"fmt"
	"log"
	"time"

	"eon-payment-service/config"
	"eon-payment-service/controllers"
	"eon-payment-service/models"
	"eon-payment-service/services"

	"github.com/robfig/cron/v3"
)

func StartReconciliationJob(ps *services.PaystackService, pc *controllers.PaymentController) {
	c := cron.New()

	// Run every day at midnight
	_, err := c.AddFunc("@daily", func() {
		ReconcilePayments(ps, pc)
	})

	if err != nil {
		log.Fatal("Failed to start reconciliation job:", err)
	}

	c.Start()
}

func ReconcilePayments(ps *services.PaystackService, pc *controllers.PaymentController) {
	log.Println("Starting payment reconciliation...")

	var pendingTransactions []models.Transaction
	// Find transactions older than 1 hour and still pending
	oneHourAgo := time.Now().Add(-1 * time.Hour)
	config.DB.Where("status = ? AND created_at < ?", models.TransactionPending, oneHourAgo).Find(&pendingTransactions)

	for _, tx := range pendingTransactions {
		log.Printf("Re-verifying transaction: %s", tx.Reference)

		result, err := ps.VerifyTransaction(tx.Reference)
		if err != nil {
			log.Printf("Error verifying %s: %v", tx.Reference, err)
			continue
		}

		switch result.Data.Status {
		case "success":
			log.Printf("Transaction %s found to be successful on Paystack during reconciliation", tx.Reference)
			orderTotal, err := controllers.GetOrderTotalForReconciliation(tx.OrderID)
			if err != nil {
				log.Printf("Failed to load order total for %s: %v", tx.Reference, err)
				continue
			}
			amountPaid := float64(result.Data.Amount) / 100
			if amountPaid < orderTotal-0.01 || amountPaid > orderTotal+0.01 {
				log.Printf("Amount mismatch for %s: expected %.2f, got %.2f", tx.Reference, orderTotal, amountPaid)
				continue
			}
			err = pc.HandleSuccessfulPayment(tx.Reference, fmt.Sprintf("RECONCILIATION: %v", result))
			if err != nil {
				log.Printf("Failed to process successful payment for %s: %v", tx.Reference, err)
			}
		case "failed":
			config.DB.Model(&tx).Update("status", models.TransactionFailed)
		}
	}
}
