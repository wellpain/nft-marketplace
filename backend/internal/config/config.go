package config

import "os"

type Config struct {
	Port              string
	JWTSecret         string
	DBPath            string
	UploadDir         string
	NFTContractAddr   string
	MarketplaceAddr   string
	RPCURL            string
	AdminAddress      string
	PrivateKey        string
}

func Load() *Config {
	return &Config{
		Port:            getEnv("PORT", "8080"),
		JWTSecret:       getEnv("JWT_SECRET", "nft-marketplace-secret-key"),
		DBPath:          getEnv("DB_PATH", "./nft-marketplace.db"),
		UploadDir:       getEnv("UPLOAD_DIR", "./uploads"),
		NFTContractAddr: getEnv("NFT_CONTRACT_ADDR", ""),
		MarketplaceAddr: getEnv("MARKETPLACE_ADDR", ""),
		RPCURL:          getEnv("RPC_URL", "http://127.0.0.1:8545"),
		AdminAddress:    getEnv("ADMIN_ADDRESS", ""),
		PrivateKey:      getEnv("PRIVATE_KEY", ""),
	}
}

func getEnv(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}
