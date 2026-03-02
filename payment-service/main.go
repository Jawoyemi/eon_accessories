package main

import (
	"log"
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

	// 1. Load config
	config.LoadEnv()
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
