package utils

import (
	"sync/atomic"
	"time"
)

// DefaultSiteTimezone 站点时区默认值
const DefaultSiteTimezone = "Asia/Shanghai"

// siteLocation 当前站点时区，支持运行期热更新
var siteLocation atomic.Pointer[time.Location]

// SetSiteLocation 设置站点时区，可在运行期调用
func SetSiteLocation(name string) error {
	loc, err := time.LoadLocation(name)
	if err != nil {
		return err
	}
	siteLocation.Store(loc)
	return nil
}

// SiteLocation 返回当前站点时区
func SiteLocation() *time.Location {
	if loc := siteLocation.Load(); loc != nil {
		return loc
	}
	loc, err := time.LoadLocation(DefaultSiteTimezone)
	if err != nil {
		return time.Local
	}
	return loc
}

// SiteNow 返回站点时区下的当前时间
func SiteNow() time.Time {
	return time.Now().In(SiteLocation())
}

// StartOfDay 返回站点时区下当天零点
func StartOfDay(t time.Time) time.Time {
	loc := SiteLocation()
	year, month, day := t.In(loc).Date()
	return time.Date(year, month, day, 0, 0, 0, 0, loc)
}

// StartOfMonth 返回站点时区下当月一号零点
func StartOfMonth(t time.Time) time.Time {
	loc := SiteLocation()
	year, month, _ := t.In(loc).Date()
	return time.Date(year, month, 1, 0, 0, 0, 0, loc)
}

// ParseSiteDate 按站点时区解析 YYYY-MM-DD
func ParseSiteDate(value string) (time.Time, error) {
	return time.ParseInLocation("2006-01-02", value, SiteLocation())
}
