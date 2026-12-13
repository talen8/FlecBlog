import type { RouteRecordRaw } from 'vue-router'

const DashboardView = () => import('@/views/Dashboard.vue')
const VersionsView = () => import('@/views/Versions.vue')
const AnnouncementsView = () => import('@/views/Announcements.vue')
const RegistrationsView = () => import('@/views/Registrations.vue')
const FilesView = () => import('@/views/Files.vue')
const UsageView = () => import('@/views/Usage.vue')
const SettingsView = () => import('@/views/Settings.vue')
const LoginView = () => import('@/views/Login.vue')

export const adminRoutes: RouteRecordRaw[] = [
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
    path: 'files',
    name: 'files',
    component: FilesView,
    meta: { title: '文件管理', icon: 'folder' },
  },
  {
    path: 'usage',
    name: 'usage',
    component: UsageView,
    meta: { title: '使用记录', icon: 'history' },
  },
  { path: 'settings', name: 'settings', component: SettingsView, meta: { title: '系统设置', icon: 'setting' } },
]

/** 登录页 */
export const loginRoute: RouteRecordRaw = {
  path: '/login',
  name: 'login',
  component: LoginView,
  meta: { title: '登录' },
}
