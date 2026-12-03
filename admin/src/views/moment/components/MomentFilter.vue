<template>
  <filter-panel
    v-model="filterForm"
    :title="t('moment.filterTitle')"
    @reset="handleReset"
    @close="$emit('close')"
  >
    <!-- 第一行：关键词、标签、发布地点、发布状态 -->
    <el-col :span="6">
      <el-form-item :label="t('moment.keyword')">
        <el-input
          v-model="filterForm.keyword"
          :placeholder="t('moment.contentKeywordPlaceholder')"
          clearable
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
      </el-form-item>
    </el-col>

    <el-col :span="6">
      <el-form-item :label="t('moment.tags')">
        <el-input v-model="filterForm.tags" :placeholder="t('moment.tagsPlaceholder')" clearable>
          <template #prefix>
            <el-icon><PriceTag /></el-icon>
          </template>
        </el-input>
      </el-form-item>
    </el-col>

    <el-col :span="6">
      <el-form-item :label="t('moment.location')">
        <el-input
          v-model="filterForm.location"
          :placeholder="t('moment.locationPlaceholder')"
          clearable
        >
          <template #prefix>
            <el-icon><Location /></el-icon>
          </template>
        </el-input>
      </el-form-item>
    </el-col>

    <el-col :span="6">
      <el-form-item :label="t('moment.publishStatus')">
        <el-select
          v-model="filterForm.is_publish"
          :placeholder="t('moment.publishStatusSelectPlaceholder')"
          clearable
          style="width: 100%"
        >
          <el-option :label="t('moment.published')" :value="true" />
          <el-option :label="t('moment.draft')" :value="false" />
        </el-select>
      </el-form-item>
    </el-col>

    <!-- 第二行：内容类型筛选 -->
    <el-col :span="4">
      <el-form-item :label="t('moment.hasImages')">
        <el-select
          v-model="filterForm.has_images"
          :placeholder="t('moment.all')"
          clearable
          style="width: 100%"
        >
          <el-option :label="t('moment.withImages')" :value="true" />
          <el-option :label="t('moment.withoutImages')" :value="false" />
        </el-select>
      </el-form-item>
    </el-col>

    <el-col :span="4">
      <el-form-item :label="t('moment.hasVideo')">
        <el-select
          v-model="filterForm.has_video"
          :placeholder="t('moment.all')"
          clearable
          style="width: 100%"
        >
          <el-option :label="t('moment.withVideo')" :value="true" />
          <el-option :label="t('moment.withoutVideo')" :value="false" />
        </el-select>
      </el-form-item>
    </el-col>

    <el-col :span="4">
      <el-form-item :label="t('moment.hasMusic')">
        <el-select
          v-model="filterForm.has_music"
          :placeholder="t('moment.all')"
          clearable
          style="width: 100%"
        >
          <el-option :label="t('moment.withMusic')" :value="true" />
          <el-option :label="t('moment.withoutMusic')" :value="false" />
        </el-select>
      </el-form-item>
    </el-col>

    <el-col :span="4">
      <el-form-item :label="t('moment.hasLink')">
        <el-select
          v-model="filterForm.has_link"
          :placeholder="t('moment.all')"
          clearable
          style="width: 100%"
        >
          <el-option :label="t('moment.withLink')" :value="true" />
          <el-option :label="t('moment.withoutLink')" :value="false" />
        </el-select>
      </el-form-item>
    </el-col>

    <el-col :span="8">
      <el-form-item :label="t('moment.publishTime')">
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          :range-separator="t('moment.rangeSeparator')"
          :start-placeholder="t('moment.startDate')"
          :end-placeholder="t('moment.endDate')"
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
import { Search, PriceTag, Location } from '@element-plus/icons-vue';
import FilterPanel from '@/components/common/FilterPanel.vue';
import type { MomentListQuery } from '@/types/moment';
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
  modelValue: MomentListQuery;
}>();

/**
 * 组件事件定义
 */
const emit = defineEmits<{
  'update:modelValue': [value: MomentListQuery];
  search: [];
  close: [];
}>();

const filterForm = ref<MomentListQuery>({ ...props.modelValue });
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
</script>
