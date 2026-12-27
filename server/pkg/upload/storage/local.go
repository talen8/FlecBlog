package storage

import (
	"fmt"
	"io"
	"os"
	"path/filepath"
	"strings"
)

// ============================================
// 存储接口定义
// ============================================

// Storage 存储接口
type Storage interface {
	Save(reader io.Reader, path string) error
	Delete(path string) error
	Exists(path string) bool
	GetURL(path string, host string) string
	HealthCheck() error
}

// ============================================
// 本地存储实现
// ============================================

// LocalStorage 本地存储
type LocalStorage struct {
	basePath string // 基础存储路径
}

// NewLocalStorage 创建本地存储
func NewLocalStorage(basePath string) Storage {
	// 确保使用绝对路径
	absPath, err := filepath.Abs(basePath)
	if err != nil {
		absPath = basePath
	}

	return &LocalStorage{
		basePath: absPath,
	}
}

// resolvePath 将相对路径解析到存储根目录内
func (s *LocalStorage) resolvePath(path string) (string, error) {
	fullPath := filepath.Join(s.basePath, filepath.Clean(filepath.FromSlash(path)))
	rel, err := filepath.Rel(s.basePath, fullPath)
	if err != nil || rel == ".." || strings.HasPrefix(rel, ".."+string(filepath.Separator)) {
		return "", fmt.Errorf("非法的文件路径")
	}
	return fullPath, nil
}

// Save 保存文件
func (s *LocalStorage) Save(reader io.Reader, path string) error {
	fullPath, err := s.resolvePath(path)
	if err != nil {
		return err
	}

	dir := filepath.Dir(fullPath)
	if err := os.MkdirAll(dir, 0750); err != nil {
		return fmt.Errorf("创建目录失败: %v", err)
	}

	// #nosec G304 - 文件路径已在 resolvePath 中校验边界
	file, err := os.Create(fullPath)
	if err != nil {
		return fmt.Errorf("创建文件失败: %v", err)
	}
	defer func() {
		_ = file.Close()
	}()

	_, err = io.Copy(file, reader)
	if err != nil {
		_ = os.Remove(fullPath)
		return fmt.Errorf("写入文件失败: %v", err)
	}

	return nil
}

// Delete 删除文件
func (s *LocalStorage) Delete(path string) error {
	fullPath, err := s.resolvePath(path)
	if err != nil {
		return err
	}

	if _, err := os.Stat(fullPath); err != nil {
		if os.IsNotExist(err) {
			return nil
		}
		return fmt.Errorf("检查文件失败: %v", err)
	}

	if err := os.Remove(fullPath); err != nil {
		return fmt.Errorf("删除文件失败: %v", err)
	}

	s.removeEmptyDirs(filepath.Dir(fullPath))
	return nil
}

// Exists 检查文件是否存在
func (s *LocalStorage) Exists(path string) bool {
	fullPath, err := s.resolvePath(path)
	if err != nil {
		return false
	}
	_, err = os.Stat(fullPath)
	return err == nil
}

// GetURL 获取文件 URL
func (s *LocalStorage) GetURL(path string, host string) string {
	urlPath := strings.ReplaceAll(path, "\\", "/")

	if host == "" {
		// 没有 host 时返回相对路径
		return "/uploads/" + urlPath
	}

	// 组装完整 URL
	serverHost := strings.TrimSuffix(host, "/")
	return serverHost + "/uploads/" + urlPath
}

// HealthCheck 检查存储可用性
func (s *LocalStorage) HealthCheck() error {
	info, err := os.Stat(s.basePath)
	if err != nil {
		return fmt.Errorf("存储目录不存在: %w", err)
	}
	if !info.IsDir() {
		return fmt.Errorf("存储路径不是目录")
	}
	return nil
}

// removeEmptyDirs 递归删除空目录
func (s *LocalStorage) removeEmptyDirs(dir string) {
	rel, err := filepath.Rel(s.basePath, dir)
	if err != nil || rel == "." || rel == ".." || strings.HasPrefix(rel, ".."+string(filepath.Separator)) {
		return
	}

	entries, err := os.ReadDir(dir)
	if err != nil || len(entries) > 0 {
		return
	}

	if err := os.Remove(dir); err == nil {
		s.removeEmptyDirs(filepath.Dir(dir))
	}
}

// Helper 存储辅助工具
type Helper struct {
	storage Storage
}

// NewHelper 创建辅助工具
func NewHelper(storage Storage) *Helper {
	return &Helper{storage: storage}
}

// CreateUploadDir 创建上传目录
func (h *Helper) CreateUploadDir(basePath string) error {
	if err := os.MkdirAll(basePath, 0750); err != nil {
		return fmt.Errorf("创建上传目录失败: %v", err)
	}
	return nil
}
