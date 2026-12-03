package i18n

// jaTexts 日語出站文案詞條
var jaTexts = map[string]string{ //nolint:gosec // 词条键名含 password，非凭据
	// 通用
	"common.anonymous":   "匿名ユーザー",
	"common.unknown":     "不明",
	"common.local":       "ローカル",
	"common.deletedUser": "削除されたユーザー",

	// 评论展示占位
	"comment.deletedPlaceholder": "このコメントは削除されました",
	"comment.hiddenPlaceholder":  "このコメントは非表示になりました",

	// 文章导入
	"article.untitled": "無題の記事",

	// 文件上传
	"upload.success": "ファイルのアップロードに成功しました",

	// 订阅源
	"feed.rssFailed":  "RSSフィードの生成に失敗しました",
	"feed.atomFailed": "Atomフィードの生成に失敗しました",

	// 系统信息
	"system.noVersionInfo": "利用可能なバージョン情報がありません",

	// 站内通知标题与内容
	"notify.commentReply.title":     "「%s」で @%s からコメント返信を受け取りました",
	"notify.commentNew.title":       "新しいコメントを受け取りました",
	"notify.commentNew.content":     "%s：%s",
	"notify.feedback.title":         "新しいフィードバックを受け取りました",
	"notify.feedback.content":       "チケット番号：%s、種類：%s",
	"notify.friendApply.title":      "新しい友達リンク申請を受け取りました",
	"notify.friendApply.content":    "%s：%s - %s",
	"notify.friendAbnormal.title":   "友達リンクの異常を検出しました",
	"notify.friendAbnormal.content": "%s が %d 回連続で異常を検出しました",
	"notify.version.title":          "新しいバージョンが見つかりました",
	"notify.version.content":        "現在のバージョン %s、新しいバージョン %s が利用可能です",

	// 通知类型展示文案
	"notify.type.commentReply":   "コメント返信",
	"notify.type.commentNew":     "新しいコメント",
	"notify.type.feedbackNew":    "フィードバック",
	"notify.type.friendApply":    "友達リンク申請",
	"notify.type.friendAbnormal": "友達リンク異常",
	"notify.type.systemAlert":    "システム通知",
	"notify.type.default":        "通知",

	// 反馈投诉类型
	"report.type.copyright":     "著作権侵害コンテンツの報告",
	"report.type.inappropriate": "不適切なコンテンツの報告",
	"report.type.summary":       "記事概要の問題に関するフィードバック",
	"report.type.suggestion":    "機能改善の提案",

	// Telegram / 飞书出站卡片
	"channel.comment.title":        "📬 新しいコメント通知を受け取りました",
	"channel.friendApply.title":    "🔗 新しい友達リンク申請を受け取りました",
	"channel.feedback.title":       "📝 新しいフィードバックを受け取りました",
	"channel.rss.title":            "📰 RSS 每日ダイジェスト",
	"channel.rss.unread":           "未読記事：%d 件",
	"channel.fallback.title":       "📢 サイト通知",
	"channel.field.source":         "ソース",
	"channel.field.commenter":      "コメント者",
	"channel.field.commentContent": "コメント内容",
	"channel.field.name":           "名前",
	"channel.field.url":            "URL",
	"channel.field.description":    "説明",
	"channel.field.avatar":         "アバター",
	"channel.field.screenshot":     "スクリーンショット",
	"channel.fieldSeparator":       "：",
	"channel.field.ticketNo":       "チケット番号",
	"channel.field.reportType":     "報告種類",
	"channel.field.view":           "表示",
	"channel.field.detail":         "詳細",
	"channel.field.viewDetail":     "詳細を見る",

	// 邮件主题
	"email.subject.passwordReset": "パスワードの再設定",
	"email.subject.commentReply":  "%s からコメント返信を受け取りました",
	"email.subject.commentNew":    "新しいコメント通知を受け取りました",
	"email.subject.feedbackNew":   "新しいフィードバックを受け取りました",
	"email.subject.friendApply":   "新しい友達リンク申請を受け取りました",
	"email.subject.default":       "新しい通知",

	// 订阅欢迎邮件与文章推送邮件
	"email.subscribe.subject":     "購読完了 - %s",
	"email.subscribe.title":       "購読完了",
	"email.subscribe.thanks":      "<strong>%s</strong> の購読ありがとうございます！",
	"email.subscribe.notice":      "サイトの最新記事をお届けします。",
	"email.subscribe.hint":        "この操作に心当たりがない場合、または購読を解除したい場合はこちら：",
	"email.subscribe.unsubscribe": "購読解除リンク",
	"email.article.subject":       "新しい記事：%s - %s",
	"email.article.readMore":      "続きを読む",
	"email.article.footer":        "これは <strong>%s</strong> からの記事配信です。",
	"email.article.hint":          "購読を解除するにはこちら：",
}
