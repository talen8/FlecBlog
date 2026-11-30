<template>
  <filter-panel
    v-model="filterForm"
    :title="t('file.filterTitle')"
    @reset="handleReset"
    @close="$emit('close')"
  >
    <el-col :span="5">
      <el-form-item :label="t('file.keyword')">
        <el-input
          v-model="filterForm.keyword"
          :placeholder="t('file.keywordPlaceholder')"
          clearable
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
      </el-form-item>
    </el-col>

    <el-col :span="3">
      <el-form-item :label="t('file.fileType')">
        <el-select
          v-model="filterForm.file_type"
          :placeholder="t('file.fileTypeSelectPlaceholder')"
          clearable
          style="width: 100%"
        >
          <el-option :label="t('file.image')" value="image" />
          <el-option :label="t('file.video')" value="video" />
          <el-option :label="t('file.audio')" value="audio" />
          <el-option :label="t('file.document')" value="application" />
        </el-select>
      </el-form-item>
    </el-col>

    <el-col :span="3">
      <el-form-item :label="t('file.usageStatus')">
        <el-select
          v-model="filterForm.status"
          :placeholder="t('file.usageStatusSelectPlaceholder')"
          clearable
          style="width: 100%"
        >
          <el-option :label="t('file.inUse')" :value="1" />
          <el-option :label="t('file.unused')" :value="0" />
        </el-select>
      </el-form-item>
    </el-col>

    <el-col :span="3">
      <el-form-item :label="t('file.uploadUsage')">
        <el-select
          v-model="filterForm.upload_type"
          :placeholder="t('file.uploadUsageSelectPlaceholder')"
          clearable
          style="width: 100%"
        >
          <el-option-group :label="t('file.groupArticle')">
            <el-option :label="t('file.usage.article_cover')" value="article_cover" />
            <el-option :label="t('file.usage.article_image')" value="article_image" />
            <el-option :label="t('file.usage.article_video')" value="article_video" />
            <el-option :label="t('file.usage.article_audio')" value="article_audio" />
            <el-option :label="t('file.usage.article_attachment')" value="article_attachment" />
          </el-option-group>
          <el-option-group :label="t('file.groupMoment')">
            <el-option :label="t('file.usage.moment_image')" value="moment_image" />
            <el-option :label="t('file.usage.moment_video')" value="moment_video" />
            <el-option :label="t('file.usage.moment_audio')" value="moment_audio" />
          </el-option-group>
          <el-option-group :label="t('file.groupInteraction')">
            <el-option :label="t('file.usage.comment_image')" value="comment_image" />
            <el-option :label="t('file.usage.feedback')" value="feedback" />
            <el-option :label="t('file.usage.friend_link_a')" value="friend_link_a" />
            <el-option :label="t('file.usage.friend_link_s')" value="friend_link_s" />
          </el-option-group>
          <el-option-group :label="t('file.groupSystem')">
            <el-option :label="t('file.usage.user_avatar')" value="user_avatar" />
            <el-option :label="t('file.usage.blog_icon')" value="blog_icon" />
            <el-option :label="t('file.usage.owner_avatar')" value="owner_avatar" />
          </el-option-group>
          <el-option-group :label="t('file.groupTheme')">
            <el-option :label="t('file.usage.theme_image')" value="theme_image" />
            <el-option :label="t('file.usage.menu_icon')" value="menu_icon" />
          </el-option-group>
        </el-select>
      </el-form-item>
    </el-col>

    <el-col :span="3">
      <el-form-item :label="t('file.fileSize')">
        <el-select
          v-model="sizeRange"
          :placeholder="t('file.fileSizeSelectPlaceholder')"
          clearable
          style="width: 100%"
          @change="handleSizeChange"
        >
          <el-option label="< 100KB" value="0-102400" />
          <el-option label="100KB - 1MB" value="102400-1048576" />
          <el-option label="1MB - 10MB" value="1048576-10485760" />
          <el-option label="> 10MB" value="10485760-0" />
        </el-select>
      </el-form-item>
    </el-col>

    <el-col :span="7">
      <el-form-item :label="t('file.uploadTime')">
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          :range-separator="t('file.rangeSeparator')"
          :start-placeholder="t('file.startDate')"
          :end-placeholder="t('file.endDate')"
          value-format="YYYY-MM-DD"
          style="width: 100%"
          @change="handleDateChange"
        />
      </el-form-item>
    </el-col>
  </filter-panel>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue';
import { Search } from '@element-plus/icons-vue';
import FilterPanel from '@/components/common/FilterPanel.vue';
import type { FileListQuery } from '@/types/file';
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
  modelValue: FileListQuery;
}>();

/**
 * 组件事件定义
 */
const emit = defineEmits<{
  'update:modelValue': [value: FileListQuery];
  search: [];
  close: [];
}>();

const filterForm = ref<FileListQuery>({ ...props.modelValue });
const dateRange = ref<[string, string] | null>(null);
const sizeRange = ref<string | null>(null);

let isExternalUpdate = false;
let isResetting = false;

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

const debouncedSearch = debounce(() => {
  emit('update:modelValue', { ...filterForm.value });
  emit('search');
}, 500);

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
 * 处理文件大小范围变化
 * @param val 大小范围值
 */
const handleSizeChange = (val: string | null) => {
  if (val) {
    const [min, max] = val.split('-').map(Number);
    filterForm.value.min_size = min;
    filterForm.value.max_size = max || undefined;
  } else {
    filterForm.value.min_size = undefined;
    filterForm.value.max_size = undefined;
  }
};

/**
 * 处理重置
 */
const handleReset = () => {
  isResetting = true;
  dateRange.value = null;
  sizeRange.value = null;

  const page = filterForm.value.page;
  const pageSize = filterForm.value.page_size;
  filterForm.value = { page, page_size: pageSize };

  emit('update:modelValue', { ...filterForm.value });
  emit('search');

  setTimeout(() => {
    isResetting = false;
  }, 100);
};

onMounted(() => {
  if (filterForm.value.start_time && filterForm.value.end_time) {
    dateRange.value = [filterForm.value.start_time, filterForm.value.end_time];
  }
});
</script>
