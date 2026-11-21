package repository

import (
	"gorm.io/gorm"

	"flec_blog/pkg/utils"
)

// dateRange 按站点时区把日期筛选转换为左闭右开区间 [start, end)
func dateRange(column, startDate, endDate string) func(*gorm.DB) *gorm.DB {
	return func(db *gorm.DB) *gorm.DB {
		if startDate != "" {
			if start, err := utils.ParseSiteDate(startDate); err == nil {
				db = db.Where(column+" >= ?", start)
			}
		}
		if endDate != "" {
			if end, err := utils.ParseSiteDate(endDate); err == nil {
				db = db.Where(column+" < ?", end.AddDate(0, 0, 1))
			}
		}
		return db
	}
}
