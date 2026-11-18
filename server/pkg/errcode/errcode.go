package errcode

import "fmt"

// Error 错误码结构
type Error struct {
	Code       int    `json:"code"`
	Msg        string `json:"msg"`
	Key        string `json:"-"`
	HTTPStatus int    `json:"-"`
}

// NewError 创建错误码
func NewError(code int, msg string) *Error {
	return &Error{Code: code, Msg: msg}
}

// Error 实现 error 接口
func (e *Error) Error() string {
	return fmt.Sprintf("错误码: %d, 错误信息: %s", e.Code, e.Msg)
}

// GetCode 获取错误码
func (e *Error) GetCode() int {
	return e.Code
}

// GetMsg 获取错误信息
func (e *Error) GetMsg() string {
	return e.Msg
}

// GetKey 获取文案标识
func (e *Error) GetKey() string {
	return e.Key
}

// GetHTTPStatus 获取 HTTP 状态码，未设置时为 0
func (e *Error) GetHTTPStatus() int {
	return e.HTTPStatus
}

// WithKey 附加文案标识，不改变中文原文
func (e *Error) WithKey(key string) *Error {
	newError := *e
	newError.Key = key
	return &newError
}

// WithHTTPStatus 声明对应的 HTTP 状态码
func (e *Error) WithHTTPStatus(status int) *Error {
	newError := *e
	newError.HTTPStatus = status
	return &newError
}

// WithMsg 替换错误信息，用于动态生成的提示
func (e *Error) WithMsg(msg string) *Error {
	newError := *e
	newError.Msg = msg
	return &newError
}
