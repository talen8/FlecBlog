package i18n

// texts 出站文案词条：key → {zh, en}
var texts = map[string][2]string{
	// 通用
	"common.anonymous":   {"匿名用户", "Anonymous"},
	"common.unknown":     {"未知", "Unknown"},
	"common.local":       {"本地", "Local"},
	"common.deletedUser": {"已删除用户", "Deleted user"},

	// 评论展示占位
	"comment.deletedPlaceholder": {"该评论已被删除", "This comment has been deleted"},
	"comment.hiddenPlaceholder":  {"该评论已被隐藏", "This comment has been hidden"},

	// 文章导入
	"article.untitled": {"未命名文章", "Untitled article"},

	// 文件上传
	"upload.success": {"文件上传成功", "File uploaded successfully"},

	// 订阅源
	"feed.rssFailed":  {"生成RSS订阅失败", "Failed to generate RSS feed"},
	"feed.atomFailed": {"生成Atom订阅失败", "Failed to generate Atom feed"},

	// 系统信息
	"system.noVersionInfo": {"没有可用的版本信息", "No version information available"},

	// 站内通知标题与内容
	"notify.commentReply.title":     {"在《%s》收到了来自 @%s 的评论回复", "New reply on “%s” from @%s"},
	"notify.commentNew.title":       {"收到了新的评论通知", "New comment received"},
	"notify.commentNew.content":     {"%s：%s", "%s: %s"},
	"notify.feedback.title":         {"收到了新的反馈投诉", "New feedback received"},
	"notify.feedback.content":       {"工单号：%s，类型：%s", "Ticket: %s, type: %s"},
	"notify.friendApply.title":      {"收到了新的友链申请", "New friend link request"},
	"notify.friendApply.content":    {"%s：%s - %s", "%s: %s - %s"},
	"notify.friendAbnormal.title":   {"收到了异常友链提醒", "Abnormal friend link alert"},
	"notify.friendAbnormal.content": {"%s已连续 %d 次检测异常", "%s failed %d consecutive checks"},
	"notify.version.title":          {"发现新版本", "New version available"},
	"notify.version.content":        {"当前版本 %s，发现新版本 %s", "Current version %s, new version %s available"},

	// 通知类型展示文案
	"notify.type.commentReply":   {"评论回复", "Comment reply"},
	"notify.type.commentNew":     {"新评论", "New comment"},
	"notify.type.feedbackNew":    {"反馈投诉", "Feedback"},
	"notify.type.friendApply":    {"友链申请", "Friend link request"},
	"notify.type.friendAbnormal": {"异常友链", "Abnormal friend link"},
	"notify.type.systemAlert":    {"系统通知", "System notice"},
	"notify.type.default":        {"通知", "Notification"},

	// 反馈投诉类型
	"report.type.copyright":     {"版权侵权内容投诉", "Copyright infringement"},
	"report.type.inappropriate": {"不当内容举报投诉", "Inappropriate content"},
	"report.type.summary":       {"文章摘要问题反馈", "Article summary issue"},
	"report.type.suggestion":    {"功能建议优化反馈", "Feature suggestion"},

	// Telegram / 飞书出站卡片
	"channel.comment.title":        {"📬 收到了新的评论通知", "📬 New comment received"},
	"channel.friendApply.title":    {"🔗 收到了新的友链申请", "🔗 New friend link request"},
	"channel.feedback.title":       {"📝 收到了新的反馈投诉", "📝 New feedback received"},
	"channel.rss.title":            {"📰 RSS订阅日报", "📰 RSS daily digest"},
	"channel.rss.unread":           {"未读文章：%d 篇", "%d unread article(s)"},
	"channel.fallback.title":       {"📢 站点通知", "📢 Site notification"},
	"channel.field.source":         {"来源", "Source"},
	"channel.field.commenter":      {"评论者", "Commenter"},
	"channel.field.commentContent": {"评论内容", "Comment"},
	"channel.field.name":           {"名称", "Name"},
	"channel.field.url":            {"地址", "URL"},
	"channel.field.description":    {"描述", "Description"},
	"channel.field.avatar":         {"头像", "Avatar"},
	"channel.field.screenshot":     {"截图", "Screenshot"},
	"channel.fieldSeparator":       {"：", ": "},
	"channel.field.ticketNo":       {"工单号", "Ticket"},
	"channel.field.reportType":     {"举报类型", "Report type"},
	"channel.field.view":           {"查看", "View"},
	"channel.field.detail":         {"详情", "Details"},
	"channel.field.viewDetail":     {"查看详情", "View details"},

	// 邮件主题
	"email.subject.passwordReset": {"重置密码", "Reset Password"},
	"email.subject.commentReply":  {"您收到了来自 %s 的评论回复", "New reply from %s"},
	"email.subject.commentNew":    {"收到了新的评论通知", "New comment received"},
	"email.subject.feedbackNew":   {"收到了新的反馈投诉", "New feedback received"},
	"email.subject.friendApply":   {"收到了新的友链申请", "New friend link request"},
	"email.subject.default":       {"新通知", "New notification"},

	// 订阅欢迎邮件与文章推送邮件
	"email.subscribe.subject":     {"订阅成功 - %s", "Subscription confirmed - %s"},
	"email.subscribe.title":       {"订阅成功", "Subscription confirmed"},
	"email.subscribe.thanks":      {"感谢您订阅 <strong>%s</strong>！", "Thanks for subscribing to <strong>%s</strong>!"},
	"email.subscribe.notice":      {"您将会收到本站的最新文章推送。", "You will receive new posts from this site."},
	"email.subscribe.hint":        {"如果这不是您本人的操作，或您想退订，请点击：", "If this wasn't you, or you want to unsubscribe, click:"},
	"email.subscribe.unsubscribe": {"退订链接", "Unsubscribe"},
	"email.article.subject":       {"新文章推送：%s - %s", "New post: %s - %s"},
	"email.article.readMore":      {"阅读全文", "Read more"},
	"email.article.footer":        {"这是来自 <strong>%s</strong> 的文章推送。", "This post notification is from <strong>%s</strong>."},
	"email.article.hint":          {"如需退订，请点击：", "To unsubscribe, click:"},
}
