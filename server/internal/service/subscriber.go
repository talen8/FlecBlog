package service

import (
	"context"
	"crypto/rand"
	"encoding/hex"
	"errors"
	"fmt"
	"log/slog"
	"strings"
	"sync"

	"flec_blog/config"
	"flec_blog/internal/dto"
	"flec_blog/internal/model"
	"flec_blog/internal/repository"
	"flec_blog/pkg/email"
	"flec_blog/pkg/errcode"
	"flec_blog/pkg/i18n"
	"flec_blog/pkg/logsetup"
	"flec_blog/pkg/utils"

	"gorm.io/gorm"
)

// SubscriberService 订阅者服务
type SubscriberService struct {
	repo        *repository.SubscriberRepository
	emailClient *email.Client
	config      *config.Config
}

// NewSubscriberService 创建订阅者服务
func NewSubscriberService(repo *repository.SubscriberRepository, emailClient *email.Client, config *config.Config) *SubscriberService {
	return &SubscriberService{
		repo:        repo,
		emailClient: emailClient,
		config:      config,
	}
}

// Subscribe 订阅
func (s *SubscriberService) Subscribe(ctx context.Context, email string) error {
	email = strings.TrimSpace(email)
	if !utils.IsValidEmail(email) {
		return errcode.InvalidEmail
	}

	sub, err := s.repo.GetByEmail(ctx, email)
	if err == nil {
		if sub.Active {
			return errcode.AlreadySubscribed
		}
		// 重新激活订阅
		sub.Active = true
		if err := s.repo.Update(ctx, sub); err != nil {
			return err
		}
		// 重新激活后异步发送欢迎邮件
		s.sendWelcomeEmailAsync(ctx, sub)
		return nil
	}

	if !errors.Is(err, gorm.ErrRecordNotFound) {
		return err
	}

	// 创建新订阅者
	newSub := &model.Subscriber{
		Email:  email,
		Active: true,
		Token:  generateToken(),
	}

	if err := s.repo.Create(ctx, newSub); err != nil {
		return err
	}

	// 新订阅后异步发送欢迎邮件
	s.sendWelcomeEmailAsync(ctx, newSub)
	return nil
}

// sendWelcomeEmailAsync 异步发送欢迎邮件
func (s *SubscriberService) sendWelcomeEmailAsync(ctx context.Context, sub *model.Subscriber) {
	go func(ctx context.Context) {
		ctx = context.WithoutCancel(ctx)
		defer logsetup.RecoverContext(ctx, "欢迎邮件", slog.String("email", sub.Email))
		if err := s.sendWelcomeEmail(ctx, sub); err != nil {
			slog.WarnContext(ctx, "发送欢迎邮件失败",
				slog.String("email", sub.Email),
				slog.Any("err", err),
			)
		}
	}(ctx)
}

// Unsubscribe 退订
func (s *SubscriberService) Unsubscribe(ctx context.Context, token string) error {
	sub, err := s.repo.GetByToken(ctx, token)
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return errcode.InvalidUnsubscribeToken
		}
		return err
	}

	if !sub.Active {
		return errcode.AlreadyUnsubscribed
	}

	sub.Active = false
	return s.repo.Update(ctx, sub)
}

// sendWelcomeEmail 发送欢迎邮件
func (s *SubscriberService) sendWelcomeEmail(ctx context.Context, sub *model.Subscriber) error {
	if s.emailClient == nil {
		return errors.New("邮件服务未配置")
	}

	siteURL := s.config.Basic.BlogURL
	if siteURL == "" {
		siteURL = "http://localhost:3000"
	}
	unsubscribeURL := fmt.Sprintf("%s/subscribe?action=unsubscribe&token=%s", siteURL, sub.Token)

	subject := fmt.Sprintf(i18n.Text("email.subscribe.subject"), s.config.Basic.Title)
	htmlBody := fmt.Sprintf(`
		<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
			<h2>%s</h2>
			<p>%s</p>
			<p>%s</p>
			<hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;">
			<p style="color: #999; font-size: 12px;">
				%s<a href="%s">%s</a>
			</p>
		</div>
	`, i18n.Text("email.subscribe.title"),
		fmt.Sprintf(i18n.Text("email.subscribe.thanks"), s.config.Basic.Title),
		i18n.Text("email.subscribe.notice"),
		i18n.Text("email.subscribe.hint"),
		unsubscribeURL, i18n.Text("email.subscribe.unsubscribe"))

	return s.emailClient.SendEmail(ctx, sub.Email, subject, htmlBody, "")
}

