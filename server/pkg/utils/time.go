package utils

import (
	"fmt"
	"time"
)

// JSONTime 自定义时间类型
type JSONTime struct {
	time.Time
}

// MarshalJSON 序列化为 RFC3339 UTC 时间
func (t *JSONTime) MarshalJSON() ([]byte, error) {
	if t.IsZero() {
		return []byte("null"), nil
	}
	formatted := fmt.Sprintf(`"%s"`, t.Time.UTC().Format(time.RFC3339))
	return []byte(formatted), nil
}

// UnmarshalJSON 反序列化 RFC3339 时间
func (t *JSONTime) UnmarshalJSON(data []byte) error {
	// 处理 null 值
	if len(data) == 4 && string(data) == "null" {
		t.Time = time.Time{}
		return nil
	}

	// 去掉引号
	str := string(data)
	if len(str) >= 2 && str[0] == '"' && str[len(str)-1] == '"' {
		str = str[1 : len(str)-1]
	}

	// 处理空字符串
	if str == "" {
		t.Time = time.Time{}
		return nil
	}

	parsed, err := time.Parse(time.RFC3339Nano, str)
	if err != nil {
		return err
	}
	t.Time = parsed
	return nil
}

// Now 返回当前时间
func Now() JSONTime {
	return JSONTime{Time: time.Now().Truncate(time.Second)}
}

// NewJSONTime 创建 JSONTime
func NewJSONTime(t time.Time) JSONTime {
	return JSONTime{Time: t}
}

// ToJSONTime 转换为 JSONTime
func ToJSONTime(t *time.Time) *JSONTime {
	if t == nil {
		return nil
	}
	return &JSONTime{Time: *t}
}

// FromJSONTime 转换为 time.Time
func FromJSONTime(t *JSONTime) *time.Time {
	if t == nil || t.IsZero() {
		return nil
	}
	return &t.Time
}
