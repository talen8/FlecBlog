import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import AdminLayout from '@/layouts/AdminLayout.vue'

// 路由元信息字段
declare module 'vue-router' {
  interface RouteMeta {
    title?: string
    icon?: string
  }
}

// 路由懒加载
const DashboardView = () => import('@/views/Dashboard.vue')
const VersionsView = () => import('@/views/Versions.vue')
const AnnouncementsView = () => import('@/views/Announcements.vue')
const RegistrationsView = () => import('@/views/Registrations.vue')
const UsageView = () => import('@/views/Usage.vue')
const SettingsView = () => import('@/views/Settings.vue')

// 路由定义
const adminRoutes: RouteRecordRaw[] = [
  { path: '', name: 'dashboard', component: DashboardView, meta: { title: '仪表盘', icon: 'dashboard' } },
  { path: 'versions', name: 'versions', component: VersionsView, meta: { title: '版本管理', icon: 'server' } },
  {
    path: 'announcements',
    name: 'announcements',
    component: AnnouncementsView,
    meta: { title: '公告管理', icon: 'notification' },
  },
  {
    path: 'registrations',
    name: 'registrations',
    component: RegistrationsView,
    meta: { title: '部署管理', icon: 'user' },
  },
  {
    path: 'usage',
    name: 'usage',
    component: UsageView,
    meta: { title: '使用记录', icon: 'history' },
  },
  { path: 'settings', name: 'settings', component: SettingsView, meta: { title: '系统设置', icon: 'setting' } },
]

// History 模式：页面在根路径，接口固定在 /admin/*，兜底路由由 Worker 提供
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      component: AdminLayout,
      children: adminRoutes,
    },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

/** 按路由 meta.title 设置浏览器标签标题 */
router.afterEach((to) => {
  const title = typeof to.meta.title === 'string' ? to.meta.title : ''
  document.title = title ? `${title} - FlecPanel` : 'FlecPanel 管理后台'
})

export default router
