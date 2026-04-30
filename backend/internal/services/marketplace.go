package services

import (
	"nft-marketplace-backend/internal/database"
	"nft-marketplace-backend/internal/models"
)

type MarketplaceService struct{}

func NewMarketplaceService() *MarketplaceService {
	return &MarketplaceService{}
}

func (s *MarketplaceService) RecordTransaction(tx *models.Transaction) error {
	return database.DB.Create(tx).Error
}

func (s *MarketplaceService) GetListings() ([]models.Collection, error) {
	var collections []models.Collection
	err := database.DB.Where("status = ?", "minted").
		Order("created_at DESC").Find(&collections).Error
	return collections, err
}
