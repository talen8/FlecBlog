package i18n

// zhTexts 简体中文出站文案词条
var zhTexts = map[string]string{ //nolint:gosec // 词条键名含 password，非凭据
	// 通用
	"common.anonymous":   "匿名用户",
	"common.unknown":     "未知",
	"common.local":       "本地",
	"common.deletedUser": "已删除用户",
	// 评论展示占位
	"comment.deletedPlaceholder": "该评论已被删除",
	"comment.hiddenPlaceholder":  "该评论已被隐藏",
	// 文章导入
	"article.untitled": "未命名文章",
	// 文件上传
	"upload.success": "文件上传成功",
	// 订阅源
	"feed.rssFailed":  "生成RSS订阅失败",
	"feed.atomFailed": "生成Atom订阅失败",
	// 系统信息
	"system.noVersionInfo": "没有可用的版本信息",
	// 站内通知标题与内容
	"notify.commentReply.title":     "在《%s》收到了来自 @%s 的评论回复",
	"notify.commentNew.title":       "收到了新的评论通知",
	"notify.commentNew.content":     "%s：%s",
	"notify.feedback.title":         "收到了新的反馈投诉",
	"notify.feedback.content":       "工单号：%s，类型：%s",
	"notify.friendApply.title":      "收到了新的友链申请",
	"notify.friendApply.content":    "%s：%s - %s",
	"notify.friendAbnormal.title":   "收到了异常友链提醒",
	"notify.friendAbnormal.content": "%s已连续 %d 次检测异常",
	"notify.version.title":          "发现新版本",
	"notify.version.content":        "当前版本 %s，发现新版本 %s",
	// 通知类型展示文案
	"notify.type.commentReply":   "评论回复",
	"notify.type.commentNew":     "新评论",
	"notify.type.feedbackNew":    "反馈投诉",
	"notify.type.friendApply":    "友链申请",
	"notify.type.friendAbnormal": "异常友链",
	"notify.type.systemAlert":    "系统通知",
	"notify.type.default":        "通知",
	// 反馈投诉类型
	"report.type.copyright":     "版权侵权内容投诉",
	"report.type.inappropriate": "不当内容举报投诉",
	"report.type.summary":       "文章摘要问题反馈",
	"report.type.suggestion":    "功能建议优化反馈",
	// Telegram / 飞书出站卡片
	"channel.comment.title":        "📬 收到了新的评论通知",
	"channel.friendApply.title":    "🔗 收到了新的友链申请",
	"channel.feedback.title":       "📝 收到了新的反馈投诉",
	"channel.rss.title":            "📰 RSS订阅日报",
	"channel.rss.unread":           "未读文章：%d 篇",
	"channel.fallback.title":       "📢 站点通知",
	"channel.field.source":         "来源",
	"channel.field.commenter":      "评论者",
	"channel.field.commentContent": "评论内容",
	"channel.field.name":           "名称",
	"channel.field.url":            "地址",
	"channel.field.description":    "描述",
	"channel.field.avatar":         "头像",
	"channel.field.screenshot":     "截图",
	"channel.fieldSeparator":       "：",
	"channel.field.ticketNo":       "工单号",
	"channel.field.reportType":     "举报类型",
	"channel.field.view":           "查看",
	"channel.field.detail":         "详情",
	"channel.field.viewDetail":     "查看详情",
	// 邮件主题
	"email.subject.passwordReset": "重置密码",
	"email.subject.commentReply":  "您收到了来自 %s 的评论回复",
	"email.subject.commentNew":    "收到了新的评论通知",
	"email.subject.feedbackNew":   "收到了新的反馈投诉",
	"email.subject.friendApply":   "收到了新的友链申请",
	"email.subject.default":       "新通知",
	// 订阅欢迎邮件与文章推送邮件
	"email.subscribe.subject":     "订阅成功 - %s",
	"email.subscribe.title":       "订阅成功",
	"email.subscribe.thanks":      "感谢您订阅 <strong>%s</strong>！",
	"email.subscribe.notice":      "您将会收到本站的最新文章推送。",
	"email.subscribe.hint":        "如果这不是您本人的操作，或您想退订，请点击：",
	"email.subscribe.unsubscribe": "退订链接",
	"email.article.subject":       "新文章推送：%s - %s",
	"email.article.readMore":      "阅读全文",
	"email.article.footer":        "这是来自 <strong>%s</strong> 的文章推送。",
	"email.article.hint":          "如需退订，请点击：",
}
