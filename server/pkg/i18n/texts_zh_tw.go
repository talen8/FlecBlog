package i18n

// zhTWTexts 繁体中文出站文案词条
var zhTWTexts = map[string]string{ //nolint:gosec // 词条键名含 password，非凭据
	// 通用
	"common.anonymous":   "匿名使用者",
	"common.unknown":     "未知",
	"common.local":       "本地",
	"common.deletedUser": "已刪除使用者",
	// 评论展示占位
	"comment.deletedPlaceholder": "該評論已被刪除",
	"comment.hiddenPlaceholder":  "該評論已被隱藏",
	// 文章导入
	"article.untitled": "未命名文章",
	// 文件上传
	"upload.success": "檔案上傳成功",
	// 订阅源
	"feed.rssFailed":  "生成RSS訂閱失敗",
	"feed.atomFailed": "生成Atom訂閱失敗",
	// 系统信息
	"system.noVersionInfo": "沒有可用的版本資訊",
	// 站内通知标题与内容
	"notify.commentReply.title":     "在《%s》收到了來自 @%s 的評論回覆",
	"notify.commentNew.title":       "收到了新的評論通知",
	"notify.commentNew.content":     "%s：%s",
	"notify.feedback.title":         "收到了新的反饋投訴",
	"notify.feedback.content":       "工單號：%s，型別：%s",
	"notify.friendApply.title":      "收到了新的友鏈申請",
	"notify.friendApply.content":    "%s：%s - %s",
	"notify.friendAbnormal.title":   "收到了異常友鏈提醒",
	"notify.friendAbnormal.content": "%s已連續 %d 次檢測異常",
	"notify.version.title":          "發現新版本",
	"notify.version.content":        "當前版本 %s，發現新版本 %s",
	// 通知类型展示文案
	"notify.type.commentReply":   "評論回覆",
	"notify.type.commentNew":     "新評論",
	"notify.type.feedbackNew":    "反饋投訴",
	"notify.type.friendApply":    "友鏈申請",
	"notify.type.friendAbnormal": "異常友鏈",
	"notify.type.systemAlert":    "系統通知",
	"notify.type.default":        "通知",
	// 反馈投诉类型
	"report.type.copyright":     "版權侵權內容投訴",
	"report.type.inappropriate": "不當內容舉報投訴",
	"report.type.summary":       "文章摘要問題反饋",
	"report.type.suggestion":    "功能建議最佳化反饋",
	// Telegram / 飞书出站卡片
	"channel.comment.title":        "📬 收到了新的評論通知",
	"channel.friendApply.title":    "🔗 收到了新的友鏈申請",
	"channel.feedback.title":       "📝 收到了新的反饋投訴",
	"channel.rss.title":            "📰 RSS訂閱日報",
	"channel.rss.unread":           "未讀文章：%d 篇",
	"channel.fallback.title":       "📢 站點通知",
	"channel.field.source":         "來源",
	"channel.field.commenter":      "評論者",
	"channel.field.commentContent": "評論內容",
	"channel.field.name":           "名稱",
	"channel.field.url":            "地址",
	"channel.field.description":    "描述",
	"channel.field.avatar":         "頭像",
	"channel.field.screenshot":     "截圖",
	"channel.fieldSeparator":       "：",
	"channel.field.ticketNo":       "工單號",
	"channel.field.reportType":     "舉報型別",
	"channel.field.view":           "檢視",
	"channel.field.detail":         "詳情",
	"channel.field.viewDetail":     "檢視詳情",
	// 邮件主题
	"email.subject.passwordReset": "重置密碼",
	"email.subject.commentReply":  "您收到了來自 %s 的評論回覆",
	"email.subject.commentNew":    "收到了新的評論通知",
	"email.subject.feedbackNew":   "收到了新的反饋投訴",
	"email.subject.friendApply":   "收到了新的友鏈申請",
	"email.subject.default":       "新通知",
	// 订阅欢迎邮件与文章推送邮件
	"email.subscribe.subject":     "訂閱成功 - %s",
	"email.subscribe.title":       "訂閱成功",
	"email.subscribe.thanks":      "感謝您訂閱 <strong>%s</strong>！",
	"email.subscribe.notice":      "您將會收到本站的最新文章推送。",
	"email.subscribe.hint":        "如果這不是您本人的操作，或您想退訂，請點選：",
	"email.subscribe.unsubscribe": "退訂連結",
	"email.article.subject":       "新文章推送：%s - %s",
	"email.article.readMore":      "閱讀全文",
	"email.article.footer":        "這是來自 <strong>%s</strong> 的文章推送。",
	"email.article.hint":          "如需退訂，請點選：",
}
