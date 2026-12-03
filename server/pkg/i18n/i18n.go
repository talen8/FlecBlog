package i18n

import "sync"

// languageMeta 站点语言元数据
type languageMeta struct {
	code   string
	rssTag string
	texts  map[string]string
}

// languages 站点语言元数据的唯一来源
var languages = []languageMeta{
	{code: "zh", rssTag: "zh-CN", texts: zhTexts},
	{code: "zh-TW", rssTag: "zh-Hant-TW", texts: zhTWTexts},
	{code: "ja", rssTag: "ja-JP", texts: jaTexts},
	{code: "en", rssTag: "en-US", texts: enTexts},
}

var (
	langMu      sync.RWMutex
	currentLang = languages[0].code
)

// findLanguage 按代码查找语言元数据
func findLanguage(code string) (languageMeta, bool) {
	for _, meta := range languages {
		if meta.code == code {
			return meta, true
		}
	}
	return languageMeta{}, false
}

// DefaultLanguage 返回默认语言代码
func DefaultLanguage() string {
	return languages[0].code
}

// SetLanguage 设置站点语言，非法值回退默认语言
func SetLanguage(code string) {
	if _, ok := findLanguage(code); !ok {
		code = DefaultLanguage()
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

// Languages 返回所有受支持的站点语言代码
func Languages() []string {
	codes := make([]string, len(languages))
	for i, meta := range languages {
		codes[i] = meta.code
	}
	return codes
}

// RSSLanguage 将站点语言转换为 RSS <language> 标签
func RSSLanguage(code string) string {
	meta, ok := findLanguage(code)
	if !ok {
		meta = languages[0]
	}
	return meta.rssTag
}

// Text 按当前语言返回词条
func Text(key string) string {
	meta, ok := findLanguage(Language())
	if !ok {
		meta = languages[0]
	}
	if text, ok := meta.texts[key]; ok {
		return text
	}
	return languages[0].texts[key]
}
