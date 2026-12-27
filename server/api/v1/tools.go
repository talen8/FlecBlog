package v1

import (
	"errors"
	"io"
	"log/slog"
	"net/http"
	"strings"
	"time"

	"flec_blog/pkg/errcode"
	"flec_blog/pkg/linkparser"
	"flec_blog/pkg/response"
	"flec_blog/pkg/utils"
	"flec_blog/pkg/videoparser"

	"github.com/gin-gonic/gin"
)

// ToolsController 工具控制器
type ToolsController struct {
	httpClient *http.Client
}

// NewToolsController 创建工具控制器
func NewToolsController() *ToolsController {
	return &ToolsController{
		httpClient: utils.NewSafeHTTPClient(10 * time.Second),
	}
}

// ParseVideo 解析视频URL
//
//	@Summary		解析视频URL
//	@Description	解析短视频平台链接，提取视频信息（支持哔哩哔哩、Youtube等）
//	@Tags			工具
//	@Accept			json
//	@Produce		json
//	@Security		BearerAuth
//	@Param			body	body		object{url=string}	true	"视频URL"
//	@Success		200		{object}	response.Response{data=videoparser.VideoInfo}
//	@Failure		400		{object}	response.Response
//	@Failure		401		{object}	response.Response
//	@Failure		403		{object}	response.Response
//	@Failure		500		{object}	response.Response
//	@Router			/api/v1/admin/tools/parse-video [post]
func (c *ToolsController) ParseVideo(ctx *gin.Context) {
	var req struct {
		URL string `json:"url" binding:"required"`
	}
	if err := ctx.ShouldBindJSON(&req); err != nil {
		response.ValidateFailed(ctx, err.Error())
		return
	}

	videoInfo := videoparser.ParseVideoURL(req.URL)
	if videoInfo == nil {
		response.Error(ctx, errcode.VideoURLParseFailed)
		return
	}

	if videoInfo.Platform == "" && videoInfo.VideoID == "" && !strings.HasPrefix(req.URL, "http") {
		response.Error(ctx, errcode.VideoPlatformUnsupported)
		return
	}

	response.Success(ctx, videoInfo)
}

// FetchLinkMetadata 获取链接元数据
//
//	@Summary		获取链接元数据
//	@Description	解析URL并提取网页元数据（标题、描述、图片等）
//	@Tags			工具
//	@Accept			json
//	@Produce		json
//	@Security		BearerAuth
//	@Param			body	body		object{url=string}	true	"网页URL"
//	@Success		200		{object}	response.Response{data=linkparser.Metadata}
//	@Failure		400		{object}	response.Response
//	@Failure		401		{object}	response.Response
//	@Failure		403		{object}	response.Response
//	@Failure		502		{object}	response.Response
//	@Router			/api/v1/admin/tools/fetch-linkmeta [post]
func (c *ToolsController) FetchLinkMetadata(ctx *gin.Context) {
	var req struct {
		URL string `json:"url" binding:"required"`
	}
	if err := ctx.ShouldBindJSON(&req); err != nil {
		response.ValidateFailed(ctx, err.Error())
		return
	}

	metadata, err := linkparser.Parse(req.URL)
	if err != nil {
		slog.ErrorContext(ctx.Request.Context(), "解析网页信息失败", slog.String("url", req.URL), slog.Any("err", err))
		response.Error(ctx, errcode.LinkParseFailed)
		return
	}

	response.Success(ctx, metadata)
}

// DownloadImage 下载图片
//
//	@Summary		下载图片
//	@Description	从远程URL下载图片并返回图片数据
//	@Tags			工具
//	@Accept			json
//	@Produce		json
//	@Security		BearerAuth
//	@Param			body	body		object{url=string}	true	"图片URL"
//	@Success		200		{object}	response.Response{data=object{content_type=string,content_length=int,data=[]byte}}
//	@Failure		400		{object}	response.Response
//	@Failure		401		{object}	response.Response
//	@Failure		403		{object}	response.Response
//	@Failure		500		{object}	response.Response
//	@Failure		502		{object}	response.Response
//	@Router			/api/v1/admin/tools/download-image [post]
func (c *ToolsController) DownloadImage(ctx *gin.Context) {
	var req struct {
		URL string `json:"url" binding:"required"`
	}
	if err := ctx.ShouldBindJSON(&req); err != nil {
		response.ValidateFailed(ctx, err.Error())
		return
	}

	// 校验目标为公网地址后下载图片
	resp, err := utils.SafeGet(ctx.Request.Context(), req.URL, c.httpClient)
	if err != nil {
		slog.ErrorContext(ctx.Request.Context(), "下载图片失败", slog.String("url", req.URL), slog.Any("err", err))
		if errors.Is(err, utils.ErrUnsafeURL) {
			response.Error(ctx, errcode.InvalidURL)
		} else {
			response.Error(ctx, errcode.ImageDownloadFailed)
		}
		return
	}
	defer func() {
		_ = resp.Body.Close()
	}()

	if resp.StatusCode != http.StatusOK {
		slog.ErrorContext(ctx.Request.Context(), "图片下载返回非 200", slog.String("url", req.URL), slog.Int("status", resp.StatusCode))
		response.Error(ctx, errcode.ImageDownloadFailed)
		return
	}

	// 获取Content-Type，但不强制要求是图片类型
	contentType := resp.Header.Get("Content-Type")

	// 读取图片数据
	data, err := io.ReadAll(resp.Body)
	if err != nil {
		slog.ErrorContext(ctx.Request.Context(), "读取图片数据失败", slog.String("url", req.URL), slog.Any("err", err))
		response.Error(ctx, errcode.ImageDownloadFailed)
		return
	}

	// 返回图片信息
	response.Success(ctx, gin.H{
		"content_type":   contentType,
		"content_length": len(data),
		"data":           data,
	})
}
