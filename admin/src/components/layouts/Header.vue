<template>
  <div class="header">
    <div class="left">
      <!-- 移动端：打开抽屉侧边栏 -->
      <button type="button" class="toggle-sidebar mobile-only" @click="handleOpenMobileSidebar">
        <i class="ri-menu-line ri-lg"></i>
      </button>
      <!-- 桌面端：折叠按钮 -->
      <div class="toggle-sidebar desktop-only" @click="handleToggleSidebar">
        <i class="ri-menu-fold-3-line ri-lg" v-if="!sidebarCollapsed"></i>
        <i class="ri-menu-unfold-3-line ri-lg" v-else></i>
      </div>
      <el-breadcrumb separator="/" class="breadcrumb">
        <el-breadcrumb-item v-for="item in breadcrumbs" :key="item.title" :to="item.to">
          {{ item.title }}
        </el-breadcrumb-item>
      </el-breadcrumb>
    </div>
    <div class="right">
      <button type="button" class="theme-btn" :title="t('layout.switchTheme')" @click="cycleMode">
        <i :class="themeIcon"></i>
      </button>
      <el-dropdown trigger="click" @command="setLanguage">
        <button type="button" class="language-btn" :title="t('layout.switchLanguage')">
          <i class="ri-translate-2"></i>
        </button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item
              v-for="meta in LANGUAGES"
              :key="meta.code"
              :command="meta.code"
              :disabled="currentLanguage.code === meta.code"
            >
              {{ t(meta.labelKey) }}
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
      <NotificationBell />
      <el-dropdown trigger="click">
        <span class="user-info">
          <el-avatar :src="userAvatar" />
          <span class="nickname hide-on-mobile">{{ nickname }}</span>
          <el-icon class="arrow-icon"><ArrowDown /></el-icon>
        </span>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item @click="router.push('/profile')">
              <el-icon><User /></el-icon>
              <span>{{ t('profile.title') }}</span>
            </el-dropdown-item>
            <el-dropdown-item divided @click="handleLogout">
              <el-icon><SwitchButton /></el-icon>
              <span>{{ t('layout.logout') }}</span>
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { User, SwitchButton, ArrowDown } from '@element-plus/icons-vue';
import NotificationBell from '@/components/common/NotificationBell.vue';
import { logout as logoutApi } from '@/api/user';
import { clearAuthState, getUserInfo } from '@/utils/auth';
import { getLanguage, LANGUAGES, setLanguage, t } from '@/utils/i18n';
import { useTheme } from '@/composables/useTheme';

const router = useRouter();
const route = useRoute();

// 路由到父级菜单分组映射
const routeToGroup: Record<string, string> = {
  '/articles': 'nav.content',
  '/moments': 'nav.content',
  '/friends': 'nav.interaction',
  '/comments': 'nav.interaction',
  '/rssfeed': 'nav.interaction',
  '/feedback': 'nav.interaction',
  '/users': 'nav.management',
  '/files': 'nav.management',
  '/visits': 'nav.management',
  '/systems': 'nav.management',
  '/theme': 'nav.management',
  '/settings': 'nav.management',
};

interface BreadcrumbItem {
  title: string;
  to?: string;
}

// 当前页面面包屑
const breadcrumbs = computed<BreadcrumbItem[]>(() => {
  const items: BreadcrumbItem[] = [];
  const isFeedbackDetail = route.path.startsWith('/feedback/');
  const groupKey = routeToGroup[route.path] ?? (isFeedbackDetail ? 'nav.interaction' : undefined);

  if (groupKey) items.push({ title: t(groupKey) });
  if (isFeedbackDetail) items.push({ title: t('nav.feedback'), to: '/feedback' });

  const title = route.meta.title;
  items.push({ title: typeof title === 'string' ? t(title) : route.path });

  return items;
});

const currentLanguage = getLanguage();
const { mode, cycleMode } = useTheme();
const themeIcon = computed(() => {
  if (mode.value === 'light') return 'ri-sun-line';
  if (mode.value === 'dark') return 'ri-moon-line';
  return 'ri-computer-line';
});
const DEFAULT_AVATAR = 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png';
const nickname = computed(() => getUserInfo()?.nickname || 'Admin');
const userAvatar = computed(() => getUserInfo()?.avatar || DEFAULT_AVATAR);

// 接收 props
interface Props {
  layoutMode: 'drawer' | 'fixed';
  sidebarCollapsed: boolean;
}

defineProps<Props>();

// 定义事件
const emit = defineEmits(['toggle-sidebar', 'open-mobile-sidebar']);

const handleToggleSidebar = () => {
  emit('toggle-sidebar');
};

const handleOpenMobileSidebar = () => {
  emit('open-mobile-sidebar');
};

const handleLogout = async () => {
  try {
    await ElMessageBox.confirm(t('layout.logoutConfirm'), t('layout.logoutTitle'), {
      type: 'warning',
      confirmButtonText: t('common.confirm'),
      cancelButtonText: t('common.cancel'),
    });

    try {
      await logoutApi();
    } catch (error) {
      console.error('登出 API 调用失败:', error);
    }

    clearAuthState();
    ElMessage.success(t('layout.loggedOut'));
    router.push('/login');
  } catch {}
};
</script>

<style scoped lang="scss">
.header {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;

  // 移动端减小内边距
  @media (max-width: 767px) {
    padding: 0 12px;
  }

  .left {
    display: flex;
    align-items: center;

    .toggle-sidebar {
      border: none;
      background: transparent;
      color: inherit;
      line-height: 1;
      margin-right: 20px;
      cursor: pointer;
      padding: 8px;
      border-radius: 4px;
      transition: background-color 0.3s;

      &:hover {
        background-color: var(--el-fill-color-light);
      }

      // 移动端增大触摸区域
      @media (max-width: 767px) {
        margin-right: 12px;
        padding: 10px;
      }
    }

    .breadcrumb {
      font-size: 14px;

      :deep(.el-breadcrumb__item:last-child .el-breadcrumb__inner) {
        color: var(--el-text-color-primary);
      }

      @media (max-width: 768px) {
        display: none;
      }
    }

    // 移动端显示/隐藏
    .mobile-only {
      display: none;
      @media (max-width: 768px) {
        display: block;
      }
    }

    .desktop-only {
      display: block;
      @media (max-width: 768px) {
        display: none;
      }
    }
  }

  .right {
    display: flex;
    align-items: center;

    .theme-btn,
    .language-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      margin-right: 8px;
      border: none;
      background: transparent;
      color: var(--el-text-color-regular);
      font-size: 18px;
      cursor: pointer;
      border-radius: 4px;
      transition: background-color 0.3s;

      &:hover {
        background-color: var(--el-fill-color-light);
      }
    }

    .user-info {
      display: flex;
      align-items: center;
      gap: 8px;
      cursor: pointer;
      padding: 4px 8px;
      border-radius: 4px;
      transition: background-color 0.3s;
      outline: none;

      &:hover {
        background-color: var(--el-fill-color-light);
      }

      &:focus {
        outline: none;
      }

      .nickname {
        font-size: 14px;
        color: var(--el-text-color-primary);
        font-weight: 500;
      }

      .arrow-icon {
        font-size: 12px;
        color: var(--el-text-color-secondary);
      }
    }
  }
}

.hide-on-mobile {
  @media (max-width: 768px) {
    display: none !important;
  }
}
</style>
