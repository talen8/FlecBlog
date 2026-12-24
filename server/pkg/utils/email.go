package utils

import (
	"regexp"
	"strings"
)

// VirtualEmailSuffix 虚拟邮箱后缀（用于不提供邮箱的第三方登录）
const VirtualEmailSuffix = "@virtual.local"

var emailPattern = regexp.MustCompile(`^[^\s@]+@[^\s@]+\.[^\s@]+$`)

// IsVirtualEmail 判断是否为虚拟邮箱
func IsVirtualEmail(email string) bool {
	return strings.HasSuffix(strings.ToLower(email), VirtualEmailSuffix)
}

// IsValidEmail 校验邮箱格式
func IsValidEmail(email string) bool {
	email = strings.ToLower(strings.TrimSpace(email))
	if !emailPattern.MatchString(email) {
		return false
	}

	domain := email[strings.IndexByte(email, '@')+1:]

	switch domain {
	case "foo.com", "bar.com", "yourdomain.com", "xxx.com":
		return false
	}

	labels := strings.Split(domain, ".")
	for _, part := range []string{labels[0], labels[len(labels)-1]} {
		switch part {
		case "example", "test", "invalid", "localhost":
			return false
		}
	}

	return true
}
