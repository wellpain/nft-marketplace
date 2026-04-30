package services

import (
	"nft-marketplace-backend/internal/database"
	"nft-marketplace-backend/internal/models"
)

type CollectionService struct{}

func NewCollectionService() *CollectionService {
	return &CollectionService{}
}

func (s *CollectionService) Create(req CreateCollectionReq) (*models.Collection, error) {
	collection := models.Collection{
		Name:           req.Name,
		Description:    req.Description,
		ImageURL:       req.ImageURL,
		CreatorAddress: req.CreatorAddress,
		OwnerAddress:   req.CreatorAddress,
		Status:         "pending",
		ContractAddress: req.ContractAddress,
	}
	if err := database.DB.Create(&collection).Error; err != nil {
		return nil, err
	}
	return &collection, nil
}

func (s *CollectionService) GetByID(id uint) (*models.Collection, error) {
	var c models.Collection
	if err := database.DB.First(&c, id).Error; err != nil {
		return nil, err
	}
	return &c, nil
}

func (s *CollectionService) List(status string, page, limit int) ([]models.Collection, int64, error) {
	var collections []models.Collection
	var total int64

	query := database.DB.Model(&models.Collection{})
	if status != "" {
		query = query.Where("status = ?", status)
	}
	query.Count(&total)

	offset := (page - 1) * limit
	if err := query.Order("created_at DESC").Offset(offset).Limit(limit).Find(&collections).Error; err != nil {
		return nil, 0, err
	}
	return collections, total, nil
}

func (s *CollectionService) ListByOwner(ownerAddress string) ([]models.Collection, error) {
	var collections []models.Collection
	err := database.DB.Where("owner_address = ? AND status = ?", ownerAddress, "minted").
		Order("created_at DESC").Find(&collections).Error
	return collections, err
}

func (s *CollectionService) ListPending(page, limit int) ([]models.Collection, int64, error) {
	return s.List("pending", page, limit)
}

func (s *CollectionService) Approve(id uint) error {
	return database.DB.Model(&models.Collection{}).Where("id = ?", id).
		Update("status", "approved").Error
}

func (s *CollectionService) Reject(id uint) error {
	return database.DB.Model(&models.Collection{}).Where("id = ?", id).
		Update("status", "rejected").Error
}

func (s *CollectionService) MarkMinted(id uint, tokenID uint64, txHash string) error {
	return database.DB.Model(&models.Collection{}).Where("id = ?", id).Updates(map[string]interface{}{
		"status":   "minted",
		"token_id": tokenID,
	}).Error
}

func (s *CollectionService) UpdateOwner(id uint, newOwner string) error {
	return database.DB.Model(&models.Collection{}).Where("id = ?", id).
		Update("owner_address", newOwner).Error
}

type CreateCollectionReq struct {
	Name            string `json:"name" binding:"required"`
	Description     string `json:"description"`
	ImageURL        string `json:"image_url" binding:"required"`
	CreatorAddress  string `json:"creator_address" binding:"required"`
	ContractAddress string `json:"contract_address"`
}
