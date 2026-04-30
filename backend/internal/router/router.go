package router

import (
	"nft-marketplace-backend/internal/config"
	"nft-marketplace-backend/internal/handlers"
	"nft-marketplace-backend/internal/middleware"
	"nft-marketplace-backend/internal/services"

	"github.com/gin-gonic/gin"
)

func Setup(cfg *config.Config) *gin.Engine {
	r := gin.Default()
	r.Use(middleware.CORS())

	// Serve uploaded files
	r.Static("/uploads", cfg.UploadDir)

	// Services
	authSvc := services.NewAuthService(cfg.JWTSecret, cfg.AdminAddress)
	colSvc := services.NewCollectionService()
	txSvc := services.NewTransactionService()
	marketSvc := services.NewMarketplaceService()
	adminSvc := services.NewAdminService()

	var bcSvc *services.BlockchainService
	if cfg.NFTContractAddr != "" && cfg.RPCURL != "" {
		var err error
		bcSvc, err = services.NewBlockchainService(cfg.RPCURL, cfg.NFTContractAddr, cfg.MarketplaceAddr, cfg.PrivateKey)
		if err != nil {
			panic("failed to init blockchain service: " + err.Error())
		}
	}

	// Handlers
	authH := handlers.NewAuthHandler(authSvc)
	colH := handlers.NewCollectionHandler(colSvc, txSvc, bcSvc, cfg.UploadDir, cfg.NFTContractAddr)
	marketH := handlers.NewMarketplaceHandler(marketSvc, colSvc, txSvc)
	txH := handlers.NewTransactionHandler(txSvc)
	adminH := handlers.NewAdminHandler(colSvc, txSvc, bcSvc, adminSvc)

	// Auth routes
	auth := r.Group("/api/auth")
	{
		auth.POST("/login", authH.Login)
		auth.GET("/me", middleware.AuthRequired(cfg.JWTSecret), authH.Me)
	}

	// Collection routes
	api := r.Group("/api")
	api.Use(middleware.AuthRequired(cfg.JWTSecret))
	{
		api.POST("/collections", colH.Create)
		api.GET("/collections", colH.List)
		api.GET("/collections/mine", colH.MyNFTs)
		api.GET("/collections/:id", colH.Get)

		api.POST("/marketplace/transactions", marketH.RecordTransaction)
		api.GET("/marketplace/listings", marketH.Listings)

		api.GET("/transactions", txH.List)
	}

	// Admin routes
	admin := r.Group("/api/admin")
	admin.Use(middleware.AuthRequired(cfg.JWTSecret), middleware.AdminRequired())
	{
		admin.GET("/pending", adminH.PendingList)
		admin.POST("/review/:id", adminH.Review)
		admin.GET("/dashboard", adminH.Dashboard)
	}

	return r
}