// SendArticleNotification 发送文章推送通知（并发发送）
func (s *SubscriberService) SendArticleNotification(ctx context.Context, article *model.Article) error {
	// 获取所有活跃订阅者
	subscribers, err := s.repo.GetActiveSubscribers(ctx)
	if err != nil {
		return fmt.Errorf("获取订阅者列表失败: %w", err)
	}

	if len(subscribers) == 0 {
		return nil
	}

	// 并发控制：最多10个并发
	semaphore := make(chan struct{}, 10)
	var wg sync.WaitGroup
	var mu sync.Mutex
	successCount := 0

	// 并发发送邮件
	for _, sub := range subscribers {
		wg.Add(1)
		semaphore <- struct{}{} // 获取信号量

		go func(subscriber *model.Subscriber) {
			defer wg.Done()
			defer func() { <-semaphore }() // 释放信号量
			defer logsetup.RecoverContext(ctx, "发送文章推送邮件", slog.String("email", subscriber.Email), slog.Any("article_id", article.ID))

			if err := s.sendArticleEmail(ctx, subscriber, article); err != nil {
				slog.WarnContext(ctx, "发送文章推送失败",
					slog.String("email", subscriber.Email),
					slog.Any("err", err),
				)
			} else {
				mu.Lock()
				successCount++
				mu.Unlock()
			}
		}(sub)
	}

	// 等待所有邮件发送完成
	wg.Wait()

	slog.InfoContext(ctx, "文章推送完成",
		slog.Int("success", successCount),
		slog.Int("total", len(subscribers)),
	)
	return nil
}

// sendArticleEmail 发送文章推送邮件
func (s *SubscriberService) sendArticleEmail(ctx context.Context, sub *model.Subscriber, article *model.Article) error {
	if s.emailClient == nil {
		return errors.New("邮件服务未配置")
	}

	siteURL := s.config.Basic.BlogURL
	if siteURL == "" {
		siteURL = "http://localhost:3000"
	}
	articleURL := fmt.Sprintf("%s/posts/%s", siteURL, article.Slug)
	unsubscribeURL := fmt.Sprintf("%s/subscribe?action=unsubscribe&token=%s", siteURL, sub.Token)

	subject := fmt.Sprintf(i18n.Text("email.article.subject"), article.Title, s.config.Basic.Title)
	htmlBody := fmt.Sprintf(`
		<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
			<h2 style="color: #333;">%s</h2>
			<p style="color: #666; line-height: 1.6;">%s</p>
			<div style="margin: 30px 0; text-align: center;">
				<a href="%s" style="background-color: #4CAF50; color: white; padding: 12px 30px; text-decoration: none; border-radius: 4px; display: inline-block;">
					%s
				</a>
			</div>
			<hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;">
			<p style="color: #999; font-size: 12px;">
				%s<br>
				%s<a href="%s">%s</a>
			</p>
		</div>
	`, article.Title, article.Summary, articleURL, i18n.Text("email.article.readMore"),
		fmt.Sprintf(i18n.Text("email.article.footer"), s.config.Basic.Title),
		i18n.Text("email.article.hint"),
		unsubscribeURL, i18n.Text("email.subscribe.unsubscribe"))

	return s.emailClient.SendEmail(ctx, sub.Email, subject, htmlBody, "")
}

// generateToken 生成随机令牌
func generateToken() string {
	b := make([]byte, 32)
	if _, err := rand.Read(b); err != nil {
		slog.Error("生成随机令牌失败", slog.Any("err", err))
	}
	return hex.EncodeToString(b)
}

// List 获取订阅者列表（后台管理）
func (s *SubscriberService) List(ctx context.Context, req *dto.SubscriberQueryRequest) ([]dto.SubscriberResponse, int64, error) {
	offset := (req.Page - 1) * req.PageSize
	subscribers, total, err := s.repo.List(ctx, offset, req.PageSize)
	if err != nil {
		return nil, 0, err
	}

	result := make([]dto.SubscriberResponse, len(subscribers))
	for i, sub := range subscribers {
		result[i] = dto.SubscriberResponse{
			ID:        sub.ID,
			Email:     sub.Email,
			Active:    sub.Active,
			CreatedAt: utils.NewJSONTime(sub.CreatedAt),
			UpdatedAt: utils.NewJSONTime(sub.UpdatedAt),
		}
	}

	return result, total, nil
}

// Delete 删除订阅者（后台管理）
func (s *SubscriberService) Delete(ctx context.Context, id uint) error {
	return s.repo.Delete(ctx, id)
}
