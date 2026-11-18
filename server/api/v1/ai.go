package v1

import (
	"log/slog"

	"flec_blog/config"
	"flec_blog/internal/dto"
	"flec_blog/internal/service"
	"flec_blog/pkg/ai"
	"flec_blog/pkg/errcode"
	"flec_blog/pkg/response"

	"github.com/gin-gonic/gin"
)

// AIController AI功能控制器
type AIController struct {
	settingService *service.SettingService
}

// NewAIController 创建AI控制器
func NewAIController(settingService *service.SettingService) *AIController {
	return &AIController{
		settingService: settingService,
	}
}

// getAIProvider 获取AI服务提供商
func (c *AIController) getAIProvider() (ai.Provider, error) {
	cfg, err := c.settingService.GetAIConfig()
	if err != nil {
		return nil, err
	}

	provider, err := ai.GetProvider(cfg)
	if err != nil {
		return nil, err
	}

	return provider, nil
}

// TestConfig 测试AI配置是否可用
//
//	@Summary		测试AI配置
//	@Description	使用提供的配置测试AI服务连通性
//	@Tags			AI功能
//	@Accept			json
//	@Produce		json
//	@Security		BearerAuth
//	@Param			request	body		dto.AITestRequest	true	"AI配置"
//	@Success		200		{object}	response.Response
//	@Failure		400		{object}	response.Response
//	@Failure		401		{object}	response.Response
//	@Failure		403		{object}	response.Response
//	@Failure		500		{object}	response.Response
//	@Failure		502		{object}	response.Response
//	@Router			/admin/ai/test [post]
func (c *AIController) TestConfig(ctx *gin.Context) {
	var req dto.AITestRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		response.ValidateFailed(ctx, err.Error())
		return
	}

	cfg := &config.AIConfig{
		BaseURL: req.BaseURL,
		APIKey:  req.APIKey,
		Model:   req.Model,
	}
	provider, err := ai.GetProvider(cfg)
	if err != nil {
		slog.ErrorContext(ctx.Request.Context(), "AI 配置不可用", slog.Any("err", err))
		response.Error(ctx, errcode.AIConfigFailed)
		return
	}
	if err := provider.Test(); err != nil {
		slog.ErrorContext(ctx.Request.Context(), "AI 服务连通性测试失败", slog.Any("err", err))
		response.Error(ctx, errcode.AIServiceFailed)
		return
	}
	response.Success(ctx, nil)
}

// Summary 生成文章摘要
//
//	@Summary		生成文章摘要
//	@Description	基于文章内容和提示词生成文章摘要
//	@Tags			AI功能
//	@Accept			json
//	@Produce		json
//	@Security		BearerAuth
//	@Param			request	body		dto.AISummaryRequest	true	"文章内容"
//	@Success		200		{object}	response.Response{data=dto.AISummaryResponse}
//	@Failure		400		{object}	response.Response
//	@Failure		401		{object}	response.Response
//	@Failure		403		{object}	response.Response
//	@Failure		500		{object}	response.Response
//	@Failure		502		{object}	response.Response
//	@Router			/admin/ai/summary [post]
func (c *AIController) Summary(ctx *gin.Context) {
	var req dto.AISummaryRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		response.ValidateFailed(ctx, err.Error())
		return
	}

	provider, err := c.getAIProvider()
	if err != nil {
		slog.ErrorContext(ctx.Request.Context(), "获取 AI 服务配置失败", slog.Any("err", err))
		response.Error(ctx, errcode.AIConfigFailed)
		return
	}

	summary, err := provider.GenerateSummary(req.Content)
	if err != nil {
		slog.ErrorContext(ctx.Request.Context(), "生成文章摘要失败", slog.Any("err", err))
		response.Error(ctx, errcode.AIServiceFailed)
		return
	}

	response.Success(ctx, dto.AISummaryResponse{Summary: summary})
}

// AISummary 生成AI摘要
//
//	@Summary		生成AI摘要
//	@Description	基于文章内容和提示词生成AI摘要
//	@Tags			AI功能
//	@Accept			json
//	@Produce		json
//	@Security		BearerAuth
//	@Param			request	body		dto.AIAISummaryRequest	true	"文章内容"
//	@Success		200		{object}	response.Response{data=dto.AIAISummaryResponse}
//	@Failure		400		{object}	response.Response
//	@Failure		401		{object}	response.Response
//	@Failure		403		{object}	response.Response
//	@Failure		500		{object}	response.Response
//	@Failure		502		{object}	response.Response
//	@Router			/admin/ai/ai-summary [post]
func (c *AIController) AISummary(ctx *gin.Context) {
	var req dto.AIAISummaryRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		response.ValidateFailed(ctx, err.Error())
		return
	}

	provider, err := c.getAIProvider()
	if err != nil {
		slog.ErrorContext(ctx.Request.Context(), "获取 AI 服务配置失败", slog.Any("err", err))
		response.Error(ctx, errcode.AIConfigFailed)
		return
	}

	aiSummary, err := provider.GenerateAISummary(req.Content)
	if err != nil {
		slog.ErrorContext(ctx.Request.Context(), "生成 AI 摘要失败", slog.Any("err", err))
		response.Error(ctx, errcode.AIServiceFailed)
		return
	}

	response.Success(ctx, dto.AIAISummaryResponse{Summary: aiSummary})
}

// Title 生成标题
//
//	@Summary		生成标题
//	@Description	基于文章内容和提示词生成标题
//	@Tags			AI功能
//	@Accept			json
//	@Produce		json
//	@Security		BearerAuth
//	@Param			request	body		dto.AITitleRequest	true	"文章内容"
//	@Success		200		{object}	response.Response{data=dto.AITitleResponse}
//	@Failure		400		{object}	response.Response
//	@Failure		401		{object}	response.Response
//	@Failure		403		{object}	response.Response
//	@Failure		500		{object}	response.Response
//	@Failure		502		{object}	response.Response
//	@Router			/admin/ai/title [post]
func (c *AIController) Title(ctx *gin.Context) {
	var req dto.AITitleRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		response.ValidateFailed(ctx, err.Error())
		return
	}

	provider, err := c.getAIProvider()
	if err != nil {
		slog.ErrorContext(ctx.Request.Context(), "获取 AI 服务配置失败", slog.Any("err", err))
		response.Error(ctx, errcode.AIConfigFailed)
		return
	}

	titles, err := provider.GenerateTitle(req.Content)
	if err != nil {
		slog.ErrorContext(ctx.Request.Context(), "生成标题失败", slog.Any("err", err))
		response.Error(ctx, errcode.AIServiceFailed)
		return
	}

	response.Success(ctx, dto.AITitleResponse{Title: titles[0]})
}
