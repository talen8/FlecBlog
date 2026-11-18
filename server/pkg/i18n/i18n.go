package i18n

import "sync"

// 站点语言取值
const (
	LanguageZH = "zh"
	LanguageEN = "en"
)

var (
	langMu      sync.RWMutex
	currentLang = LanguageZH
)

// SetLanguage 设置站点语言
func SetLanguage(code string) {
	if code != LanguageEN {
		code = LanguageZH
	}
	langMu.Lock()
	currentLang = code
	langMu.Unlock()
}

// Language 返回当前站点语言
func Language() string {
	langMu.RLock()
	defer langMu.RUnlock()
	return currentLang
}

// Text 按当前语言返回词条
func Text(key string) string {
	if Language() == LanguageEN {
		return texts[key][1]
	}
	return texts[key][0]
}
