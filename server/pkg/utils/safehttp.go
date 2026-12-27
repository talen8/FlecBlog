package utils

import (
	"context"
	"errors"
	"fmt"
	"net"
	"net/http"
	"net/url"
	"regexp"
	"strings"
	"time"
)

var ErrUnsafeURL = errors.New("不安全的网络请求目标")

// safeURLPattern 限制请求目标为常规 http/https 域名
var safeURLPattern = regexp.MustCompile(`^https?://[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+(?::[0-9]{1,5})?(?:[/?#]|$)`)

// ValidateURL 校验 URL 语法、协议与内部主机名
func ValidateURL(rawURL string) (*url.URL, error) {
	if !safeURLPattern.MatchString(rawURL) {
		return nil, fmt.Errorf("%w: 仅支持常规 http/https 地址", ErrUnsafeURL)
	}
	u, err := url.Parse(rawURL)
	if err != nil {
		return nil, fmt.Errorf("%w: %v", ErrUnsafeURL, err)
	}
	if u.Scheme != "http" && u.Scheme != "https" {
		return nil, fmt.Errorf("%w: 仅支持 http/https 协议", ErrUnsafeURL)
	}
	host := strings.ToLower(strings.TrimSuffix(u.Hostname(), "."))
	if host == "" || host == "metadata" || host == "metadata.google.internal" {
		return nil, fmt.Errorf("%w: 禁止访问内部主机名", ErrUnsafeURL)
	}
	return u, nil
}

// NewSafeHTTPClient 创建在拨号层拦截内网地址的安全 HTTP 客户端
func NewSafeHTTPClient(timeout time.Duration) *http.Client {
	transport := http.DefaultTransport.(*http.Transport).Clone()
	// 禁用环境代理，避免代理绕过拨号层的内网地址校验
	transport.Proxy = nil
	dialer := &net.Dialer{Timeout: timeout, KeepAlive: 30 * time.Second}
	transport.DialContext = func(ctx context.Context, network, addr string) (net.Conn, error) {
		host, port, err := net.SplitHostPort(addr)
		if err != nil {
			return nil, err
		}
		// 使用已校验的 IP 直连，防止 DNS rebinding
		ips, err := net.DefaultResolver.LookupIPAddr(ctx, host)
		if err != nil || len(ips) == 0 {
			return nil, fmt.Errorf("%w: 无法解析主机名", ErrUnsafeURL)
		}
		for _, ip := range ips {
			if ip.IP.IsLoopback() || ip.IP.IsPrivate() || ip.IP.IsLinkLocalUnicast() ||
				ip.IP.IsLinkLocalMulticast() || ip.IP.IsInterfaceLocalMulticast() ||
				ip.IP.IsUnspecified() || ip.IP.IsMulticast() {
				return nil, fmt.Errorf("%w: 禁止访问内网地址", ErrUnsafeURL)
			}
		}
		return dialer.DialContext(ctx, network, net.JoinHostPort(ips[0].IP.String(), port))
	}
	client := &http.Client{Timeout: timeout, Transport: transport}
	client.CheckRedirect = func(req *http.Request, via []*http.Request) error {
		if len(via) >= 5 {
			return errors.New("重定向次数过多")
		}
		_, err := ValidateURL(req.URL.String())
		return err
	}
	return client
}

// SafeGet 校验 URL 后发起 GET 请求
func SafeGet(ctx context.Context, rawURL string, client *http.Client) (*http.Response, error) {
	u, err := ValidateURL(rawURL)
	if err != nil {
		return nil, err
	}
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, u.String(), nil)
	if err != nil {
		return nil, err
	}
	return client.Do(req)
}
