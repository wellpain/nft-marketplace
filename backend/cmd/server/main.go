package main

import (
	"fmt"
	"os"

	"nft-marketplace-backend/internal/config"
	"nft-marketplace-backend/internal/database"
	"nft-marketplace-backend/internal/router"
)

func main() {
	cfg := config.Load()

	// Create uploads directory
	if err := os.MkdirAll(cfg.UploadDir, 0755); err != nil {
		panic("failed to create uploads dir: " + err.Error())
	}

	// Initialize database
	if err := database.Init(cfg.DBPath); err != nil {
		panic("failed to init database: " + err.Error())
	}
	fmt.Println("Database initialized")

	r := router.Setup(cfg)

	fmt.Printf("Server starting on :%s\n", cfg.Port)
	if err := r.Run(":" + cfg.Port); err != nil {
		panic("failed to start server: " + err.Error())
	}
}
