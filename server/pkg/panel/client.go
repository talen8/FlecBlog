package panel

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"mime/multipart"
	"net/http"
	"os"
	"strings"
	"sync"
	"sync/atomic"
	"time"
)

const defaultBaseURL = "https://panel.flec.top"

// apiKey 官版标记共享密钥
var apiKey string

// currentClientKey 用于跨实例共享 client_key
var (
	currentClientKey string
	clientKeyMu      sync.RWMutex
)

// 站点地址由包级状态提供，避免各 Client 实例并发写 ExtraHeaders
var currentSiteURL atomic.Pointer[string]

// SetSiteURL 更新上报的站点地址
func SetSiteURL(siteURL string) {
	for i := 0; i < len(siteURL); i++ {
		b := siteURL[i]
		if (b < 0x20 && b != '\t') || b == 0x7f {
			siteURL = ""
			break
		}
	}
	currentSiteURL.Store(&siteURL)
}

// Client Panel API 客户端
type Client struct {
	BaseURL      string
	HTTPClient   *http.Client
	ExtraHeaders map[string]string
}

// New 创建 Panel 客户端
func New() *Client {
	baseURL := os.Getenv("PANEL_URL")
	if baseURL == "" {
		baseURL = defaultBaseURL
	}
	return &Client{
		BaseURL:    baseURL,
		HTTPClient: &http.Client{Timeout: 10 * time.Second},
	}
}

// SetClientKey 设置已有的 client_key
func (c *Client) SetClientKey(key string) {
	clientKeyMu.Lock()
	currentClientKey = key
	clientKeyMu.Unlock()
}

// CurrentClientKey 获取全局最新的 client_key
func CurrentClientKey() string {
	clientKeyMu.RLock()
	defer clientKeyMu.RUnlock()
	return currentClientKey
}

// IsOfficialBuild 判断是否为官方构建版本
func IsOfficialBuild() bool {
	return apiKey != ""
}

// Enabled 判断是否启用 Panel 注册
func Enabled() bool {
	value := strings.ToLower(strings.TrimSpace(os.Getenv("PANEL_ENABLED")))
	return value != "false" && value != "0"
}

// Register 注册或心跳
func (c *Client) Register(ctx context.Context, version string) error {
	body := map[string]any{"version": version, "client_key": CurrentClientKey(), "api_key": apiKey, "api_url": os.Getenv("API_URL")}

	jsonData, _ := json.Marshal(body)
	req, err := http.NewRequestWithContext(ctx, http.MethodPost,
		c.BaseURL+"/api/register", bytes.NewBuffer(jsonData))
	if err != nil {
		return err
	}
	req.Header.Set("Content-Type", "application/json")
	c.setCommonHeaders(req)

	var result struct {
		ClientKey string `json:"client_key"`
		Status    string `json:"status"`
	}
	if err := c.do(req, &result); err != nil {
		return err
	}
	if result.ClientKey != "" {
		c.SetClientKey(result.ClientKey)
		return nil
	}
	if result.Status == "ok" {
		return nil // 心跳返回 {status:"ok"}，无 client_key，正常
	}
	return fmt.Errorf("注册响应缺少 client_key 或 status")
}

// Version 版本信息
type Version struct {
	ID      int    `json:"id"`
	Version string `json:"version"`
	Date    string `json:"date"`
	Changes string `json:"changes"`
}

// Announcement 官方公告
type Announcement struct {
	ID      int    `json:"id"`
	Title   string `json:"title"`
	Content string `json:"content"`
	Link    string `json:"link"`
}

// Ping 校验与 Panel 端的连通性及官版身份
func (c *Client) Ping(ctx context.Context) error {
	return c.get(ctx, "/api/ping", &struct{}{})
}

// FetchVersions 获取已启用的版本列表
func (c *Client) FetchVersions(ctx context.Context) ([]Version, error) {
	var versions []Version
	if err := c.get(ctx, "/api/versions", &versions); err != nil {
		return nil, err
	}
	return versions, nil
}

// FetchLatestVersion 获取最新版本
func (c *Client) FetchLatestVersion(ctx context.Context) (*Version, error) {
	versions, err := c.FetchVersions(ctx)
	if err != nil {
		return nil, err
	}
	if len(versions) == 0 {
		return nil, fmt.Errorf("没有可用的版本信息")
	}
	return &versions[0], nil
}

// FetchAnnouncements 获取最近公告
func (c *Client) FetchAnnouncements(ctx context.Context) ([]Announcement, error) {
	var announcements []Announcement
	if err := c.get(ctx, "/api/announcements", &announcements); err != nil {
		return nil, err
	}
	return announcements, nil
}

func (c *Client) setCommonHeaders(req *http.Request) {
	for k, v := range c.ExtraHeaders {
		req.Header.Set(k, v)
	}
	if siteURL := currentSiteURL.Load(); siteURL != nil && *siteURL != "" {
		req.Header.Set("X-Site-Url", *siteURL)
	}
	// 未显式设置时回退到全局 client_key
	if key := CurrentClientKey(); key != "" {
		req.Header.Set("X-Client-Key", key)
	}
	req.Header.Set("User-Agent", "FlecBlog-PanelClient")
}

func (c *Client) get(ctx context.Context, path string, out any) error {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, c.BaseURL+path, nil)
	if err != nil {
		return err
	}
	c.setCommonHeaders(req)
	return c.do(req, out)
}

func (c *Client) Post(ctx context.Context, path string, body io.Reader, out any) error {
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, c.BaseURL+path, body)
	if err != nil {
		return err
	}
	req.Header.Set("Content-Type", "application/json")
	c.setCommonHeaders(req)
	return c.do(req, out)
}

// Delete 发送 DELETE 请求
func (c *Client) Delete(ctx context.Context, path string) error {
	req, err := http.NewRequestWithContext(ctx, http.MethodDelete, c.BaseURL+path, nil)
	if err != nil {
		return err
	}
	c.setCommonHeaders(req)
	return c.do(req, &struct{}{})
}

// PostMultipart 发送 multipart/form-data 请求
func (c *Client) PostMultipart(ctx context.Context, path string,
	fileField string, fileName string, fileReader io.Reader, out any) error {
	var buf bytes.Buffer
	writer := multipart.NewWriter(&buf)
	part, err := writer.CreateFormFile(fileField, fileName)
	if err != nil {
		return err
	}
	if _, err := io.Copy(part, fileReader); err != nil {
		_ = writer.Close()
		return err
	}
	if err := writer.Close(); err != nil {
		return err
	}

	req, err := http.NewRequestWithContext(ctx, http.MethodPost, c.BaseURL+path, &buf)
	if err != nil {
		return err
	}
	req.Header.Set("Content-Type", writer.FormDataContentType())
	c.setCommonHeaders(req)
	return c.do(req, out)
}

func (c *Client) do(req *http.Request, out any) error {
	resp, err := c.HTTPClient.Do(req)
	if err != nil {
		return err
	}
	defer func() { _ = resp.Body.Close() }()

	if resp.StatusCode < http.StatusOK || resp.StatusCode >= http.StatusMultipleChoices {
		return fmt.Errorf("request failed: status=%d", resp.StatusCode)
	}

	return json.NewDecoder(resp.Body).Decode(out)
}
