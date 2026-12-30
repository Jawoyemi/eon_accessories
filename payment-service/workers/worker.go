package workers

import (
	"log"
	"os"
	"strings"
	"time"

	"github.com/go-resty/resty/v2"
)

type TaskType string

const (
	TaskSendEmail       TaskType = "SEND_EMAIL"
	TaskGenerateInvoice TaskType = "GENERATE_INVOICE"
)

type Task struct {
	Type    TaskType
	OrderID uint
	Data    interface{}
	Amount  float64
}

var TaskQueue = make(chan Task, 100)

func StartWorker() {
	go func() {
		client := resty.New().
			SetTimeout(30 * time.Second). // Sync with main service
			SetRetryCount(5).
			SetRetryWaitTime(2 * time.Second)

		fastApiURL := os.Getenv("FASTAPI_URL")
		if fastApiURL == "" {
			fastApiURL = "http://localhost:8000"
		} else if !strings.Contains(fastApiURL, "://") {
			fastApiURL = "http://" + fastApiURL
		}

		for task := range TaskQueue {
			processTask(task, client, fastApiURL)
		}
	}()
}

func processTask(task Task, client *resty.Client, fastApiURL string) {
	log.Printf("Processing background task: %s for Order: %d", task.Type, task.OrderID)

	switch task.Type {
	case TaskSendEmail:
		// Call FastAPI internal endpoint to mark paid, decrement stock, and send email
		internalKey := os.Getenv("INTERNAL_API_KEY")

		payload := map[string]interface{}{
			"order_id":  task.OrderID,
			"reference": task.Data, // The payment reference passed in task.Data
			"amount":    task.Amount,
		}

		resp, err := client.R().
			SetHeader("x-internal-key", internalKey).
			SetBody(payload).
			Post(fastApiURL + "/api/internal/payment-success-notification")

		if err != nil {
			log.Printf("Failed to notify FastAPI for Order %d: %v", task.OrderID, err)
		} else if !resp.IsSuccess() {
			log.Printf("FastAPI returned error for Order %d: %s", task.OrderID, resp.String())
		} else {
			log.Printf("Email notification triggered for Order: %d", task.OrderID)
		}

	case TaskGenerateInvoice:
		// Logic to generate invoice (could also be internal FastAPI call)
		log.Printf("Invoice generation queued for Order: %d", task.OrderID)
	default:
		log.Printf("Unknown task type: %s", task.Type)
	}
}
