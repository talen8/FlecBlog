package service

import (
	"context"
	"errors"
	"log/slog"
	"strings"
	"time"

	"flec_blog/config"
	"flec_blog/internal/dto"
	"flec_blog/internal/model"
	"flec_blog/internal/repository"
	"flec_blog/pkg/email"
	"flec_blog/pkg/errcode"
	"flec_blog/pkg/i18n"
	"flec_blog/pkg/random"
	"flec_blog/pkg/utils"

	"golang.org/x/crypto/bcrypt"
	"gorm.io/gorm"
)

// VerificationService 验证服务
type VerificationService struct {
	repo        *repository.VerificationRepository
	userRepo    *repository.UserRepository
	emailClient *email.Client
	config      *config.Config
}

// NewVerificationService 创建验证服务实例
func NewVerificationService(repo *repository.VerificationRepository, userRepo *repository.UserRepository, emailClient *email.Client, cfg *config.Config) *VerificationService {
	return &VerificationService{repo: repo, userRepo: userRepo, emailClient: emailClient, config: cfg}
}

// ============ 通用服务 ============

// VerifyCode 验证验证码
func (s *VerificationService) VerifyCode(ctx context.Context, email, code string) (*model.Verification, error) {
	verification, err := s.repo.GetByEmailAndCode(email, code)
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			// 增加失败次数
			if latest, _ := s.repo.GetLatestByEmail(email); latest != nil {
				if err := s.repo.IncrementFailedCount(latest.ID); err != nil {
					slog.WarnContext(ctx, "验证码失败次数未记录",
						slog.String("email", email),
						slog.Any("err", err),
					)
				}
			}
			return nil, errcode.VerificationInvalid
		}
		return nil, err
	}

	// 验证码状态检查
	if verification.Used {
		return nil, errcode.VerificationUsed
	}
	if time.Now().After(verification.ExpiresAt) {
		return nil, errcode.VerificationExpired
	}
	if verification.FailedCount >= 5 {
		return nil, errcode.VerificationTooMany
	}

	return verification, nil
}

// SendPasswordReset 发送密码重置邮件
func (s *VerificationService) SendPasswordReset(ctx context.Context, req *dto.ForgotPasswordRequest) error {
	req.Email = strings.TrimSpace(req.Email)
	if !utils.IsValidEmail(req.Email) {
		return errcode.InvalidEmail
	}

	user, err := s.userRepo.GetByEmail(req.Email)
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return errcode.EmailNotRegistered
		}
		return err
	}

	// 高权限账号不支持此方式重置密码
	if user.Role == model.RoleAdmin || user.Role == model.RoleSuperAdmin {
		return errcode.AdminResetForbidden
	}

	// 生成6位验证码
	code := random.Digits(6)

	// 使用模板管理器渲染邮件内容
	tmplMgr := email.GetGlobalTemplateManager()
	htmlBody, err := tmplMgr.Render("password_reset", map[string]interface{}{
		"Code":     code,
		"SiteName": s.config.Basic.Title,
		"SiteURL":  s.config.Basic.BlogURL,
	})
	if err != nil {
		return err
	}

	// 发送邮件
	subject := "[" + s.config.Basic.Title + "] " + i18n.Text("email.subject.passwordReset")
	if err := s.emailClient.SendEmail(ctx, req.Email, subject, htmlBody, ""); err != nil {
		return err
	}

	// 邮件发送成功后，再保存验证码
	verification := &model.Verification{
		Email:     req.Email,
		Code:      code,
		ExpiresAt: time.Now().Add(30 * time.Minute),
	}

	return s.repo.Create(verification)
}

// ResetPassword 重置密码
func (s *VerificationService) ResetPassword(ctx context.Context, req *dto.ResetPasswordRequest) error {
	req.Email = strings.TrimSpace(req.Email)
	if !utils.IsValidEmail(req.Email) {
		return errcode.InvalidEmail
	}

	// 验证验证码
	verification, err := s.VerifyCode(ctx, req.Email, req.Code)
	if err != nil {
		return err
	}

	user, err := s.userRepo.GetByEmail(req.Email)
	if err != nil {
		return err
	}

	// 加密新密码
	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
	if err != nil {
		return err
	}

	// 更新密码并递增 TokenVersion 使旧 token 失效
	if err := s.userRepo.UpdatePasswordAndIncrementVersion(user.ID, string(hashedPassword)); err != nil {
		return err
	}

	// 标记验证码为已使用
	return s.repo.MarkAsUsed(verification.ID)
}

// CleanExpiredVerifications 清理过期验证码
func (s *VerificationService) CleanExpiredVerifications() error {
	return s.repo.CleanExpired()
}
