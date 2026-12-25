package email

import (
	"context"
	"crypto/tls"
	"errors"
	"fmt"
	"io"
	"log/slog"
	"net"
	"net/textproto"
	"strings"
	"sync"
	"syscall"
	"time"

	"flec_blog/config"

	"gopkg.in/gomail.v2"
)

// 邮件加密方式常量
const (
	emailSecureNone     = "none"     // 无加密 (端口 25)
	emailSecureSSL      = "ssl"      // SSL/TLS (端口 465)
	emailSecureSTARTTLS = "starttls" // STARTTLS (端口 587)
)

// Client 邮件客户端
type Client struct {
	config        *config.Config // 全局配置对象引用（支持热重载）
	rateLimiter   *RateLimiter
	senderLimiter *SenderLimiter
}

// RateLimiter 限流器
type RateLimiter struct {
	mu      sync.Mutex
	records map[string][]time.Time
	limit   int
	window  time.Duration
	lastGC  time.Time
}

// NewRateLimiter 创建限流器
func NewRateLimiter(limit int, window time.Duration) *RateLimiter {
	return &RateLimiter{records: make(map[string][]time.Time), limit: limit, window: window}
}

// Allow 检查是否允许发送（滑动时间窗口限流）
func (r *RateLimiter) Allow(email string) bool {
	r.mu.Lock()
	defer r.mu.Unlock()

	r.gcLocked()

	now := time.Now()
	times := r.records[email]

	// 过滤有效时间窗口内的记录
	var validTimes []time.Time
	for _, t := range times {
		if now.Sub(t) < r.window {
			validTimes = append(validTimes, t)
		}
	}

	// 检查是否超过限制
	if len(validTimes) >= r.limit {
		return false
	}

	// 记录本次发送时间
	validTimes = append(validTimes, now)
	r.records[email] = validTimes
	return true
}

// gcLocked 清理窗口外的过期记录
func (r *RateLimiter) gcLocked() {
	now := time.Now()
	if now.Sub(r.lastGC) < r.window {
		return
	}
	r.lastGC = now

	cutoff := now.Add(-r.window)
	for email, times := range r.records {
		// 原地过滤，复用底层数组
		kept := times[:0]
		for _, t := range times {
			if t.After(cutoff) {
				kept = append(kept, t)
			}
		}
		if len(kept) == 0 {
			delete(r.records, email)
			continue
		}
		r.records[email] = kept
	}
}

// SenderLimiter 发件限流器
type SenderLimiter struct {
	mu   sync.Mutex
	next time.Time
	gap  time.Duration
}

// NewSenderLimiter 创建发件限流器
func NewSenderLimiter(gap time.Duration) *SenderLimiter {
	return &SenderLimiter{gap: gap}
}

// Wait 等待下一个发件时隙
func (l *SenderLimiter) Wait(ctx context.Context) error {
	if err := ctx.Err(); err != nil {
		return err
	}

	l.mu.Lock()
	now := time.Now()
	slot := l.next
	if now.After(slot) {
		slot = now
	}
	l.next = slot.Add(l.gap)
	l.mu.Unlock()

	if wait := time.Until(slot); wait > 0 {
		timer := time.NewTimer(wait)
		defer timer.Stop()
		select {
		case <-timer.C:
		case <-ctx.Done():
			return ctx.Err()
		}
	}
	return nil
}

// Initialize 从全局配置创建邮件客户端
func Initialize(conf *config.Config) *Client {
	return newClient(conf)
}

// newClient 创建邮件客户端实例
func newClient(conf *config.Config) *Client {
	if conf == nil || conf.Notification.EmailHost == "" || conf.Notification.EmailUsername == "" {
		return nil
	}

	return &Client{
		config:        conf,
		rateLimiter:   NewRateLimiter(5, time.Hour),  // 5次/小时
		senderLimiter: NewSenderLimiter(time.Second), // 全局 1 封/秒
	}
}

