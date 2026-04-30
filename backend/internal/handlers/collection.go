package handlers

import (
	"fmt"
	"io"
	"net/http"
	"os"
	"path/filepath"
	"strconv"
	"time"

	"nft-marketplace-backend/internal/services"

	"github.com/gin-gonic/gin"
)

type CollectionHandler struct {
	svc      *services.CollectionService
	txSvc    *services.TransactionService
	bcSvc    *services.BlockchainService
	uploadDir string
	contractAddr string
}

func NewCollectionHandler(svc *services.CollectionService, txSvc *services.TransactionService, bcSvc *services.BlockchainService, uploadDir, contractAddr string) *CollectionHandler {
	return &CollectionHandler{svc: svc, txSvc: txSvc, bcSvc: bcSvc, uploadDir: uploadDir, contractAddr: contractAddr}
}

func (h *CollectionHandler) Create(c *gin.Context) {
	name := c.PostForm("name")
	description := c.PostForm("description")
	creatorAddress, _ := c.Get("wallet_address")

	if name == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "name required"})
		return
	}

	file, header, err := c.Request.FormFile("image")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "image required"})
		return
	}
	defer file.Close()

	filename := fmt.Sprintf("%d_%s", time.Now().UnixMilli(), header.Filename)
	savePath := filepath.Join(h.uploadDir, filename)
	out, err := os.Create(savePath)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to save file"})
		return
	}
	defer out.Close()
	io.Copy(out, file)

	imageURL := fmt.Sprintf("/uploads/%s", filename)

	req := services.CreateCollectionReq{
		Name:            name,
		Description:     description,
		ImageURL:        imageURL,
		CreatorAddress:  creatorAddress.(string),
		ContractAddress: h.contractAddr,
	}

	collection, err := h.svc.Create(req)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, collection)
}

func (h *CollectionHandler) Get(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid id"})
		return
	}

	collection, err := h.svc.GetByID(uint(id))
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "not found"})
		return
	}

	c.JSON(http.StatusOK, collection)
}

func (h *CollectionHandler) List(c *gin.Context) {
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "20"))

	collections, total, err := h.svc.List("minted", page, limit)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"items": collections,
		"total": total,
		"page":  page,
		"limit": limit,
	})
}

func (h *CollectionHandler) MyNFTs(c *gin.Context) {
	walletAddr, _ := c.Get("wallet_address")
	collections, err := h.svc.ListByOwner(walletAddr.(string))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, collections)
}

func (h *CollectionHandler) History(c *gin.Context) {
	walletAddr, _ := c.Get("wallet_address")
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "20"))

	txs, total, err := h.txSvc.ListByUser(walletAddr.(string), page, limit)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"items": txs,
		"total": total,
	})
}
