import { createRouter, createWebHistory } from 'vue-router'
import AdminLayout from '@/layouts/AdminLayout.vue'
import { adminRoutes } from '@/routes'

// 路由元信息字段
declare module 'vue-router' {
  interface RouteMeta {
    title?: string
    icon?: string
  }
}

// History 模式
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

/** 设置页面标题 */
router.afterEach((to) => {
  const title = typeof to.meta.title === 'string' ? to.meta.title : ''
  document.title = title ? `${title} - FlecPanel` : 'FlecPanel 管理后台'
})

export default router