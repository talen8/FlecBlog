<template>
  <div class="route-tabs">
    <div ref="scrollRef" class="tabs-scroll" @wheel.prevent="handleWheel">
      <div
        v-for="tab in tabItems"
        :key="tab.path"
        class="tab-item"
        :class="{ 'is-active': tab.path === activePath, 'is-pinned': tab.pinned }"
        :data-path="tab.path"
        :title="tab.title"
        @click="handleClick(tab.path)"
        @dblclick="togglePin(tab.path)"
      >
        <span class="tab-title">{{ tab.title }}</span>
        <i
          v-if="!tab.pinned"
          class="ri-close-line tab-close"
          :title="t('layout.closeTab')"
          @click.stop="handleClose(tab.path)"
        ></i>
      </div>
    </div>
    <button
      type="button"
      class="close-all-btn"
      :title="t('layout.closeAllTabs')"
      :disabled="!hasClosableTabs"
      @click="handleCloseAll"
    >
      <i class="ri-close-circle-line"></i>
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessageBox } from 'element-plus';
import { t } from '@/utils/i18n';
import { isLayoutPath, useTabs } from '@/composables/useTabs';

const route = useRoute();
const router = useRouter();
const { tabs, pinned, activePath, openTab, closeTab, closeAllTabs, togglePin, isTabDirty } =
  useTabs();

const scrollRef = ref<HTMLElement>();

// 页签展示数据
const tabItems = computed(() =>
  tabs.value.map(path => {
    const { meta } = router.resolve(path);
    return {
      path,
      title: typeof meta.title === 'string' ? t(meta.title) : path,
      pinned: pinned.value.includes(path),
    };
  })
);

const hasClosableTabs = computed(() =>
  tabItems.value.some(tab => !tab.pinned && tab.path !== activePath.value)
);

// 路由变化时打开或激活页签
watch(
  () => route.path,
  path => {
    if (isLayoutPath(path)) openTab(path);
  },
  { immediate: true }
);

// 激活页签滚动到可视区域
const scrollToActive = async () => {
  await nextTick();
  const items = scrollRef.value?.querySelectorAll<HTMLElement>('.tab-item');
  const active = Array.from(items ?? []).find(item => item.dataset.path === activePath.value);
  active?.scrollIntoView({ inline: 'nearest', block: 'nearest' });
};

watch(activePath, scrollToActive);
onMounted(scrollToActive);

// 滚轮横向滚动页签
const handleWheel = (event: WheelEvent) => {
  const el = scrollRef.value;
  if (!el) return;
  el.scrollLeft += event.deltaY || event.deltaX;
};

const handleClick = (path: string) => {
  if (path !== route.path) router.push(path);
};

// 关闭存在未保存内容的页签前提示
const confirmCloseDirty = async () => {
  try {
    await ElMessageBox.confirm(t('layout.closeDirtyTabConfirm'), t('layout.closeDirtyTabTitle'), {
      type: 'warning',
      confirmButtonText: t('common.confirm'),
      cancelButtonText: t('common.cancel'),
    });
    return true;
  } catch {
    return false;
  }
};

const handleClose = async (path: string) => {
  if (isTabDirty(path) && !(await confirmCloseDirty())) return;
  const nextPath = closeTab(path);
  if (nextPath) router.push(nextPath);
};

const handleCloseAll = async () => {
  const removable = tabs.value.filter(
    path => !pinned.value.includes(path) && path !== activePath.value
  );
  if (removable.some(isTabDirty) && !(await confirmCloseDirty())) return;
  closeAllTabs();
};
</script>

<style scoped lang="scss">
.route-tabs {
  height: 40px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  padding: 0 12px;
  background-color: var(--admin-header-bg);
  border-bottom: 1px solid var(--admin-header-border);
}

.close-all-btn {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  margin-left: 8px;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: var(--el-text-color-regular);
  font-size: 18px;
  cursor: pointer;
  transition:
    color 0.2s,
    background-color 0.2s;

  &:hover:not(:disabled) {
    color: var(--el-color-danger);
    background-color: var(--el-fill-color);
  }

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
}

.tabs-scroll {
  flex: 1;
  min-width: 0;
  height: 100%;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 0;
  overflow-x: auto;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
}

.tab-item {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
  max-width: 160px;
  height: 28px;
  padding: 0 7px 0 10px;
  border: 1px solid var(--admin-header-border);
  border-radius: 4px;
  background-color: var(--el-bg-color);
  color: var(--el-text-color-regular);
  font-size: 13px;
  cursor: pointer;
  user-select: none;
  transition:
    color 0.2s,
    border-color 0.2s,
    background-color 0.2s;

  &:hover {
    color: var(--el-color-primary);
  }

  &.is-pinned {
    font-weight: 600;
  }

  &.is-active {
    color: var(--el-color-primary);
    border-color: var(--el-color-primary);
    background-color: var(--el-color-primary-light-9);
  }

  .tab-title {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .tab-close {
    flex-shrink: 0;
    font-size: 14px;
    line-height: 1;
    border-radius: 50%;
    transition: background-color 0.2s;

    &:hover {
      background-color: var(--el-fill-color);
    }
  }
}
</style>
