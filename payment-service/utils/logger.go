package utils

import (
	"log"
	"os"
)

var ErrorLogger *log.Logger

func init() {
	file, err := os.OpenFile("payment_errors.log", os.O_APPEND|os.O_CREATE|os.O_WRONLY, 0666)
	if err != nil {
		log.Fatal(err)
	}

	ErrorLogger = log.New(file, "ERROR: ", log.Ldate|log.Ltime|log.Lshortfile)
}

func LogPaymentError(reference string, orderID uint, err error) {
	ErrorLogger.Printf("Payment Error | Ref: %s | OrderID: %d | Error: %v", reference, orderID, err)
}
