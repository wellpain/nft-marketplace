package services

import (
	"nft-marketplace-backend/internal/database"
	"nft-marketplace-backend/internal/models"
)

type TransactionService struct{}

func NewTransactionService() *TransactionService {
	return &TransactionService{}
}

func (s *TransactionService) Create(tx *models.Transaction) error {
	return database.DB.Create(tx).Error
}

func (s *TransactionService) ListByUser(walletAddress string, page, limit int) ([]models.Transaction, int64, error) {
	var txs []models.Transaction
	var total int64

	query := database.DB.Model(&models.Transaction{}).
		Where("from_address = ? OR to_address = ?", walletAddress, walletAddress)
	query.Count(&total)

	offset := (page - 1) * limit
	err := query.Order("created_at DESC").Offset(offset).Limit(limit).Find(&txs).Error
	return txs, total, err
}

func (s *TransactionService) ListByCollection(collectionID uint) ([]models.Transaction, error) {
	var txs []models.Transaction
	err := database.DB.Where("collection_id = ?", collectionID).
		Order("created_at DESC").Find(&txs).Error
	return txs, err
}
