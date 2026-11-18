package middleware

import (
	"bytes"
	"io"
	"log/slog"
	"runtime/debug"

	"flec_blog/pkg/errcode"
	"flec_blog/pkg/response"

	"github.com/gin-gonic/gin"
)

// maxPanicBodySize panic 日志中保留的请求体最大字节数，避免日志过大
const maxPanicBodySize = 500

// Recovery panic 恢复中间件
func Recovery() gin.HandlerFunc {
	return func(c *gin.Context) {
		defer func() {
			if err := recover(); err != nil {
				// 读取请求体
				body := ""
				if c.Request.Body != nil {
					bodyBytes, _ := io.ReadAll(c.Request.Body)
					c.Request.Body = io.NopCloser(bytes.NewBuffer(bodyBytes))
					if len(bodyBytes) > 0 {
						if len(bodyBytes) > maxPanicBodySize {
							body = string(bodyBytes[:maxPanicBodySize]) + "... (truncated)"
						} else {
							body = string(bodyBytes)
						}
					}
				}

				// 记录完整现场：panic 值、请求信息、完整堆栈
				slog.ErrorContext(c.Request.Context(), "request panic 已恢复",
					slog.Any("panic", err),
					slog.String("method", c.Request.Method),
					slog.String("path", c.Request.URL.Path),
					slog.String("ip", c.ClientIP()),
					slog.String("ua", c.Request.UserAgent()),
					slog.String("content_type", c.GetHeader("Content-Type")),
					slog.String("body", body),
					slog.String("stack", string(debug.Stack())),
				)

				// 返回统一响应格式
				response.Error(c, errcode.ServerError)
			}
		}()
		c.Next()
	}
}
