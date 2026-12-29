package errcode

import "net/http"

// 通用错误码 (10000-10999)
var (
	// 服务端
	ServerError = NewError(10000, "服务内部错误").WithKey("error.serverError").WithHTTPStatus(http.StatusInternalServerError)

	// 入参
	InvalidParams   = NewError(10001, "入参错误").WithKey("error.invalidParams").WithHTTPStatus(http.StatusBadRequest)
	InvalidID       = NewError(10001, "无效的ID").WithKey("error.invalidId").WithHTTPStatus(http.StatusBadRequest)
	InvalidTicketNo = NewError(10001, "工单号不能为空").WithKey("error.ticketNoRequired").WithHTTPStatus(http.StatusBadRequest)

	// 资源
	NotFound           = NewError(10002, "资源不存在").WithKey("error.resourceNotFound").WithHTTPStatus(http.StatusNotFound)
	NoAvailableArticle = NewError(10002, "暂无可用文章").WithKey("error.noAvailableArticle").WithHTTPStatus(http.StatusNotFound)

	// 认证与权限
	Unauthorized     = NewError(10003, "未授权访问").WithKey("error.unauthorized").WithHTTPStatus(http.StatusUnauthorized)
	LoginRequired    = NewError(10003, "请先登录").WithKey("error.loginRequired").WithHTTPStatus(http.StatusUnauthorized)
	PermissionDenied = NewError(10004, "权限不足，需要管理员权限").WithKey("error.forbidden").WithHTTPStatus(http.StatusForbidden)

	// 限流
	RateLimited = NewError(10005, "请求过于频繁，请稍后重试").WithKey("error.rateLimited").WithHTTPStatus(http.StatusTooManyRequests)
)