// SendEmail 发送邮件
func (c *Client) SendEmail(ctx context.Context, to, subject, htmlBody, fromName string) error {
	if c == nil || c.config == nil {
		return fmt.Errorf("邮件服务未初始化")
	}

	if !c.rateLimiter.Allow(to) {
		return fmt.Errorf("发送频率过高")
	}
	if err := c.senderLimiter.Wait(ctx); err != nil {
		return err
	}

	// 从全局配置读取最新的邮件配置（支持热重载）
	cfg := c.config.Notification

	// 如果没有指定发件人名称，使用配置中的博客标题
	if fromName == "" {
		fromName = c.config.Basic.Title
	}

	// 确定发件人邮箱地址
	fromEmail := cfg.EmailFrom
	if fromEmail == "" {
		fromEmail = cfg.EmailUsername
	}

	// 创建邮件
	msg := gomail.NewMessage()
	if strings.Contains(fromEmail, "<") && strings.Contains(fromEmail, ">") {
		msg.SetHeader("From", fromEmail)
	} else {
		msg.SetHeader("From", msg.FormatAddress(fromEmail, fromName))
	}
	msg.SetHeader("To", to)
	msg.SetHeader("Subject", subject)
	msg.SetBody("text/html", htmlBody)

	// 发送邮件
	dialer := gomail.NewDialer(cfg.EmailHost, cfg.EmailPort, cfg.EmailUsername, cfg.EmailPassword)

	// 根据加密方式配置连接
	// #nosec G402 - 允许自签名证书，用于兼容某些邮件服务器配置
	switch cfg.EmailSecure {
	case emailSecureSSL:
		dialer.SSL = true
		dialer.TLSConfig = &tls.Config{InsecureSkipVerify: true}
	case emailSecureNone:
		dialer.SSL = false
		dialer.TLSConfig = nil
	case emailSecureSTARTTLS:
		fallthrough
	default:
		dialer.SSL = false
		dialer.TLSConfig = &tls.Config{InsecureSkipVerify: true}
	}

	const maxAttempts = 3
	var sendErr error
	for attempt := 0; attempt < maxAttempts; attempt++ {
		sendErr = dialer.DialAndSend(msg)
		if sendErr == nil {
			slog.InfoContext(ctx, "邮件发送成功",
				slog.String("to", to),
				slog.String("subject", subject),
				slog.String("from", fromName),
			)
			return nil
		}
		if attempt == maxAttempts-1 || !isTemporarySMTPError(sendErr) {
			break
		}
		delay := time.Second << attempt
		slog.WarnContext(ctx, "邮件发送失败，准备重试",
			slog.String("to", to),
			slog.Int("attempt", attempt+1),
			slog.Duration("delay", delay),
			slog.Any("err", sendErr),
		)
		timer := time.NewTimer(delay)
		select {
		case <-timer.C:
		case <-ctx.Done():
			timer.Stop()
			return ctx.Err()
		}
	}

	slog.ErrorContext(ctx, "邮件发送失败", slog.String("to", to), slog.Any("err", sendErr))
	return sendErr
}

// HealthCheck 检查邮件服务可用性
func (c *Client) HealthCheck() error {
	if c == nil {
		return fmt.Errorf("未配置")
	}
	cfg := c.config.Notification
	dialer := gomail.NewDialer(cfg.EmailHost, cfg.EmailPort, cfg.EmailUsername, cfg.EmailPassword)

	// 根据加密方式配置连接
	// #nosec G402 - 允许自签名证书，用于兼容某些邮件服务器配置
	switch cfg.EmailSecure {
	case emailSecureSSL:
		dialer.SSL = true
		dialer.TLSConfig = &tls.Config{InsecureSkipVerify: true}
	case emailSecureNone:
		dialer.SSL = false
		dialer.TLSConfig = nil
	case emailSecureSTARTTLS:
		fallthrough
	default:
		dialer.SSL = false
		dialer.TLSConfig = &tls.Config{InsecureSkipVerify: true}
	}

	conn, err := dialer.Dial()
	if err != nil {
		return err
	}
	_ = conn.Close()
	return nil
}

// isTemporarySMTPError 判断是否为可重试的临时性 SMTP 错误
func isTemporarySMTPError(err error) bool {
	var smtpErr *textproto.Error
	if errors.As(err, &smtpErr) {
		return smtpErr.Code >= 400 && smtpErr.Code < 500
	}
	var netErr net.Error
	if errors.As(err, &netErr) && netErr.Timeout() {
		return true
	}
	return errors.Is(err, io.EOF) || errors.Is(err, syscall.ECONNRESET)
}
