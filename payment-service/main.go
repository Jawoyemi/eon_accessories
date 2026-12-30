package main

import (
	"log"
	"net/http"
	"os"

	"eon-payment-service/config"
	"eon-payment-service/controllers"
	"eon-payment-service/jobs"
	"eon-payment-service/services"
	"eon-payment-service/workers"

	"github.com/gin-gonic/gin"
)

func main() {
	// Set Gin to Release Mode for cleaner logs
	gin.SetMode(gin.ReleaseMode)

	// Load local .env values before checking required service configuration.
	config.LoadEnv()
	if os.Getenv("PAYMENT_API_KEY") == "" {
		log.Fatal("PAYMENT_API_KEY must be configured")
	}

	// 1. Load config
	config.ConnectDB()

	// 2. Initialize Services
	ps := services.NewPaystackService()
	pc := controllers.NewPaymentController(ps)

	// 3. Start Background Workers
	workers.StartWorker()
	jobs.StartReconciliationJob(ps, pc)

	// 4. Setup Router
	r := gin.Default()

	// Secure proxies (Silences the warning and prevents IP spoofing)
	r.SetTrustedProxies([]string{"127.0.0.1"})

	// Logging middleware for errors as requested
	r.Use(gin.Recovery())
	r.GET("/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"status": "healthy"})
	})

	api := r.Group("/api/payments")
	{
		api.POST("/initialize", pc.InitializePayment)
		api.GET("/verify/:reference", pc.VerifyPayment)
		api.POST("/webhook", pc.Webhook)
	}

	// 5. Start Server
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	log.Printf("Payment service starting on port %s", port)
	if err := r.Run(":" + port); err != nil {
		log.Fatal("Failed to run server:", err)
	}
}
