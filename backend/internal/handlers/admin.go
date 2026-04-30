package handlers

import (
	"fmt"
	"net/http"
	"strconv"

	"nft-marketplace-backend/internal/models"
	"nft-marketplace-backend/internal/services"

	"github.com/ethereum/go-ethereum/common"
	"github.com/gin-gonic/gin"
)

type AdminHandler struct {
	colSvc   *services.CollectionService
	txSvc    *services.TransactionService
	bcSvc    *services.BlockchainService
	adminSvc *services.AdminService
}

func NewAdminHandler(colSvc *services.CollectionService, txSvc *services.TransactionService, bcSvc *services.BlockchainService, adminSvc *services.AdminService) *AdminHandler {
	return &AdminHandler{colSvc: colSvc, txSvc: txSvc, bcSvc: bcSvc, adminSvc: adminSvc}
}

func (h *AdminHandler) PendingList(c *gin.Context) {
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "20"))

	collections, total, err := h.colSvc.ListPending(page, limit)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"items": collections,
		"total": total,
	})
}

type ReviewReq struct {
	Action string `json:"action" binding:"required"`
	Reason string `json:"reason"`
}

func (h *AdminHandler) Review(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid id"})
		return
	}

	var req ReviewReq
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	collection, err := h.colSvc.GetByID(uint(id))
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "not found"})
		return
	}

	if collection.Status != "pending" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "can only review pending items"})
		return
	}

	if req.Action == "approve" {
		if err := h.colSvc.Approve(uint(id)); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}

		// Mint NFT on blockchain
		tokenURI := fmt.Sprintf("http://localhost:8080/api/collections/%d", collection.ID)
		txHash, err := h.bcSvc.MintNFT(common.HexToAddress(collection.CreatorAddress), tokenURI)
		if err != nil {
			fmt.Printf("MINT ERROR: %v\n", err)
				c.JSON(http.StatusInternalServerError, gin.H{"error": fmt.Sprintf("mint failed: %v", err)})
			return
		}

		if err := h.colSvc.MarkMinted(uint(id), 0, txHash); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}

		h.txSvc.Create(&models.Transaction{
			Type:         "mint",
			CollectionID: uint(id),
			ToAddress:    collection.CreatorAddress,
			Price:        "0",
			TxHash:       txHash,
		})

		c.JSON(http.StatusOK, gin.H{"message": "approved and minted", "tx_hash": txHash})
	} else if req.Action == "reject" {
		if err := h.colSvc.Reject(uint(id)); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
		c.JSON(http.StatusOK, gin.H{"message": "rejected", "reason": req.Reason})
	} else {
		c.JSON(http.StatusBadRequest, gin.H{"error": "action must be approve or reject"})
	}
}

func (h *AdminHandler) Dashboard(c *gin.Context) {
	stats, err := h.adminSvc.GetDashboard()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, stats)
}
