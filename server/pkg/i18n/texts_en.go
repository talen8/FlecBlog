package i18n

// enTexts 英文出站文案词条
var enTexts = map[string]string{
	// 通用
	"common.anonymous":   "Anonymous",
	"common.unknown":     "Unknown",
	"common.local":       "Local",
	"common.deletedUser": "Deleted user",
	// 评论展示占位
	"comment.deletedPlaceholder": "This comment has been deleted",
	"comment.hiddenPlaceholder":  "This comment has been hidden",
	// 文章导入
	"article.untitled": "Untitled article",
	// 文件上传
	"upload.success": "File uploaded successfully",
	// 订阅源
	"feed.rssFailed":  "Failed to generate RSS feed",
	"feed.atomFailed": "Failed to generate Atom feed",
	// 系统信息
	"system.noVersionInfo": "No version information available",
	// 站内通知标题与内容
	"notify.commentReply.title":     "New reply on “%s” from @%s",
	"notify.commentNew.title":       "New comment received",
	"notify.commentNew.content":     "%s: %s",
	"notify.feedback.title":         "New feedback received",
	"notify.feedback.content":       "Ticket: %s, type: %s",
	"notify.friendApply.title":      "New friend link request",
	"notify.friendApply.content":    "%s: %s - %s",
	"notify.friendAbnormal.title":   "Abnormal friend link alert",
	"notify.friendAbnormal.content": "%s failed %d consecutive checks",
	"notify.version.title":          "New version available",
	"notify.version.content":        "Current version %s, new version %s available",
	// 通知类型展示文案
	"notify.type.commentReply":   "Comment reply",
	"notify.type.commentNew":     "New comment",
	"notify.type.feedbackNew":    "Feedback",
	"notify.type.friendApply":    "Friend link request",
	"notify.type.friendAbnormal": "Abnormal friend link",
	"notify.type.systemAlert":    "System notice",
	"notify.type.default":        "Notification",
	// 反馈投诉类型
	"report.type.copyright":     "Copyright infringement",
	"report.type.inappropriate": "Inappropriate content",
	"report.type.summary":       "Article summary issue",
	"report.type.suggestion":    "Feature suggestion",
	// Telegram / 飞书出站卡片
	"channel.comment.title":        "📬 New comment received",
	"channel.friendApply.title":    "🔗 New friend link request",
	"channel.feedback.title":       "📝 New feedback received",
	"channel.rss.title":            "📰 RSS daily digest",
	"channel.rss.unread":           "%d unread article(s)",
	"channel.fallback.title":       "📢 Site notification",
	"channel.field.source":         "Source",
	"channel.field.commenter":      "Commenter",
	"channel.field.commentContent": "Comment",
	"channel.field.name":           "Name",
	"channel.field.url":            "URL",
	"channel.field.description":    "Description",
	"channel.field.avatar":         "Avatar",
	"channel.field.screenshot":     "Screenshot",
	"channel.fieldSeparator":       ": ",
	"channel.field.ticketNo":       "Ticket",
	"channel.field.reportType":     "Report type",
	"channel.field.view":           "View",
	"channel.field.detail":         "Details",
	"channel.field.viewDetail":     "View details",
	// 邮件主题
	"email.subject.passwordReset": "Reset Password",
	"email.subject.commentReply":  "New reply from %s",
	"email.subject.commentNew":    "New comment received",
	"email.subject.feedbackNew":   "New feedback received",
	"email.subject.friendApply":   "New friend link request",
	"email.subject.default":       "New notification",
	// 订阅欢迎邮件与文章推送邮件
	"email.subscribe.subject":     "Subscription confirmed - %s",
	"email.subscribe.title":       "Subscription confirmed",
	"email.subscribe.thanks":      "Thanks for subscribing to <strong>%s</strong>!",
	"email.subscribe.notice":      "You will receive new posts from this site.",
	"email.subscribe.hint":        "If this wasn't you, or you want to unsubscribe, click:",
	"email.subscribe.unsubscribe": "Unsubscribe",
	"email.article.subject":       "New post: %s - %s",
	"email.article.readMore":      "Read more",
	"email.article.footer":        "This post notification is from <strong>%s</strong>.",
	"email.article.hint":          "To unsubscribe, click:",
}