// 固定业务提示：沿用通用码（10000 / 10001），仅附加 message_key 供前台词典渲染；
// message 保留中文原文，admin / MCP / 第三方调用方读取方式不变。
var (
	// 入参（10001 / HTTP 400）
	SlugRequired                 = NewError(10001, "slug不能为空").WithKey("error.slugRequired").WithHTTPStatus(http.StatusBadRequest)
	InvalidUploadType            = NewError(10001, "无效的上传类型").WithKey("error.invalidUploadType").WithHTTPStatus(http.StatusBadRequest)
	ImportFileRequired           = NewError(10001, "请选择要导入的文件").WithKey("error.importFileRequired").WithHTTPStatus(http.StatusBadRequest)
	ImportFileLimit              = NewError(10001, "单次最多导入100个文件").WithKey("error.importFileLimit").WithHTTPStatus(http.StatusBadRequest)
	ImportFileTooLarge           = NewError(10001, "文件大小不能超过10MB").WithKey("error.importFileTooLarge").WithHTTPStatus(http.StatusBadRequest)
	ImportFileTypeUnsupported    = NewError(10001, "只支持JSON格式的文件").WithKey("error.importFileTypeUnsupported").WithHTTPStatus(http.StatusBadRequest)
	ImportTypeUnsupported        = NewError(10001, "暂不支持该导入类型").WithKey("error.importTypeUnsupported").WithHTTPStatus(http.StatusBadRequest)
	ImportSourceUnsupported      = NewError(10001, "不支持的来源类型，仅支持 hexo 和 markdown").WithKey("error.importSourceUnsupported").WithHTTPStatus(http.StatusBadRequest)
	GuestCommentIdentityRequired = NewError(10001, "游客评论需要提供昵称和邮箱").WithKey("error.guestCommentIdentityRequired").WithHTTPStatus(http.StatusBadRequest)
	SettingGroupRequired         = NewError(10001, "配置分组不能为空").WithKey("error.settingGroupRequired").WithHTTPStatus(http.StatusBadRequest)
	SettingContentRequired       = NewError(10001, "配置内容不能为空").WithKey("error.settingContentRequired").WithHTTPStatus(http.StatusBadRequest)
	SceneRequired                = NewError(10001, "scene 不能为空").WithKey("error.sceneRequired").WithHTTPStatus(http.StatusBadRequest)
	LoginTypeUnsupported         = NewError(10001, "不支持的登录方式").WithKey("error.loginTypeUnsupported").WithHTTPStatus(http.StatusBadRequest)
	InvalidUserID                = NewError(10001, "无效的用户ID").WithKey("error.invalidUserId").WithHTTPStatus(http.StatusBadRequest)
	InvalidEmail                 = NewError(10001, "邮箱格式不正确").WithKey("error.invalidEmail").WithHTTPStatus(http.StatusBadRequest)
	InvalidWebsite               = NewError(10001, "网址格式不正确").WithKey("error.invalidUrl").WithHTTPStatus(http.StatusBadRequest)
	TokenRequired                = NewError(10001, "缺少token参数").WithKey("error.tokenRequired").WithHTTPStatus(http.StatusBadRequest)
	InvalidArticleID             = NewError(10001, "无效的文章ID").WithKey("error.invalidArticleId").WithHTTPStatus(http.StatusBadRequest)

	// 服务端（10000 / HTTP 500）
	AIConfigFailed           = NewError(10000, "AI 服务配置不可用").WithKey("error.aiConfigFailed").WithHTTPStatus(http.StatusInternalServerError)
	FileReadFailed           = NewError(10000, "文件读取失败").WithKey("error.fileReadFailed").WithHTTPStatus(http.StatusInternalServerError)
	GetSettingFailed         = NewError(10000, "获取配置失败").WithKey("error.getSettingFailed").WithHTTPStatus(http.StatusInternalServerError)
	ResetMCPSecretFailed     = NewError(10000, "重置 MCP Secret 失败").WithKey("error.resetMcpSecretFailed").WithHTTPStatus(http.StatusInternalServerError)
	StatsFailed              = NewError(10000, "获取统计数据失败").WithKey("error.statsFailed").WithHTTPStatus(http.StatusInternalServerError)
	UpdateSettingFailed      = NewError(10000, "更新配置失败").WithKey("error.updateSettingFailed").WithHTTPStatus(http.StatusInternalServerError)
	WechatConfigFailed       = NewError(10000, "获取微信配置失败").WithKey("error.wechatConfigFailed").WithHTTPStatus(http.StatusInternalServerError)
	WechatLoginDisabled      = NewError(10000, "微信小程序登录未启用").WithKey("error.wechatLoginDisabled").WithHTTPStatus(http.StatusInternalServerError)
	WechatNotConfigured      = NewError(10000, "微信小程序未配置").WithKey("error.wechatNotConfigured").WithHTTPStatus(http.StatusInternalServerError)
	WechatVerifyFailed       = NewError(10000, "微信身份验证失败").WithKey("error.wechatVerifyFailed").WithHTTPStatus(http.StatusInternalServerError)
	WechatLoginFailed        = NewError(10000, "微信登录失败").WithKey("error.wechatLoginFailed").WithHTTPStatus(http.StatusInternalServerError)
	WechatSceneExpired       = NewError(10000, "确认失败，场景可能已过期").WithKey("error.wechatSceneExpired").WithHTTPStatus(http.StatusInternalServerError)
	UserInfoFetchFailed      = NewError(10000, "获取用户信息失败").WithKey("error.userInfoFetchFailed").WithHTTPStatus(http.StatusInternalServerError)
	UserNotFound             = NewError(10000, "未找到用户信息").WithKey("error.userNotFound").WithHTTPStatus(http.StatusInternalServerError)
	CurrentUserNotFound      = NewError(10000, "未找到当前用户信息").WithKey("error.currentUserNotFound").WithHTTPStatus(http.StatusInternalServerError)
	CurrentUserInvalid       = NewError(10000, "当前用户信息无效").WithKey("error.currentUserInvalid").WithHTTPStatus(http.StatusInternalServerError)
	NotLoggedIn              = NewError(10000, "未登录").WithKey("error.notLoggedIn").WithHTTPStatus(http.StatusInternalServerError)
	RefreshTokenRequired     = NewError(10000, "未提供 refresh token").WithKey("error.refreshTokenRequired").WithHTTPStatus(http.StatusInternalServerError)
	TokenMissing             = NewError(10000, "未提供令牌").WithKey("error.tokenMissing").WithHTTPStatus(http.StatusInternalServerError)
	VideoURLParseFailed      = NewError(10000, "无法解析视频URL").WithKey("error.videoUrlParseFailed").WithHTTPStatus(http.StatusInternalServerError)
	VideoPlatformUnsupported = NewError(10000, "不支持的视频平台").WithKey("error.videoPlatformUnsupported").WithHTTPStatus(http.StatusInternalServerError)
	InvalidURL               = NewError(10000, "无效的URL").WithKey("error.invalidUrl").WithHTTPStatus(http.StatusInternalServerError)
)

