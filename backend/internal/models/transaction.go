package models

import "time"

type Transaction struct {
	ID           uint      `gorm:"primaryKey" json:"id"`
	Type         string    `gorm:"index;not null" json:"type"`
	CollectionID uint      `gorm:"index" json:"collection_id"`
	FromAddress  string    `json:"from_address"`
	ToAddress    string    `json:"to_address"`
	Price        string    `json:"price"`
	TxHash       string    `json:"tx_hash"`
	CreatedAt    time.Time `json:"created_at"`
}
