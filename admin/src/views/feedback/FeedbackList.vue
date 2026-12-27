<template>
  <div class="feedback-list-page">
    <!-- 筛选面板 -->
    <transition name="filter-slide">
      <feedback-filter
        v-if="showFilter"
        v-model="queryParams"
        @search="fetchList"
        @close="showFilter = false"
      />
    </transition>

    <common-list
      :title="t('feedback.pageTitle')"
      :data="list"
      :loading="loading"
      :total="total"
      :show-create="false"
      :filter-active="showFilter"
      :filter-count="filterCount"
      v-model:page="queryParams.page"
      v-model:page-size="queryParams.page_size"
      @refresh="fetchList"
      @filter="toggleFilter"
      @update:page="fetchList"
      @update:pageSize="fetchList"
    >
      <!-- 快速筛选 -->
      <template #toolbar-before>
        <template v-if="!showFilter">
          <el-select
            v-model="quickFilters.report_type"
            :placeholder="t('feedback.reportType')"
            clearable
            class="quick-filter-769"
            style="width: 150px"
            @change="handleQuickFilterChange"
          >
            <el-option :label="t('feedback.reportCopyright')" value="copyright" />
            <el-option :label="t('feedback.reportInappropriate')" value="inappropriate" />
            <el-option :label="t('feedback.reportSummary')" value="summary" />
            <el-option :label="t('feedback.reportSuggestion')" value="suggestion" />
          </el-select>
          <el-select
            v-model="quickFilters.status"
            :placeholder="t('feedback.status')"
            clearable
            class="quick-filter-769"
            style="width: 110px"
            @change="handleQuickFilterChange"
          >
            <el-option :label="t('feedback.statusPending')" value="pending" />
            <el-option :label="t('feedback.statusResolved')" value="resolved" />
            <el-option :label="t('feedback.statusClosed')" value="closed" />
          </el-select>
        </template>
      </template>

      <el-table-column :label="t('feedback.ticketNo')" width="150" align="center">
        <template #default="{ row }">
          <span>{{ row.ticket_no }}</span>
        </template>
      </el-table-column>

      <el-table-column :label="t('feedback.type')" width="200" align="center">
        <template #default="{ row }">
          <el-tag :type="getReportTypeTagType(row.report_type)">
            {{ getReportTypeLabel(row.report_type) }}
          </el-tag>
        </template>
      </el-table-column>

      <el-table-column :label="t('feedback.reportUrl')" min-width="200" align="center">
        <template #default="{ row }">
          <span :title="row.report_url">
            {{ truncateUrl(row.report_url) }}
          </span>
        </template>
      </el-table-column>

      <el-table-column :label="t('feedback.contact')" width="200" align="center">
        <template #default="{ row }">
          <span v-if="row.email">{{ row.email }}</span>
        </template>
      </el-table-column>

      <el-table-column :label="t('feedback.status')" width="120" align="center">
        <template #default="{ row }">
          <el-tag :type="getStatusTagType(row.status)">
            {{ getStatusLabel(row.status) }}
          </el-tag>
        </template>
      </el-table-column>

      <el-table-column :label="t('feedback.feedbackTime')" width="180" align="center">
        <template #default="{ row }">
          {{ formatDateTime(row.feedback_time) }}
        </template>
      </el-table-column>

      <el-table-column :label="t('feedback.actions')" width="180" align="center" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" size="small" text @click="handleView(row.id)">
            {{ t('feedback.viewDetail') }}
          </el-button>
          <el-button type="danger" size="small" text @click="handleDelete(row.id)">
            {{ t('feedback.delete') }}
          </el-button>
        </template>
      </el-table-column>
    </common-list>
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: 'Feedback' });

