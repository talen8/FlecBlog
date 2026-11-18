package utils

import (
	"encoding/json"
	"fmt"
	"net"
	"net/http"
	"strings"
	"sync"
	"time"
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

var httpClient = &http.Client{Timeout: 5 * time.Second}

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
		return "未知"
	}

	if ipAddr.IsLoopback() || ipAddr.IsPrivate() {
		return "本地"
	}

	ipMu.RLock()
	target := strings.Replace(fmt.Sprintf(ipAPIURL, ip), "lang=zh-CN", "lang="+ipLanguage, 1)
	ipMu.RUnlock()
	resp, err := httpClient.Get(target)
	if err != nil {
		return "未知"
	}
	defer func() {
		_ = resp.Body.Close()
	}()

	var result ipAPIResponse
	if err := json.NewDecoder(resp.Body).Decode(&result); err != nil {
		return "未知"
	}

	if result.Status != "success" {
		return "未知"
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
		return "未知"
	}
	return strings.Join(parts, " ")
}
