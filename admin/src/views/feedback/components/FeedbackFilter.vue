<template>
  <filter-panel
    v-model="filterForm"
    :title="t('feedback.filterTitle')"
    @reset="handleReset"
    @close="$emit('close')"
  >
    <!-- 第一行：关键词、反馈类型、状态、反馈时间 -->
    <el-col :span="6">
      <el-form-item :label="t('feedback.keyword')">
        <el-input
          v-model="filterForm.keyword"
          :placeholder="t('feedback.keywordPlaceholder')"
          clearable
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
      </el-form-item>
    </el-col>

    <el-col :span="5">
      <el-form-item :label="t('feedback.reportType')">
        <el-select
          v-model="filterForm.report_type"
          :placeholder="t('feedback.reportTypePlaceholder')"
          clearable
          style="width: 100%"
        >
          <el-option :label="t('feedback.reportTypeCopyright')" value="copyright" />
          <el-option :label="t('feedback.reportTypeInappropriate')" value="inappropriate" />
          <el-option :label="t('feedback.reportTypeSummary')" value="summary" />
          <el-option :label="t('feedback.reportTypeSuggestion')" value="suggestion" />
        </el-select>
      </el-form-item>
    </el-col>

    <el-col :span="5">
      <el-form-item :label="t('feedback.status')">
        <el-select
          v-model="filterForm.status"
          :placeholder="t('feedback.selectStatus')"
          clearable
          style="width: 100%"
        >
          <el-option :label="t('feedback.statusPending')" value="pending" />
          <el-option :label="t('feedback.statusResolved')" value="resolved" />
          <el-option :label="t('feedback.statusClosed')" value="closed" />
        </el-select>
      </el-form-item>
    </el-col>

    <el-col :span="8">
      <el-form-item :label="t('feedback.feedbackTime')">
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          :range-separator="t('feedback.rangeSeparator')"
          :start-placeholder="t('feedback.startDate')"
          :end-placeholder="t('feedback.endDate')"
          value-format="YYYY-MM-DD"
          style="width: 100%"
          @change="handleDateChange"
        />
      </el-form-item>
    </el-col>
  </filter-panel>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { Search } from '@element-plus/icons-vue';
import FilterPanel from '@/components/common/FilterPanel.vue';
import type { FeedbackListQuery } from '@/types/feedback';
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
  modelValue: FeedbackListQuery;
}>();

/**
 * 组件事件定义
 */
const emit = defineEmits<{
  'update:modelValue': [value: FeedbackListQuery];
  search: [];
  close: [];
}>();

const filterForm = ref<FeedbackListQuery>({ ...props.modelValue });
const dateRange = ref<[string, string] | null>(null);

// 避免 watch 循环的标记
let isExternalUpdate = false;
let isResetting = false;

// 监听外部数据变化
watch(
  () => props.modelValue,
  newVal => {
    isExternalUpdate = true;
    filterForm.value = { ...newVal };
    if (newVal.start_time && newVal.end_time) {
      dateRange.value = [newVal.start_time, newVal.end_time];
    } else {
      dateRange.value = null;
    }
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
 * 处理日期范围变化
 * @param val 日期范围值
 */
const handleDateChange = (val: [string, string] | null) => {
  if (val) {
    filterForm.value.start_time = val[0];
    filterForm.value.end_time = val[1];
  } else {
    filterForm.value.start_time = undefined;
    filterForm.value.end_time = undefined;
  }
};

/**
 * 处理重置
 */
const handleReset = () => {
  isResetting = true;
  dateRange.value = null;

  const page = filterForm.value.page;
  const pageSize = filterForm.value.page_size;
  filterForm.value = { page, page_size: pageSize };

  emit('update:modelValue', { ...filterForm.value });
  emit('search');

  setTimeout(() => {
    isResetting = false;
  }, 100);
};

// 组件挂载时初始化日期范围
if (filterForm.value.start_time && filterForm.value.end_time) {
  dateRange.value = [filterForm.value.start_time, filterForm.value.end_time];
}
</script>