import { ref, onMounted, computed, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import CommonList from '@/components/common/CommonList.vue';
import FeedbackFilter from './components/FeedbackFilter.vue';
import { getFeedbackList, deleteFeedback } from '@/api/feedback';
import type { Feedback, FeedbackStatus, FeedbackListQuery, ReportType } from '@/types/feedback';
import { formatDateTime } from '@/utils/date';
import { t } from '@/utils/i18n';

const router = useRouter();
const loading = ref(false);
const list = ref<Feedback[]>([]);
const total = ref(0);
const showFilter = ref(false);
const queryParams = ref<FeedbackListQuery>({ page: 1, page_size: 10 });

// 快速筛选相关
const quickFilters = reactive({
  report_type: undefined as ReportType | undefined,
  status: undefined as FeedbackStatus | undefined,
});

/**
 * 计算当前应用的筛选条件数量
 */
const filterCount = computed(() => {
  let count = 0;
  if (queryParams.value.keyword) count++;
  if (queryParams.value.report_type) count++;
  if (queryParams.value.status) count++;
  if (queryParams.value.start_time && queryParams.value.end_time) count++;
  return count;
});

/**
 * 切换筛选面板显示状态
 */
const toggleFilter = () => {
  showFilter.value = !showFilter.value;
  if (!showFilter.value) {
    syncQuickFiltersFromQueryParams();
  }
};

/**
 * 从 queryParams 同步筛选条件到快速筛选
 */
const syncQuickFiltersFromQueryParams = () => {
  quickFilters.report_type = queryParams.value.report_type;
  quickFilters.status = queryParams.value.status;
};

/**
 * 处理快速筛选变化
 */
const handleQuickFilterChange = () => {
  // 将快速筛选条件同步到查询参数
  queryParams.value.report_type = quickFilters.report_type;
  queryParams.value.status = quickFilters.status;
  // 重置到第一页并搜索
  queryParams.value.page = 1;
  fetchList();
};

// 获取反馈列表
const fetchList = async () => {
  loading.value = true;
  try {
    const res = await getFeedbackList(queryParams.value);
    list.value = res.list || [];
    total.value = res.total || 0;
  } catch (_error) {
    ElMessage.error(t('feedback.fetchFailed'));
    list.value = [];
    total.value = 0;
  } finally {
    loading.value = false;
  }
};

const handleView = (id: number) => {
  router.push(`/feedback/${id}`);
};

// 删除反馈
const handleDelete = async (id: number) => {
  try {
    await ElMessageBox.confirm(t('feedback.deleteConfirm'), t('feedback.deleteTitle'), {
      type: 'warning',
    });
    await deleteFeedback(id);
    fetchList();
  } catch (error: unknown) {
    if (error !== 'cancel') {
      ElMessage.error(t('feedback.deleteFailed'));
    }
  }
};

const getReportTypeLabel = (reportType: string) => {
  const labels: Record<string, string> = {
    copyright: t('feedback.reportTypeCopyright'),
    inappropriate: t('feedback.reportTypeInappropriate'),
    summary: t('feedback.reportTypeSummary'),
    suggestion: t('feedback.reportTypeSuggestion'),
  };
  return labels[reportType] || reportType;
};

// Element Plus 标签类型
type TagType = 'success' | 'warning' | 'danger' | 'info';

const getReportTypeTagType = (reportType: string): TagType => {
  const types: Record<string, TagType> = {
    copyright: 'warning',
    inappropriate: 'danger',
    summary: 'info',
    suggestion: 'success',
  };
  return types[reportType] || 'info';
};

const getStatusLabel = (status: FeedbackStatus) => {
  const labels: Record<FeedbackStatus, string> = {
    pending: t('feedback.statusPending'),
    resolved: t('feedback.statusResolved'),
    closed: t('feedback.statusClosed'),
  };
  return labels[status] || status;
};

const getStatusTagType = (status: FeedbackStatus): TagType => {
  const types: Record<FeedbackStatus, TagType> = {
    pending: 'warning',
    resolved: 'success',
    closed: 'info',
  };
  return types[status] || 'info';
};

const truncateUrl = (url: string) => {
  if (!url) return t('feedback.noUrl');
  if (url.length <= 60) return url;
  return url.substring(0, 60) + '...';
};

onMounted(() => {
  // 初始化快速筛选值（从 queryParams）
  syncQuickFiltersFromQueryParams();
  fetchList();
});
</script>

<style scoped lang="scss">
.feedback-list-page {
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* 筛选面板滑入滑出动画 */
.filter-slide-enter-active,
.filter-slide-leave-active {
  transition: all 0.1s linear;
}

.filter-slide-enter-from,
.filter-slide-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

.filter-slide-enter-to,
.filter-slide-leave-from {
  opacity: 1;
  transform: translateY(0);
}

.feedback-list-page > :deep(.filter-panel) {
  flex-shrink: 0;
}

.feedback-list-page > :deep(.common-list) {
  flex: 1;
  min-height: 0;
}
</style>
