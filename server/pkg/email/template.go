package email

import (
	"bytes"
	"fmt"
	"html/template"
	"log/slog"
	"os"
	"path/filepath"
	"sync"

	"flec_blog/pkg/i18n"
)

// TemplateManager 邮件模板管理器
type TemplateManager struct {
	mu           sync.RWMutex
	templates    map[string]*template.Template
	templatePath string
}

// NewTemplateManager 创建模板管理器
func NewTemplateManager(templatePath string) *TemplateManager {
	if templatePath == "" {
		templatePath = "templates/email"
	}

	return &TemplateManager{
		templates:    make(map[string]*template.Template),
		templatePath: templatePath,
	}
}

// LoadTemplate 加载单个模板
func (tm *TemplateManager) LoadTemplate(name string) error {
	tm.mu.Lock()
	defer tm.mu.Unlock()

	for _, lang := range i18n.Languages() {
		if err := tm.loadTemplate(lang, name); err != nil {
			if lang == i18n.DefaultLanguage() {
				return err
			}
			slog.Info("邮件模板无该语言版本，回落 zh",
				slog.String("language", lang),
				slog.String("template", name),
			)
		}
	}

	return nil
}

// loadTemplate 按语言加载模板
// 优先级：data/templates/email/{name}.tmpl（站长自定义，不分语言）> templates/email/{lang}/{name}.tmpl
func (tm *TemplateManager) loadTemplate(lang, name string) error {
	paths := []string{
		filepath.Join("data/templates/email", name+".tmpl"),
		filepath.Join(tm.templatePath, lang, name+".tmpl"),
	}

	for _, path := range paths {
		if _, err := os.Stat(path); err != nil {
			continue
		}
		tmpl, err := template.ParseFiles(path)
		if err != nil {
			slog.Warn("解析邮件模板失败",
				slog.String("path", path),
				slog.Any("err", err),
			)
			continue
		}
		tm.templates[lang+"/"+name] = tmpl
		return nil
	}

	return fmt.Errorf("模板文件不存在: %s/%s", lang, name)
}

// LoadTemplates 批量加载模板
func (tm *TemplateManager) LoadTemplates(names []string) {
	for _, name := range names {
		if err := tm.LoadTemplate(name); err != nil {
			slog.Warn("加载邮件模板失败", slog.String("template", name), slog.Any("err", err))
		}
	}
}

// Render 渲染当前语言的模板
func (tm *TemplateManager) Render(name string, data interface{}) (string, error) {
	tm.mu.RLock()
	tmpl := tm.templates[i18n.Language()+"/"+name]
	if tmpl == nil {
		tmpl = tm.templates[i18n.DefaultLanguage()+"/"+name]
	}
	tm.mu.RUnlock()

	if tmpl == nil {
		return "", fmt.Errorf("模板不存在: %s", name)
	}

	var buf bytes.Buffer
	if err := tmpl.Execute(&buf, data); err != nil {
		return "", fmt.Errorf("渲染模板失败 %s: %w", name, err)
	}

	return buf.String(), nil
}

// 全局模板管理器实例
var globalTemplateManager = sync.OnceValue(func() *TemplateManager {
	tm := NewTemplateManager("")
	tm.LoadTemplates([]string{
		"password_reset",
		"comment_reply",
		"comment_new",
		"feedback_new",
		"friend_apply",
		"default",
	})
	return tm
})

// GetGlobalTemplateManager 获取全局模板管理器
func GetGlobalTemplateManager() *TemplateManager {
	return globalTemplateManager()
}
