package response

import (
	"errors"
	"log/slog"
	"net/http"

	"flec_blog/pkg/errcode"

	"github.com/gin-gonic/gin"
)

// Response 统一响应格式
type Response struct {
	Code       int         `json:"code"`
	Message    string      `json:"message"`
	MessageKey string      `json:"message_key,omitempty"`
	RequestID  string      `json:"request_id,omitempty"`
	Data       interface{} `json:"data,omitempty"`
}

// PageResult 分页结果
type PageResult struct {
	List     interface{} `json:"list"`
	Total    int64       `json:"total"`
	Page     int         `json:"page"`
	PageSize int         `json:"page_size"`
}

// Success 成功响应
func Success(c *gin.Context, data interface{}) {
	c.JSON(http.StatusOK, Response{
		Code:    0,
		Message: "ok",
		Data:    data,
	})
}

// PageSuccess 分页成功响应
func PageSuccess(c *gin.Context, list interface{}, total int64, page, pageSize int) {
	Success(c, PageResult{
		List:     list,
		Total:    total,
		Page:     page,
		PageSize: pageSize,
	})
}

// Created 创建成功响应
func Created(c *gin.Context, data interface{}) {
	c.JSON(http.StatusCreated, Response{
		Code:    0,
		Message: "ok",
		Data:    data,
	})
}

// Error 错误响应
func Error(c *gin.Context, err error) {
	var e *errcode.Error
	if !errors.As(err, &e) || e == nil {
		slog.ErrorContext(c.Request.Context(), "请求处理失败",
			slog.String("method", c.Request.Method),
			slog.String("path", c.FullPath()), slog.Any("err", err))
		e = errcode.ServerError
	}
	httpStatus := e.GetHTTPStatus()
	if httpStatus == 0 {
		httpStatus = http.StatusInternalServerError
	}
	c.JSON(httpStatus, Response{
		Code:       e.GetCode(),
		Message:    e.GetMsg(),
		MessageKey: e.GetKey(),
		RequestID:  requestIDOf(c),
	})
}

// requestIDOf 取出本次请求的 ID，用于错误响应与日志对账
func requestIDOf(c *gin.Context) string {
	if id, ok := c.Get("request_id"); ok {
		if id, ok := id.(string); ok {
			return id
		}
	}
	return ""
}

// ValidateFailed 参数验证失败
func ValidateFailed(c *gin.Context, message string) {
	Error(c, errcode.NewError(errcode.InvalidParams.GetCode(), message).WithHTTPStatus(http.StatusBadRequest))
}
