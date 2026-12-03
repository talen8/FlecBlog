package notification

import (
	"context"
	"fmt"

	"flec_blog/config"
	"flec_blog/pkg/email"
	"flec_blog/pkg/i18n"
)

// EmailNotifier 邮件通知器
type EmailNotifier struct {
	client *email.Client
	config *config.Config // 全局配置对象引用（支持热重载）
}

// NewEmailNotifier 创建邮件通知器
func NewEmailNotifier(client *email.Client, cfg *config.Config) *EmailNotifier {
	return &EmailNotifier{client: client, config: cfg}
}

// Send 发送邮件通知
func (e *EmailNotifier) Send(ctx context.Context, to string, msg Message) error {
	if e.client == nil || e.config == nil {
		return nil // 邮件服务未配置，静默返回
	}

	// 根据通知类型选择地址（管理员通知用后台地址）
	siteURL := e.config.Basic.BlogURL
	if e.isAdminNotification(msg.Type) {
		siteURL = e.config.Basic.AdminURL
	}

	// 准备模板数据
	templateData := map[string]interface{}{
		"Title":    msg.Title,
		"Content":  msg.Content,
		"Link":     msg.Link,
		"SiteURL":  siteURL,
		"SiteName": e.config.Basic.Title,
		"Data":     msg.Data,
	}

	// 使用全局模板管理器渲染
	templateName := e.getTemplateName(msg.Type)
	tmplMgr := email.GetGlobalTemplateManager()
	htmlBody, err := tmplMgr.Render(templateName, templateData)
	if err != nil {
		return fmt.Errorf("渲染邮件模板失败: %w", err)
	}

	// 生成邮件主题
	subject := e.generateSubject(msg)

	// 确定发件人名称（评论通知用回复者昵称，其他用站点名）
	fromName := templateData["SiteName"].(string)
	if msg.SenderName != "" && (msg.Type == "comment_reply" || msg.Type == "comment_new") {
		fromName = msg.SenderName
	}

	// 发送邮件
	return e.client.SendEmail(ctx, to, subject, htmlBody, fromName)
}

// generateSubject 生成邮件主题
func (e *EmailNotifier) generateSubject(msg Message) string {
	siteName := e.config.Basic.Title

	switch msg.Type {
	case "comment_reply":
		senderName := msg.SenderName
		if senderName == "" {
			senderName = i18n.Text("common.anonymous")
		}
		return fmt.Sprintf("[%s] "+i18n.Text("email.subject.commentReply"), siteName, senderName)
	case "comment_new":
		return fmt.Sprintf("[%s] "+i18n.Text("email.subject.commentNew"), siteName)
	case "feedback_new":
		return fmt.Sprintf("[%s] "+i18n.Text("email.subject.feedbackNew"), siteName)
	case "friend_apply":
		return fmt.Sprintf("[%s] "+i18n.Text("email.subject.friendApply"), siteName)
	default:
		return fmt.Sprintf("[%s] "+i18n.Text("email.subject.default"), siteName)
	}
}

// isAdminNotification 判断是否为管理员通知（需要使用后台地址）
func (e *EmailNotifier) isAdminNotification(notifType string) bool {
	adminTypes := []string{
		"comment_new",  // 新评论通知管理员
		"feedback_new", // 反馈投诉通知管理员
		"friend_apply", // 友链申请通知管理员
	}

	for _, t := range adminTypes {
		if t == notifType {
			return true
		}
	}
	return false
}

// getTemplateName 根据通知类型获取模板名称
func (e *EmailNotifier) getTemplateName(notifType string) string {
	switch notifType {
	case "comment_reply", "comment_new", "feedback_new", "friend_apply":
		return notifType
	default:
		return "default"
	}
}
