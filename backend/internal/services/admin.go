package services

import (
	"time"

	"nft-marketplace-backend/internal/database"
	"nft-marketplace-backend/internal/models"
)

type AdminService struct{}

func NewAdminService() *AdminService {
	return &AdminService{}
}

type DashboardStats struct {
	TodayNewUsers   int64   `json:"today_new_users"`
	TodayNewNFTs    int64   `json:"today_new_nfts"`
	TotalVolume     float64 `json:"total_volume"`
	TotalUsers      int64   `json:"total_users"`
	TotalNFTs       int64   `json:"total_nfts"`
	WeeklyVolumes   []float64 `json:"weekly_volumes"`
}

func (s *AdminService) GetDashboard() (*DashboardStats, error) {
	today := time.Now().Truncate(24 * time.Hour)

	stats := &DashboardStats{}
	database.DB.Model(&models.User{}).Where("created_at >= ?", today).Count(&stats.TodayNewUsers)
	database.DB.Model(&models.Collection{}).Where("created_at >= ?", today).Count(&stats.TodayNewNFTs)
	database.DB.Model(&models.User{}).Count(&stats.TotalUsers)
	database.DB.Model(&models.Collection{}).Where("status = ?", "minted").Count(&stats.TotalNFTs)

	// calculate 7-day volume trend (simplified)
	stats.WeeklyVolumes = make([]float64, 7)
	for i := 0; i < 7; i++ {
		dayStart := today.AddDate(0, 0, -i)
		dayEnd := dayStart.Add(24 * time.Hour)
		var vol float64
		database.DB.Model(&models.Transaction{}).
			Where("type = ? AND created_at >= ? AND created_at < ?", "buy", dayStart, dayEnd).
			Select("COALESCE(SUM(CAST(price AS REAL)), 0)").Scan(&vol)
		stats.WeeklyVolumes[6-i] = vol
	}

	database.DB.Model(&models.Transaction{}).
		Where("type = ?", "buy").
		Select("COALESCE(SUM(CAST(price AS REAL)), 0)").Scan(&stats.TotalVolume)

	return stats, nil
}
