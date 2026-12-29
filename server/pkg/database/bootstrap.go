package database

import (
	"fmt"
	"log/slog"

	"flec_blog/internal/model"
	"flec_blog/pkg/random"

	"golang.org/x/crypto/bcrypt"
	"gorm.io/gorm"
)

// EnsureAdmin 创建初始管理员
func EnsureAdmin(gormDB *gorm.DB) error {
	var count int64
	if err := gormDB.Model(&model.User{}).Where("role = ?", model.RoleSuperAdmin).Count(&count).Error; err != nil {
		return fmt.Errorf("查询超级管理员: %w", err)
	}
	if count > 0 {
		return nil
	}

	password := random.String(16)
	hash, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		return fmt.Errorf("生成初始管理员密码: %w", err)
	}

	admin := model.User{
		Email:       "admin@example.com",
		Password:    string(hash),
		HasPassword: true,
		Nickname:    "超级管理员",
		IsEnabled:   true,
		Role:        model.RoleSuperAdmin,
	}
	if err := gormDB.Create(&admin).Error; err != nil {
		return fmt.Errorf("创建初始管理员: %w", err)
	}

	// 示例评论依赖管理员账号，随初始管理员一并创建
	if err := gormDB.Exec(`
		INSERT INTO comments (content, target_type, target_key, user_id, status)
		SELECT '欢迎使用 FLEC 博客系统！如有问题请随时反馈。', 'article', a.slug, ?, 1
		FROM articles a
		WHERE a.slug = 'a7k9m2x5'
		AND NOT EXISTS (
			SELECT 1 FROM comments
			WHERE target_type = 'article' AND target_key = a.slug AND user_id = ?
		)
	`, admin.ID, admin.ID).Error; err != nil {
		return fmt.Errorf("创建示例评论: %w", err)
	}

	slog.Info("已创建初始管理员账号，请登录后立即修改密码",
		slog.String("email", admin.Email),
		slog.String("password", password))
	return nil
}
