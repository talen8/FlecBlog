<template>
  <div class="app-wrapper">
    <aside class="app-aside">
      <t-menu
        class="admin-menu"
        :value="$route.path"
        width="232px"
        @change="onMenuChange"
      >
        <template #logo>
          <img class="brand-logo" src="/logo.png" alt="" />
          <span class="brand-text">FlecPanel</span>
        </template>

        <t-menu-item
          v-for="item in menu"
          :key="item.path"
          :value="item.path"
        >
          <template #icon>
            <t-icon :name="item.icon" />
          </template>
          {{ item.title }}
        </t-menu-item>
      </t-menu>
    </aside>

    <main class="app-content">
      <router-view />
    </main>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { adminRoutes } from '@/routes'

const router = useRouter()

const menu = adminRoutes
  .filter((route) => route.meta?.title)
  .map((route) => ({
    path: `/${route.path}`,
    title: String(route.meta?.title),
    icon: String(route.meta?.icon ?? ''),
  }))

/** 菜单跳转 */
function onMenuChange(value: string | number) {
  const path = String(value)
  if (path !== router.currentRoute.value.path) router.push(path)
}
</script>

<style scoped>
.app-wrapper {
  display: flex;
  height: 100vh;
  overflow: hidden;
  background: var(--td-bg-color-page);
}

.app-aside {
  flex: 0 0 auto;
}

.admin-menu {
  border-right: 1px solid var(--td-component-stroke);
}

.brand-logo {
  height: 28px;
  width: auto;
}

.brand-text {
  margin-left: 8px;
  font-size: 18px;
  font-weight: 600;
  color: var(--td-text-color-primary);
  white-space: nowrap;
}

.app-content {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  overflow-y: auto;
  padding: 24px;
}
</style>