// 业务规则错误：沿用通用码，供 service 直接返回；handler 用 response.Error 输出
var (
	// 认证
	PasswordIncorrect    = NewError(10001, "密码错误").WithKey("error.passwordIncorrect").WithHTTPStatus(http.StatusBadRequest)
	OldPasswordIncorrect = NewError(10001, "原密码错误").WithKey("error.oldPasswordIncorrect").WithHTTPStatus(http.StatusBadRequest)
	PasswordMismatch     = NewError(10001, "两次输入的密码不一致").WithKey("error.passwordMismatch").WithHTTPStatus(http.StatusBadRequest)
	PasswordAlreadySet   = NewError(10001, "已设置密码，请使用修改密码功能").WithKey("error.passwordAlreadySet").WithHTTPStatus(http.StatusBadRequest)
	AccountDisabled      = NewError(10004, "该账号已被禁用，请联系管理员").WithKey("error.accountDisabled").WithHTTPStatus(http.StatusForbidden)
	GuestLoginForbidden  = NewError(10004, "游客账户无法登录，请先注册成为正式用户").WithKey("error.guestLoginForbidden").WithHTTPStatus(http.StatusForbidden)
	EmailExists          = NewError(10006, "邮箱已被注册").WithKey("error.emailExists").WithHTTPStatus(http.StatusConflict)
	EmailNotRegistered   = NewError(10002, "该邮箱未注册").WithKey("error.emailNotRegistered").WithHTTPStatus(http.StatusNotFound)
	AdminResetForbidden  = NewError(10004, "管理员及超级管理员账号不支持此方式重置密码").WithKey("error.adminResetForbidden").WithHTTPStatus(http.StatusForbidden)
	LastSuperAdmin       = NewError(10004, "系统中至少需要保留一个超级管理员").WithKey("error.lastSuperAdmin").WithHTTPStatus(http.StatusForbidden)
	OAuthNotBound        = NewError(10001, "未绑定该登录方式").WithKey("error.oauthNotBound").WithHTTPStatus(http.StatusBadRequest)
	LastLoginMethod      = NewError(10001, "至少保留一种登录方式").WithKey("error.lastLoginMethod").WithHTTPStatus(http.StatusBadRequest)

	// 验证码
	VerificationInvalid = NewError(10001, "验证码错误").WithKey("error.verificationInvalid").WithHTTPStatus(http.StatusBadRequest)
	VerificationUsed    = NewError(10001, "验证码已被使用").WithKey("error.verificationUsed").WithHTTPStatus(http.StatusBadRequest)
	VerificationExpired = NewError(10001, "验证码已过期").WithKey("error.verificationExpired").WithHTTPStatus(http.StatusBadRequest)
	VerificationTooMany = NewError(10005, "验证失败次数过多，请重新获取验证码").WithKey("error.verificationTooMany").WithHTTPStatus(http.StatusTooManyRequests)

	// 订阅
	AlreadySubscribed       = NewError(10006, "该邮箱已订阅").WithKey("error.alreadySubscribed").WithHTTPStatus(http.StatusConflict)
	AlreadyUnsubscribed     = NewError(10001, "该邮箱已退订").WithKey("error.alreadyUnsubscribed").WithHTTPStatus(http.StatusBadRequest)
	InvalidUnsubscribeToken = NewError(10001, "无效的退订链接").WithKey("error.invalidUnsubscribeToken").WithHTTPStatus(http.StatusBadRequest)

	// 评论
	CommentSubmitFailed   = NewError(10001, "评论提交失败").WithKey("error.commentSubmitFailed").WithHTTPStatus(http.StatusBadRequest)
	InvalidPageKey        = NewError(10001, "无效的页面标识").WithKey("error.invalidPageKey").WithHTTPStatus(http.StatusBadRequest)
	CommentTargetMismatch = NewError(10001, "不能跨目标回复评论").WithKey("error.commentTargetMismatch").WithHTTPStatus(http.StatusBadRequest)
)

