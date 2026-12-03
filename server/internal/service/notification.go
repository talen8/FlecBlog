package service

import (
	"context"
	"encoding/json"
	"fmt"
	"log/slog"

	"flec_blog/internal/dto"
	"flec_blog/internal/model"
	"flec_blog/internal/repository"
	"flec_blog/pkg/i18n"
	"flec_blog/pkg/logsetup"
	notifier "flec_blog/pkg/notification"
	"flec_blog/pkg/panel"
	"flec_blog/pkg/utils"
)

// NotificationService 通知服务
type NotificationService struct {
	repo            *repository.NotificationRepository
	notificationSvc *notifier.Service
	panelClient     *panel.Client
}

// NewNotificationService 创建通知服务实例
func NewNotificationService(repo *repository.NotificationRepository, notificationSvc *notifier.Service) *NotificationService {
	return &NotificationService{
		repo:            repo,
		notificationSvc: notificationSvc,
		panelClient:     panel.New(),
	}
}

// ============ 对外通知方法 ============

// NotifyCommentReply 评论回复通知（发送给被回复者）
func (s *NotificationService) NotifyCommentReply(ctx context.Context, senderID, receiverID uint, comment *model.Comment, pageTitle string, pageLink string) error {
	if senderID == receiverID {
		return nil
	}

	senderName := s.getUserNickname(ctx, senderID)
	receiverName := s.getUserNickname(ctx, receiverID)

	title := fmt.Sprintf(i18n.Text("notify.commentReply.title"), pageTitle, senderName)
	data := map[string]interface{}{
		"page_title":        pageTitle,
		"page_link":         pageLink,
		"comment_id":        comment.ID,
		"comment_content":   comment.Content,
		"parent_comment_id": comment.ParentID,
		"sender_name":       senderName,
		"receiver_name":     receiverName,
	}

	return s.send(ctx, model.TypeCommentReply, title, comment.Content, pageLink, data, &senderID, &comment.ID, []uint{receiverID})
}

// NotifyCommentToAdmins 新评论通知管理员
func (s *NotificationService) NotifyCommentToAdmins(ctx context.Context, senderID uint, comment *model.Comment, pageTitle string, excludeUserID *uint, pageLink string) error {
	senderName := s.getUserNickname(ctx, senderID)

	title := i18n.Text("notify.commentNew.title")
	content := fmt.Sprintf(i18n.Text("notify.commentNew.content"), senderName, comment.Content)
	link := "/comments"
	data := map[string]interface{}{
		"comment_id":      comment.ID,
		"page_title":      pageTitle,
		"page_link":       pageLink,
		"comment_content": comment.Content,
		"sender_name":     senderName,
	}

	return s.sendToAdmins(ctx, model.TypeCommentNew, title, content, link, data, nil, &comment.ID, excludeUserID)
}

// NotifyFeedback 反馈投诉通知管理员
func (s *NotificationService) NotifyFeedback(ctx context.Context, feedback *model.Feedback) error {
	reportTypeText := getReportTypeText(feedback.ReportType)

	title := i18n.Text("notify.feedback.title")
	content := fmt.Sprintf(i18n.Text("notify.feedback.content"), feedback.TicketNo, reportTypeText)
	link := fmt.Sprintf("/feedback/%d", feedback.ID)
	data := map[string]interface{}{
		"feedback_id":      feedback.ID,
		"ticket_no":        feedback.TicketNo,
		"report_url":       feedback.ReportUrl,
		"report_type":      feedback.ReportType,
		"report_type_text": reportTypeText,
		"form_content":     feedback.FormContent,
		"feedback_content": feedback.FormContent,
		"status":           feedback.Status,
	}

	return s.sendToAdmins(ctx, model.TypeFeedbackNew, title, content, link, data, nil, &feedback.ID, nil)
}

// NotifyFriendApply 友链申请通知管理员
func (s *NotificationService) NotifyFriendApply(ctx context.Context, friendID uint, siteName, siteURL, description, avatar, screenshot string, applicantID *uint) error {
	applicantName := i18n.Text("common.anonymous")
	if applicantID != nil {
		applicantName = s.getUserNickname(ctx, *applicantID)
	}

	title := i18n.Text("notify.friendApply.title")
	content := fmt.Sprintf(i18n.Text("notify.friendApply.content"), applicantName, siteName, siteURL)
	link := "/friends"
	data := map[string]interface{}{
		"friend_id":        friendID,
		"site_name":        siteName,
		"site_url":         siteURL,
		"site_description": description,
		"site_logo":        avatar,
		"site_screenshot":  screenshot,
		"applicant_name":   applicantName,
	}

	return s.sendToAdmins(ctx, model.TypeFriendApply, title, content, link, data, applicantID, nil, nil)
}

