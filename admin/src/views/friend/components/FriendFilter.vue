<template>
  <filter-panel
    v-model="filterForm"
    :title="t('friend.filterTitle')"
    @reset="handleReset"
    @close="$emit('close')"
  >
    <!-- 第一行：关键词、友链类型、失效状态、审核状态、访问状态、RSS状态、包含截图 -->
    <el-col :span="4">
      <el-form-item :label="t('friend.keyword')">
        <el-input
          v-model="filterForm.keyword"
          :placeholder="t('friend.searchKeywordPlaceholder')"
          clearable
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
      </el-form-item>
    </el-col>

    <el-col :span="4">
      <el-form-item :label="t('friend.friendType')">
        <el-select
          v-model="filterForm.type_id"
          :placeholder="t('friend.selectType')"
          clearable
          style="width: 100%"
        >
          <el-option
            v-for="type in friendTypes"
            :key="type.id"
            :label="type.name"
            :value="type.id"
          />
        </el-select>
      </el-form-item>
    </el-col>

    <el-col :span="3">
      <el-form-item :label="t('friend.invalidStatus')">
        <el-select
          v-model="filterForm.is_invalid"
          :placeholder="t('friend.selectInvalidStatus')"
          clearable
          style="width: 100%"
        >
          <el-option :label="t('friend.invalidated')" :value="true" />
          <el-option :label="t('friend.statusNormal')" :value="false" />
        </el-select>
      </el-form-item>
    </el-col>

    <el-col :span="3">
      <el-form-item :label="t('friend.reviewStatus')">
        <el-select
          v-model="filterForm.is_pending"
          :placeholder="t('friend.selectReviewStatus')"
          clearable
          style="width: 100%"
        >
          <el-option :label="t('friend.tagPending')" :value="true" />
          <el-option :label="t('friend.approved')" :value="false" />
        </el-select>
      </el-form-item>
    </el-col>

    <el-col :span="4">
      <el-form-item :label="t('friend.visitStatus')">
        <el-select
          v-model="filterForm.accessible_status"
          :placeholder="t('friend.selectVisitStatus')"
          clearable
          style="width: 100%"
        >
          <el-option :label="t('friend.statusNormal')" value="normal" />
          <el-option :label="t('friend.statusAbnormal')" value="abnormal" />
          <el-option :label="t('friend.statusIgnored')" value="ignored" />
        </el-select>
      </el-form-item>
    </el-col>

    <el-col :span="3">
      <el-form-item :label="t('friend.rssStatus')">
        <el-select
          v-model="filterForm.rss_status"
          :placeholder="t('friend.selectRssStatus')"
          clearable
          style="width: 100%"
        >
          <el-option :label="t('friend.rssNone')" value="no_rss" />
          <el-option :label="t('friend.rssNormal')" value="normal" />
          <el-option :label="t('friend.rssWarning')" value="warning" />
          <el-option :label="t('friend.rssDanger')" value="danger" />
        </el-select>
      </el-form-item>
    </el-col>

    <el-col :span="3">
      <el-form-item :label="t('friend.hasScreenshot')">
        <el-select
          v-model="filterForm.has_screenshot"
          :placeholder="t('friend.hasScreenshotPlaceholder')"
          clearable
          style="width: 100%"
        >
          <el-option :label="t('friend.withScreenshot')" :value="true" />
          <el-option :label="t('friend.withoutScreenshot')" :value="false" />
        </el-select>
      </el-form-item>
    </el-col>
  </filter-panel>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import { Search } from '@element-plus/icons-vue';
import FilterPanel from '@/components/common/FilterPanel.vue';
import type { FriendQuery } from '@/types/friend';
import type { FriendType } from '@/types/friend';
import { getFriendTypes } from '@/api/friend';
import { t } from '@/utils/i18n';

/**
 * 防抖函数
 * @param fn 要执行的函数
 * @param delay 延迟时间（毫秒）
 * @returns 防抖后的函数
 */
function debounce<T extends (...args: unknown[]) => unknown>(fn: T, delay: number) {
  let timer: ReturnType<typeof setTimeout> | null = null;
  return function (this: ThisParameterType<T>, ...args: Parameters<T>) {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      fn.apply(this, args);
    }, delay);
  };
}

/**
 * 组件属性定义
 */
const props = defineProps<{
  modelValue: FriendQuery;
}>();

/**
 * 组件事件定义
 */
const emit = defineEmits<{
  'update:modelValue': [value: FriendQuery];
  search: [];
  close: [];
}>();

const filterForm = ref<FriendQuery>({ ...props.modelValue });
const friendTypes = ref<FriendType[]>([]);

// 避免 watch 循环的标记
let isExternalUpdate = false;
let isResetting = false;

// 监听外部数据变化
watch(
  () => props.modelValue,
  newVal => {
    isExternalUpdate = true;
    filterForm.value = { ...newVal };
    setTimeout(() => {
      isExternalUpdate = false;
    }, 0);
  },
  { deep: true }
);

// 防抖的实时搜索
const debouncedSearch = debounce(() => {
  emit('update:modelValue', { ...filterForm.value });
  emit('search');
}, 500);

// 监听表单变化，实时触发搜索
watch(
  filterForm,
  () => {
    if (!isExternalUpdate && !isResetting) {
      debouncedSearch();
    }
  },
  { deep: true }
);

/**
 * 处理重置
 */
const handleReset = () => {
  isResetting = true;

  const page = filterForm.value.page;
  const pageSize = filterForm.value.page_size;
  filterForm.value = { page, page_size: pageSize };

  emit('update:modelValue', { ...filterForm.value });
  emit('search');

  setTimeout(() => {
    isResetting = false;
  }, 100);
};

/**
 * 加载友链类型列表
 */
const loadFriendTypes = async () => {
  try {
    const result = await getFriendTypes();
    friendTypes.value = result.list || [];
  } catch (error) {
    console.error('加载友链类型列表失败:', error);
  }
};

// 组件挂载时加载数据
onMounted(() => {
  loadFriendTypes();
});
</script>