// 内容资源错误：admin CRUD 与导入场景，复用通用码
var (
	CategoryNotFound        = NewError(10002, "分类不存在").WithKey("error.categoryNotFound").WithHTTPStatus(http.StatusNotFound)
	CategoryExists          = NewError(10006, "分类已存在").WithKey("error.categoryExists").WithHTTPStatus(http.StatusConflict)
	TagNotFound             = NewError(10002, "标签不存在").WithKey("error.tagNotFound").WithHTTPStatus(http.StatusNotFound)
	TagExists               = NewError(10006, "标签已存在").WithKey("error.tagExists").WithHTTPStatus(http.StatusConflict)
	ArticleNotFound         = NewError(10002, "文章不存在").WithKey("error.articleNotFound").WithHTTPStatus(http.StatusNotFound)
	MomentNotFound          = NewError(10002, "动态不存在").WithKey("error.momentNotFound").WithHTTPStatus(http.StatusNotFound)
	FriendNotFound          = NewError(10002, "友链不存在").WithKey("error.friendNotFound").WithHTTPStatus(http.StatusNotFound)
	FriendTypeNotFound      = NewError(10002, "友链类型不存在").WithKey("error.friendTypeNotFound").WithHTTPStatus(http.StatusNotFound)
	CommentNotFound         = NewError(10002, "评论不存在").WithKey("error.commentNotFound").WithHTTPStatus(http.StatusNotFound)
	CommentForbidden        = NewError(10004, "无权操作此评论").WithKey("error.commentForbidden").WithHTTPStatus(http.StatusForbidden)
	CommentContentRequired  = NewError(10001, "评论内容为空").WithKey("error.commentContentRequired").WithHTTPStatus(http.StatusBadRequest)
	CommentImportInvalid    = NewError(10001, "没有找到有效的评论数据").WithKey("error.commentImportInvalid").WithHTTPStatus(http.StatusBadRequest)
	EmailRequired           = NewError(10001, "邮箱为空").WithKey("error.emailRequired").WithHTTPStatus(http.StatusBadRequest)
	AdminOperationForbidden = NewError(10004, "无权限操作该账号").WithKey("error.adminOperationForbidden").WithHTTPStatus(http.StatusForbidden)
)

// 上游依赖失败：HTTP 502，code 沿用 10000
var (
	AIServiceFailed     = NewError(10000, "AI 服务请求失败").WithKey("error.aiServiceFailed").WithHTTPStatus(http.StatusBadGateway)
	ImageDownloadFailed = NewError(10000, "图片下载失败").WithKey("error.imageDownloadFailed").WithHTTPStatus(http.StatusBadGateway)
	LinkParseFailed     = NewError(10000, "网页信息解析失败").WithKey("error.linkParseFailed").WithHTTPStatus(http.StatusBadGateway)
)

// 用户/认证错误码 (20000-20999)
var (
	TokenError = NewError(20004, "Token错误或已过期").WithKey("error.tokenExpired").WithHTTPStatus(http.StatusUnauthorized)
)

// 文件上传错误码 (40000-40999)
var (
	FileUploadError  = NewError(40001, "文件上传失败").WithKey("error.uploadFailed").WithHTTPStatus(http.StatusBadRequest)
	FileNotFound     = NewError(40003, "文件不存在").WithKey("error.fileNotFound").WithHTTPStatus(http.StatusNotFound)
	FileProcessError = NewError(40006, "文件处理失败").WithKey("error.fileProcessFailed").WithHTTPStatus(http.StatusBadRequest)
)
