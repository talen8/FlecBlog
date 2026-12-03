import { createRouter, createWebHistory } from 'vue-router';
import type { RouteRecordRaw } from 'vue-router';
import { checkAuth, ensureUserInfo, isSuperAdmin } from '@/utils/auth';
import { syncSiteTimezone } from '@/utils/timezone';
import { getSystemDynamic } from '@/api/system';

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
  },
  {
    path: '/',
    component: () => import('@/layouts/AdminLayout.vue'),
    children: [
      {
        path: '',
        name: 'Dashboard',
        component: () => import('@/views/Dashboard.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: 'articles',
        name: 'Articles',
        component: () => import('@/views/article/ArticleList.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: 'users',
        name: 'Users',
        component: () => import('@/views/user/UserList.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: 'comments',
        name: 'Comments',
        component: () => import('@/views/comment/CommentList.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: 'files',
        name: 'Files',
        component: () => import('@/views/file/FileList.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: 'friends',
        name: 'Friends',
        component: () => import('@/views/friend/FriendList.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: 'rssfeed',
        name: 'RssFeed',
        component: () => import('@/views/rssfeed/RssFeedList.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: 'moments',
        name: 'Moments',
        component: () => import('@/views/moment/MomentList.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: 'theme',
        name: 'ThemeConfig',
        component: () => import('@/views/theme/ThemeConfig.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: 'visits',
        name: 'Visits',
        component: () => import('@/views/visit/VisitList.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: 'feedback',
        name: 'Feedback',
        component: () => import('@/views/feedback/FeedbackList.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: 'feedback/:id',
        name: 'FeedbackDetail',
        component: () => import('@/views/feedback/FeedbackDetail.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: 'settings',
        name: 'Settings',
        component: () => import('@/views/setting/Setting.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: 'systems',
        name: 'Systems',
        component: () => import('@/views/system/System.vue'),
        meta: { requiresAuth: true },
      },
    ],
  },
  {
    path: '/articles/create',
    name: 'ArticleCreate',
    component: () => import('@/views/article/ArticleForm.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/articles/edit/:id',
    name: 'ArticleEdit',
    component: () => import('@/views/article/ArticleForm.vue'),
    meta: { requiresAuth: true },
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach(async to => {
  const requiresAuth = to.matched.some(record => record.meta.requiresAuth);
  const requiresSuperAdmin = to.matched.some(record => record.meta.requiresSuperAdmin);
  const isAuthenticated = checkAuth();

  if (to.path === '/login') {
    if (!isAuthenticated) return true;

    try {
      await ensureUserInfo();
      return '/';
    } catch {
      return true;
    }
  }

  if (requiresAuth && !isAuthenticated) {
    return '/login';
  }

  if (requiresAuth) {
    try {
      await ensureUserInfo();
      await syncSiteTimezone();
      getSystemDynamic().catch(() => {});
    } catch {
      return '/login';
    }
  }

  if (requiresSuperAdmin && !isSuperAdmin()) {
    return '/';
  }

  return true;
});

export default router;
