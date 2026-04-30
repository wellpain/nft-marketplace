package models

import "time"

type Collection struct {
	ID              uint      `gorm:"primaryKey" json:"id"`
	TokenID         uint64    `gorm:"index" json:"token_id"`
	Name            string    `gorm:"not null" json:"name"`
	Description     string    `json:"description"`
	ImageURL        string    `json:"image_url"`
	CreatorAddress  string    `gorm:"index;not null" json:"creator_address"`
	OwnerAddress    string    `gorm:"index;not null" json:"owner_address"`
	Status          string    `gorm:"default:pending;index" json:"status"`
	ContractAddress string    `json:"contract_address"`
	CreatedAt       time.Time `json:"created_at"`
	UpdatedAt       time.Time `json:"updated_at"`
}
