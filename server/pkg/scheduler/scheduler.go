package scheduler

import (
	"log/slog"
	"sync"
	"time"

	"github.com/robfig/cron/v3"

	"flec_blog/pkg/logsetup"
	"flec_blog/pkg/utils"
)

// Job 定时任务接口
type Job interface {
	Name() string     // 任务名称
	Execute() error   // 执行任务
	Schedule() string // cron表达式
}

// SimpleJob 简单任务实现
type SimpleJob struct {
	name     string
	schedule string
	execute  func() error
}

// NewJob 创建一个简单任务
func NewJob(name, schedule string, execute func() error) Job {
	return &SimpleJob{
		name:     name,
		schedule: schedule,
		execute:  execute,
	}
}

func (j *SimpleJob) Name() string     { return j.name }
func (j *SimpleJob) Execute() error   { return j.execute() }
func (j *SimpleJob) Schedule() string { return j.schedule }

// Scheduler 调度器
type Scheduler struct {
	mu      sync.Mutex
	cron    *cron.Cron
	jobs    map[string]Job
	running bool
}

// NewScheduler 创建调度器实例
func NewScheduler() *Scheduler {
	return &Scheduler{
		cron: newCron(),
		jobs: make(map[string]Job),
	}
}

// newCron 按当前站点时区创建 cron 实例
func newCron() *cron.Cron {
	return cron.New(cron.WithSeconds(), cron.WithLocation(utils.SiteLocation()))
}

// addJob 将任务注册到指定 cron 实例
func addJob(c *cron.Cron, job Job) error {
	name := job.Name()

	// 包装任务执行函数，添加日志和错误处理
	wrappedFunc := func() {
		defer logsetup.Recover("定时任务", slog.String("job", name))
		startTime := time.Now()
		slog.Info("调度任务开始执行", slog.String("job", name))

		if err := job.Execute(); err != nil {
			slog.Error("调度任务执行失败", slog.String("job", name), slog.Any("err", err))
		} else {
			duration := time.Since(startTime)
			slog.Info("调度任务执行成功", slog.String("job", name), slog.Duration("cost", duration))
		}
	}

	_, err := c.AddFunc(job.Schedule(), wrappedFunc)
	return err
}

// AddJob 添加定时任务
func (s *Scheduler) AddJob(job Job) error {
	s.mu.Lock()
	defer s.mu.Unlock()

	if err := addJob(s.cron, job); err != nil {
		return err
	}
	s.jobs[job.Name()] = job
	return nil
}

// Start 启动调度器
func (s *Scheduler) Start() {
	s.mu.Lock()
	defer s.mu.Unlock()

	s.cron.Start()
	s.running = true
}

// Stop 停止调度器
func (s *Scheduler) Stop() {
	s.mu.Lock()
	defer s.mu.Unlock()

	if !s.running {
		return
	}
	s.running = false
	slog.Info("调度器已停止")
	ctx := s.cron.Stop()
	<-ctx.Done()
}

// ReloadTimezone 按最新站点时区重建调度器，保留已注册任务与运行状态
func (s *Scheduler) ReloadTimezone() {
	s.mu.Lock()
	defer s.mu.Unlock()

	wasRunning := s.running
	if wasRunning {
		ctx := s.cron.Stop()
		<-ctx.Done()
	}

	next := newCron()
	for _, job := range s.jobs {
		if err := addJob(next, job); err != nil {
			slog.Error("重载调度器失败", slog.Any("err", err))
			if wasRunning {
				s.cron.Start()
			}
			return
		}
	}

	s.cron = next
	if wasRunning {
		s.cron.Start()
	}
	slog.Info("调度器时区已重载", slog.String("timezone", utils.SiteLocation().String()))
}

// GetJobs 获取所有已注册的任务
func (s *Scheduler) GetJobs() map[string]Job {
	s.mu.Lock()
	defer s.mu.Unlock()

	jobs := make(map[string]Job, len(s.jobs))
	for name, job := range s.jobs {
		jobs[name] = job
	}
	return jobs
}