// NotifyFriendAbnormal 异常友链通知管理员（仅站内信）
func (s *NotificationService) NotifyFriendAbnormal(ctx context.Context, friendID uint, siteName string, abnormalCount int) error {
	title := i18n.Text("notify.friendAbnormal.title")
	content := fmt.Sprintf(i18n.Text("notify.friendAbnormal.content"), siteName, abnormalCount)
	link := "/friends"
	data := map[string]interface{}{
		"friend_id":      friendID,
		"site_name":      siteName,
		"abnormal_count": abnormalCount,
	}

	adminIDs, err := s.repo.GetAllAdmins(ctx)
	if err != nil {
		return err
	}
	if len(adminIDs) == 0 {
		return nil
	}

	return s.sendInApp(ctx, model.TypeFriendAbnormal, title, content, link, data, nil, &friendID, adminIDs)
}

// NotifyRssFeedDaily RSS订阅日报通知管理员
func (s *NotificationService) NotifyRssFeedDaily(unreadCount int, articles interface{}) error {
	if s.notificationSvc == nil {
		return nil
	}

	data := map[string]interface{}{
		"unread_count": unreadCount,
		"articles":     articles,
	}

	s.notificationSvc.Broadcast(context.Background(), notifier.Message{
		Type: "rss_feed_daily",
		Data: data,
	})
	return nil
}

// NotifyVersionUpdateToSuperAdmins 版本更新通知超级管理员（仅站内信）
func (s *NotificationService) NotifyVersionUpdateToSuperAdmins(ctx context.Context, currentVersion, latestVersion, releaseURL string) error {
	superAdminIDs, err := s.repo.GetAllSuperAdmins(ctx)
	if err != nil {
		return err
	}
	if len(superAdminIDs) == 0 {
		return nil
	}

	content := fmt.Sprintf(i18n.Text("notify.version.content"), currentVersion, latestVersion)

	data := map[string]interface{}{
		"alert_type":      model.AlertTypeVersionUpdate,
		"message":         content,
		"severity":        "info",
		"current_version": currentVersion,
		"latest_version":  latestVersion,
		"release_url":     releaseURL,
	}

	return s.sendInApp(ctx, model.TypeSystemAlert, i18n.Text("notify.version.title"), content, releaseURL, data, nil, nil, superAdminIDs)
}

// HasVersionUpdateNotification 检查指定版本是否已经通知过
func (s *NotificationService) HasVersionUpdateNotification(ctx context.Context, latestVersion string) (bool, error) {
	return s.repo.ExistsVersionUpdateNotification(ctx, latestVersion)
}

// SyncAnnouncements 同步官方公告
func (s *NotificationService) SyncAnnouncements(ctx context.Context, announcements []panel.Announcement) error {
	if len(announcements) == 0 {
		return nil
	}

	userIDs, err := s.repo.GetAllUserIDs(ctx)
	if err != nil {
		return fmt.Errorf("获取用户列表失败: %w", err)
	}
	if len(userIDs) == 0 {
		return nil
	}

	for _, ann := range announcements {
		exists, err := s.repo.ExistsAnnouncementNotification(ctx, ann.ID)
		if err != nil {
			slog.WarnContext(ctx, "检查公告通知失败",
				slog.Any("announcement_id", ann.ID),
				slog.Any("err", err),
			)
			continue
		}
		if exists {
			continue
		}

		data := map[string]interface{}{
			"alert_type":      model.AlertTypeAnnouncement,
			"announcement_id": ann.ID,
			"link":            ann.Link,
		}

		if err := s.sendInApp(ctx, model.TypeSystemAlert, ann.Title, ann.Content, ann.Link, data, nil, nil, userIDs); err != nil {
			slog.WarnContext(ctx, "同步公告失败",
				slog.Any("announcement_id", ann.ID),
				slog.Any("err", err),
			)
			continue
		}
		slog.InfoContext(ctx, "同步公告成功",
			slog.Any("announcement_id", ann.ID),
			slog.String("title", ann.Title),
		)
	}

	return nil
}

// FetchAndSyncAnnouncements 从 Panel 获取公告并同步
func (s *NotificationService) FetchAndSyncAnnouncements() error {
	ctx := context.Background()

	announcements, err := s.panelClient.FetchAnnouncements(ctx)
	if err != nil {
		return fmt.Errorf("获取公告失败: %w", err)
	}

	return s.SyncAnnouncements(ctx, announcements)
}

// ============ 查询方法 ============

