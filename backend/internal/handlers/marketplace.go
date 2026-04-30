package handlers

import (
	"net/http"

	"nft-marketplace-backend/internal/models"
	"nft-marketplace-backend/internal/services"

	"github.com/gin-gonic/gin"
)

type MarketplaceHandler struct {
	svc   *services.MarketplaceService
	colSvc *services.CollectionService
	txSvc  *services.TransactionService
}

func NewMarketplaceHandler(svc *services.MarketplaceService, colSvc *services.CollectionService, txSvc *services.TransactionService) *MarketplaceHandler {
	return &MarketplaceHandler{svc: svc, colSvc: colSvc, txSvc: txSvc}
}

type RecordTxReq struct {
	Type         string `json:"type" binding:"required"`
	CollectionID uint   `json:"collection_id" binding:"required"`
	FromAddress  string `json:"from_address"`
	ToAddress    string `json:"to_address"`
	Price        string `json:"price"`
	TxHash       string `json:"tx_hash" binding:"required"`
}

func (h *MarketplaceHandler) RecordTransaction(c *gin.Context) {
	var req RecordTxReq
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	tx := &models.Transaction{
		Type:         req.Type,
		CollectionID: req.CollectionID,
		FromAddress:  req.FromAddress,
		ToAddress:    req.ToAddress,
		Price:        req.Price,
		TxHash:       req.TxHash,
	}

	if err := h.svc.RecordTransaction(tx); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	// If buy, update owner
	if req.Type == "buy" {
		h.colSvc.UpdateOwner(req.CollectionID, req.ToAddress)
	}

	c.JSON(http.StatusCreated, tx)
}

func (h *MarketplaceHandler) Listings(c *gin.Context) {
	collections, err := h.svc.GetListings()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, collections)
}
