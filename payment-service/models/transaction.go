package models

import (
	"time"

	"gorm.io/gorm"
)

type TransactionStatus string

const (
	TransactionPending  TransactionStatus = "PENDING"
	TransactionSuccess  TransactionStatus = "SUCCESS"
	TransactionFailed   TransactionStatus = "FAILED"
	TransactionReversed TransactionStatus = "REVERSED"
)

type Transaction struct {
	ID                 uint              `gorm:"primaryKey" json:"id"`
	Reference          string            `gorm:"uniqueIndex;not null" json:"reference"`
	OrderID            uint              `gorm:"not null" json:"order_id"`
	Amount             float64           `gorm:"not null" json:"amount"`
	Status             TransactionStatus `gorm:"type:string;default:'PENDING'" json:"status"`
	Verified           bool              `gorm:"default:false" json:"verified"`
	RawGatewayResponse string            `gorm:"type:text" json:"raw_gateway_response"`
	CreatedAt          time.Time         `json:"created_at"`
	UpdatedAt          time.Time         `json:"updated_at"`
	DeletedAt          gorm.DeletedAt    `gorm:"index" json:"-"`
}