// ListForWeb 获取前台用户通知列表（仅评论回复）
func (s *NotificationService) ListForWeb(ctx context.Context, userID uint, req *dto.NotificationListRequest) (*dto.NotificationListResponse, error) {
	return s.list(ctx, userID, req, []model.NotificationType{model.TypeCommentReply})
}

// List 获取后台管理员通知列表
func (s *NotificationService) List(ctx context.Context, userID uint, req *dto.NotificationListRequest) (*dto.NotificationListResponse, error) {
	return s.list(ctx, userID, req, []model.NotificationType{
		model.TypeCommentNew,
		model.TypeFeedbackNew,
		model.TypeFriendApply,
		model.TypeFriendAbnormal,
		model.TypeSystemAlert,
	})
}

// MarkAsRead 标记为已读
func (s *NotificationService) MarkAsRead(ctx context.Context, id, userID uint) error {
	return s.repo.MarkAsRead(ctx, id, userID)
}

// MarkAllAsRead 标记所有为已读
func (s *NotificationService) MarkAllAsRead(ctx context.Context, userID uint) error {
	return s.repo.MarkAllAsRead(ctx, userID)
}

// ============ 内部方法 ============

// send 发送通知（站内+邮件）
func (s *NotificationService) send(ctx context.Context, notifType model.NotificationType, title, content, link string, data any, senderID, targetID *uint, receiverIDs []uint) error {
	if err := s.sendInApp(ctx, notifType, title, content, link, data, senderID, targetID, receiverIDs); err != nil {
		return err
	}

	// 异步发送邮件
	if s.notificationSvc != nil {
		notification := &model.Notification{
			Type:     notifType,
			Title:    title,
			Content:  content,
			Link:     link,
			SenderID: senderID,
			TargetID: targetID,
		}
		dataJSON, err := json.Marshal(data)
		if err != nil {
			return err
		}
		notification.Data = string(dataJSON)
		go func() {
			defer logsetup.Recover("邮件通知发送", slog.Any("notification_id", notification.ID), slog.String("notification_type", string(notification.Type)))
			s.sendEmails(notification, receiverIDs)
		}() // #nosec G118 - 邮件发送使用独立上下文
	}

	return nil
}

// sendInApp 仅发送站内通知
func (s *NotificationService) sendInApp(ctx context.Context, notifType model.NotificationType, title, content, link string, data any, senderID, targetID *uint, receiverIDs []uint) error {
	dataJSON, err := json.Marshal(data)
	if err != nil {
		return err
	}

	notification := &model.Notification{
		Type:     notifType,
		Title:    title,
		Content:  content,
		Link:     link,
		Data:     string(dataJSON),
		SenderID: senderID,
		TargetID: targetID,
	}

	if err := s.repo.Create(ctx, notification); err != nil {
		return err
	}

	return s.createUserNotifications(ctx, notification.ID, senderID, receiverIDs)
}

// sendToAdmins 发送给所有管理员（站内 + 邮件 + 出站渠道广播）
func (s *NotificationService) sendToAdmins(ctx context.Context, notifType model.NotificationType, title, content, link string, data any, senderID, targetID, excludeUserID *uint) error {
	adminIDs, err := s.repo.GetAllAdmins(ctx)
	if err != nil {
		return err
	}

	// 过滤排除的用户
	if excludeUserID != nil {
		filtered := make([]uint, 0, len(adminIDs))
		for _, id := range adminIDs {
			if id != *excludeUserID {
				filtered = append(filtered, id)
			}
		}
		adminIDs = filtered
	}

	if len(adminIDs) == 0 {
		return nil
	}

	if err := s.send(ctx, notifType, title, content, link, data, senderID, targetID, adminIDs); err != nil {
		return err
	}

	// 向所有已启用的出站渠道广播
	if s.notificationSvc != nil {
		s.broadcast(notifType, title, content, link, data)
	}

	return nil
}

// createUserNotifications 创建用户通知关联
func (s *NotificationService) createUserNotifications(ctx context.Context, notificationID uint, senderID *uint, receiverIDs []uint) error {
	if len(receiverIDs) == 0 {
		return nil
	}

	userNotifications := make([]model.UserNotification, 0, len(receiverIDs))
	for _, userID := range receiverIDs {
		if senderID != nil && *senderID == userID {
			continue
		}
		userNotifications = append(userNotifications, model.UserNotification{
			NotificationID: notificationID,
			UserID:         userID,
			IsRead:         false,
		})
	}

	if len(userNotifications) == 0 {
		return nil
	}

	return s.repo.BatchCreateUserNotifications(ctx, userNotifications)
}

