package services

import (
	"errors"
	"strings"
	"time"

	"nft-marketplace-backend/internal/database"
	"nft-marketplace-backend/internal/models"

	"github.com/golang-jwt/jwt/v5"
)

type AuthService struct {
	jwtSecret    string
	adminAddress string
}

func NewAuthService(secret, adminAddress string) *AuthService {
	return &AuthService{jwtSecret: secret, adminAddress: adminAddress}
}

func (s *AuthService) Login(walletAddress string) (string, *models.User, error) {
	var user models.User
	result := database.DB.Where("wallet_address = ?", walletAddress).First(&user)
	if result.Error != nil {
		role := "collector"
		if s.adminAddress != "" && strings.EqualFold(walletAddress, s.adminAddress) {
			role = "admin"
		}
		user = models.User{
			WalletAddress: walletAddress,
			Role:          role,
		}
		database.DB.Create(&user)
	} else if s.adminAddress != "" && strings.EqualFold(walletAddress, s.adminAddress) && user.Role != "admin" {
		user.Role = "admin"
		database.DB.Save(&user)
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"wallet_address": user.WalletAddress,
		"role":           user.Role,
		"user_id":        user.ID,
		"exp":            time.Now().Add(24 * time.Hour).Unix(),
	})

	tokenStr, err := token.SignedString([]byte(s.jwtSecret))
	if err != nil {
		return "", nil, errors.New("failed to sign token")
	}

	return tokenStr, &user, nil
}

func (s *AuthService) GetUser(walletAddress string) (*models.User, error) {
	var user models.User
	result := database.DB.Where("wallet_address = ?", walletAddress).First(&user)
	if result.Error != nil {
		return nil, result.Error
	}
	return &user, nil
}
