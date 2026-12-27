package utils

import (
	"context"
	"encoding/json"
	"fmt"
	"net"
	"strings"
	"sync"
	"time"

	"flec_blog/pkg/i18n"
)

var (
	ipAPIURL   = "http://ip-api.com/json/%s?lang=zh-CN"
	ipLanguage = "zh-CN"
	ipMu       sync.RWMutex
)

// SetIPApiURL 设置 IP 归属地查询 API URL
func SetIPApiURL(url, language string) {
	ipMu.Lock()
	defer ipMu.Unlock()
	if url != "" {
		ipAPIURL = url
	}
	if language == "en" {
		ipLanguage = "en"
	} else if language != "" {
		ipLanguage = "zh-CN"
	}
}

var httpClient = NewSafeHTTPClient(5 * time.Second)

type ipAPIResponse struct {
	Status     string `json:"status"`
	Country    string `json:"country"`
	RegionName string `json:"regionName"`
	City       string `json:"city"`
	Message    string `json:"message"`
}

// GetIPLocation 获取 IP 地址的地理位置
func GetIPLocation(ip string) string {
	ipAddr := net.ParseIP(ip)
	if ipAddr == nil {
		return i18n.Text("common.unknown")
	}

	if ipAddr.IsLoopback() || ipAddr.IsPrivate() {
		return i18n.Text("common.local")
	}

	ipMu.RLock()
	target := strings.Replace(fmt.Sprintf(ipAPIURL, ipAddr.String()), "lang=zh-CN", "lang="+ipLanguage, 1)
	ipMu.RUnlock()
	resp, err := SafeGet(context.Background(), target, httpClient)
	if err != nil {
		return i18n.Text("common.unknown")
	}
	defer func() {
		_ = resp.Body.Close()
	}()

	var result ipAPIResponse
	if err := json.NewDecoder(resp.Body).Decode(&result); err != nil {
		return i18n.Text("common.unknown")
	}

	if result.Status != "success" {
		return i18n.Text("common.unknown")
	}

	var parts []string
	if result.Country != "" {
		parts = append(parts, result.Country)
	}
	if result.RegionName != "" && result.RegionName != result.Country {
		parts = append(parts, result.RegionName)
	}
	if result.City != "" && result.City != result.RegionName {
		parts = append(parts, result.City)
	}

	if len(parts) == 0 {
		return i18n.Text("common.unknown")
	}
	return strings.Join(parts, " ")
}