// sendEmails 异步发送邮件通知
func (s *NotificationService) sendEmails(notification *model.Notification, receiverIDs []uint) {
	var data map[string]any
	if err := json.Unmarshal([]byte(notification.Data), &data); err != nil {
		return
	}

	ctx := context.Background()
	for _, userID := range receiverIDs {
		if notification.SenderID != nil && *notification.SenderID == userID {
			continue
		}

		user, err := s.repo.GetUserByID(ctx, userID)
		if err != nil || user.Email == "" {
			continue
		}

		senderName, _ := data["sender_name"].(string)
		notifMsg := notifier.Message{
			Title:      notification.Title,
			Content:    notification.Content,
			Link:       notification.Link,
			Type:       string(notification.Type),
			SenderName: senderName,
			Data:       data,
		}

		if err := s.notificationSvc.SendEmail(ctx, user.Email, notifMsg); err != nil {
			slog.WarnContext(ctx, "发送邮件通知失败",
				slog.Any("user_id", userID),
				slog.Any("err", err),
			)
		}
	}
}

// broadcast 向所有已启用的出站渠道广播通知
func (s *NotificationService) broadcast(notifType model.NotificationType, title, content, link string, data any) {
	dataMap, _ := data.(map[string]any)
	senderName, _ := dataMap["sender_name"].(string)

	s.notificationSvc.Broadcast(context.Background(), notifier.Message{
		Title:      title,
		Content:    content,
		Link:       link,
		Type:       string(notifType),
		SenderName: senderName,
		Data:       dataMap,
	})
}

// list 获取通知列表
func (s *NotificationService) list(ctx context.Context, userID uint, req *dto.NotificationListRequest, allowedTypes []model.NotificationType) (*dto.NotificationListResponse, error) {
	offset := (req.Page - 1) * req.PageSize

	userNotifications, total, err := s.repo.List(ctx, userID, allowedTypes, offset, req.PageSize)
	if err != nil {
		return nil, err
	}

	unreadCount, err := s.repo.GetUnreadCount(ctx, userID, allowedTypes)
	if err != nil {
		return nil, err
	}

	list := make([]dto.NotificationResponse, len(userNotifications))
	for i, un := range userNotifications {
		list[i] = s.toDTO(&un)
	}

	return &dto.NotificationListResponse{
		List:        list,
		Total:       total,
		Page:        req.Page,
		PageSize:    req.PageSize,
		UnreadCount: unreadCount,
	}, nil
}

// toDTO 转换为DTO
func (s *NotificationService) toDTO(un *model.UserNotification) dto.NotificationResponse {
	notifType := string(un.Notification.Type)
	resp := dto.NotificationResponse{
		ID:        un.ID,
		Type:      notifType,
		TypeText:  getNotificationTypeText(notifType),
		Title:     un.Notification.Title,
		Content:   un.Notification.Content,
		Link:      un.Notification.Link,
		Data:      json.RawMessage(un.Notification.Data),
		TargetID:  un.Notification.TargetID,
		IsRead:    un.IsRead,
		CreatedAt: utils.NewJSONTime(un.CreatedAt),
	}

	if un.ReadAt != nil {
		readAt := utils.NewJSONTime(*un.ReadAt)
		resp.ReadAt = &readAt
	}

	if un.Notification.Sender != nil {
		resp.Sender = &un.Notification.Sender.Nickname
	}

	return resp
}

// getUserNickname 获取用户昵称
func (s *NotificationService) getUserNickname(ctx context.Context, userID uint) string {
	user, err := s.repo.GetUserByID(ctx, userID)
	if err != nil || user == nil || user.Nickname == "" {
		return i18n.Text("common.anonymous")
	}
	return user.Nickname
}

// getReportTypeText 获取反馈类型文本
func getReportTypeText(reportType string) string {
	keyMap := map[string]string{
		"copyright":     "report.type.copyright",
		"inappropriate": "report.type.inappropriate",
		"summary":       "report.type.summary",
		"suggestion":    "report.type.suggestion",
	}
	if key, ok := keyMap[reportType]; ok {
		return i18n.Text(key)
	}
	return reportType
}

// getNotificationTypeText 获取通知类型文本
func getNotificationTypeText(notifType string) string {
	keyMap := map[string]string{
		"comment_reply":   "notify.type.commentReply",
		"comment_new":     "notify.type.commentNew",
		"feedback_new":    "notify.type.feedbackNew",
		"friend_apply":    "notify.type.friendApply",
		"friend_abnormal": "notify.type.friendAbnormal",
		"system_alert":    "notify.type.systemAlert",
	}
	if key, ok := keyMap[notifType]; ok {
		return i18n.Text(key)
	}
	return i18n.Text("notify.type.default")
}
