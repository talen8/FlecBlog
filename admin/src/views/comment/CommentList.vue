<template>
  <div class="comment-list-page">
    <!-- 筛选面板 -->
    <transition name="filter-slide">
      <comment-filter
        v-if="showFilter"
        v-model="queryParams"
        @search="fetchComments"
        @close="showFilter = false"
      />
    </transition>

    <common-list
      :title="t('comment.pageTitle')"
      :data="commentList"
      :loading="loading"
      :total="total"
      :show-create="false"
      :filter-active="showFilter"
      :filter-count="filterCount"
      v-model:page="queryParams.page"
      v-model:page-size="queryParams.page_size"
      @refresh="fetchComments"
      @filter="toggleFilter"
      @update:page="fetchComments"
      @update:pageSize="fetchComments"
    >
      <!-- 快速筛选 -->
      <template #toolbar-before>
        <template v-if="!showFilter">
          <el-select
            v-model="quickFilters.status"
            :placeholder="t('comment.status')"
            clearable
            class="quick-filter-769"
            style="width: 110px"
            @change="handleQuickFilterChange"
          >
            <el-option :label="t('comment.visible')" :value="1" />
            <el-option :label="t('comment.hidden')" :value="0" />
          </el-select>
          <el-select
            v-model="quickFilters.is_deleted"
            :placeholder="t('comment.deleteStatus')"
            clearable
            class="quick-filter-769"
            style="width: 110px"
            @change="handleQuickFilterChange"
          >
            <el-option :label="t('comment.deleted')" :value="true" />
            <el-option :label="t('comment.notDeleted')" :value="false" />
          </el-select>
        </template>
      </template>

      <!-- 表格列 -->
      <el-table-column :label="t('comment.userInfoColumn')" width="180" align="center">
        <template #default="{ row }">
          <div style="display: flex; align-items: center; gap: 8px">
            <el-avatar :size="40" :src="row.user.avatar" style="flex-shrink: 0">
              <el-icon>
                <User />
              </el-icon>
            </el-avatar>
            <div style="flex: 1; min-width: 0; overflow: hidden; text-align: left">
              <div
                style="
                  font-weight: 500;
                  overflow: hidden;
                  text-overflow: ellipsis;
                  white-space: nowrap;
                "
              >
                {{ row.user.nickname }}
              </div>
              <div
                style="
                  font-size: 12px;
                  color: var(--el-text-color-secondary);
                  overflow: hidden;
                  text-overflow: ellipsis;
                  white-space: nowrap;
                "
              >
                {{ row.user.email }}
              </div>
            </div>
          </div>
        </template>
      </el-table-column>

      <el-table-column :label="t('comment.contentColumn')" min-width="300">
        <template #default="{ row }">
          <div style="line-height: 1.6; display: flex; align-items: center; gap: 8px">
            <span>{{ row.content }}</span>
            <el-tag v-if="row.deleted_at" type="danger" size="small">
              {{ t('comment.deleted') }}
            </el-tag>
            <el-tag v-if="row.parent_id" type="info" size="small">
              {{ t('comment.subComment') }}
            </el-tag>
          </div>
        </template>
      </el-table-column>

      <el-table-column :label="t('comment.source')" width="220" align="center">
        <template #default="{ row }">
          <div style="display: flex; align-items: center; gap: 8px">
            <el-tag v-if="row.target.type !== 'article'" type="success" size="small">
              {{ getTargetTypeText(row.target.type) }}
            </el-tag>
            <el-tooltip :content="row.target.title" placement="top">
              <div
                style="
                  overflow: hidden;
                  text-overflow: ellipsis;
                  white-space: nowrap;
                  font-size: 12px;
                  flex: 1;
                "
              >
                {{ row.target.title }}
              </div>
            </el-tooltip>
          </div>
        </template>
      </el-table-column>

      <el-table-column :label="t('comment.createdAt')" width="180" align="center">
        <template #default="{ row }">
          {{ formatDateTime(row.created_at) }}
        </template>
      </el-table-column>

      <el-table-column :label="t('comment.statusColumn')" width="100" align="center">
        <template #default="{ row }">
          <el-switch
            v-model="row.status"
            :active-value="1"
            :inactive-value="0"
            inline-prompt
            :active-text="t('comment.visible')"
            :inactive-text="t('comment.hidden')"
            @change="handleStatusChange(row)"
          />
        </template>
      </el-table-column>

      <el-table-column :label="t('comment.pinned')" width="100" align="center">
        <template #default="{ row }">
          <el-switch
            v-model="row.is_pinned"
            :disabled="!!row.deleted_at"
            inline-prompt
            :active-text="t('comment.yes')"
            :inactive-text="t('comment.no')"
            @change="handlePinned(row)"
          />
        </template>
      </el-table-column>

      <el-table-column :label="t('comment.actionColumn')" width="180" align="center" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" link size="small" @click="openReplyDialog(row)">
            {{ t('comment.reply') }}
          </el-button>
          <el-button type="danger" link size="small" @click="handleDelete(row.id)">
            {{ t('comment.delete') }}
          </el-button>
        </template>
      </el-table-column>
    </common-list>

    <!-- 回复对话框 -->
    <el-dialog
      v-model="replyDialogVisible"
      :title="t('comment.replyTitle')"
      width="500px"
      destroy-on-close
    >
      <div v-if="replyingComment" class="reply-info">
        <div class="info-row">
          <span class="label">{{ t('comment.source') }}{{ t('common.colon') }}</span>
          <span class="value">
            <el-tag v-if="replyingComment.target.type !== 'article'" type="success" size="small">
              {{ getTargetTypeText(replyingComment.target.type) }}
            </el-tag>
            {{ replyingComment.target.title }}
          </span>
        </div>
        <div class="info-row">
          <span class="label">{{ t('comment.createdAt') }}{{ t('common.colon') }}</span>
          <span class="value">{{ formatDateTime(replyingComment.created_at) }}</span>
        </div>
        <el-divider style="margin: 12px 0" />
        <div class="reply-to">
          {{ t('comment.replyTo') }}
          <span class="nickname">{{ replyingComment.user.nickname }}</span
          >{{ t('common.colon') }}
        </div>
        <div class="original-content">{{ replyingComment.content }}</div>
      </div>
      <el-form :model="replyForm" label-width="80px" style="margin-top: 16px">
        <el-form-item :label="t('comment.replyContent')">
          <el-input
            v-model="replyForm.content"
            type="textarea"
            :rows="4"
            :placeholder="t('comment.replyContentPlaceholder')"
            show-word-limit
            maxlength="500"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="replyDialogVisible = false">{{ t('common.cancel') }}</el-button>
        <el-button type="primary" :loading="replying" @click="handleReply">
          {{ t('comment.submitReply') }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: 'Comments' });

import { ref, onMounted, computed, reactive } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { User } from '@element-plus/icons-vue';
import CommonList from '@/components/common/CommonList.vue';
import CommentFilter from './components/CommentFilter.vue';
import type { Comment, CommentListQuery } from '@/types/comment';
import {
  getComments,
  deleteComment,
  toggleCommentStatus,
  toggleCommentPinned,
  createComment,
} from '@/api/comment';
import { formatDateTime } from '@/utils/date';
import { t } from '@/utils/i18n';

const loading = ref(false);
const commentList = ref<Comment[]>([]);
const total = ref(0);
const showFilter = ref(false);
const queryParams = ref<CommentListQuery>({ page: 1, page_size: 20 });

// 快速筛选相关
const quickFilters = reactive({
  status: undefined as number | undefined,
  is_deleted: undefined as boolean | undefined,
});

/**
 * 计算当前应用的筛选条件数量
 */
const filterCount = computed(() => {
  let count = 0;
  if (queryParams.value.keyword) count++;
  if (queryParams.value.status !== undefined) count++;
  if (queryParams.value.is_deleted !== undefined) count++;
  if (queryParams.value.is_sub !== undefined) count++;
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
  quickFilters.status = queryParams.value.status;
  quickFilters.is_deleted = queryParams.value.is_deleted;
};

/**
 * 处理快速筛选变化
 */
const handleQuickFilterChange = () => {
  // 将快速筛选条件同步到查询参数
  queryParams.value.status = quickFilters.status;
  queryParams.value.is_deleted = quickFilters.is_deleted;
  // 重置到第一页并搜索
  queryParams.value.page = 1;
  fetchComments();
};

// 回复相关状态
const replyDialogVisible = ref(false);
const replying = ref(false);
const replyingComment = ref<Comment | null>(null);
const replyForm = ref({
  content: '',
});

const fetchComments = async () => {
  loading.value = true;
  try {
    const [result] = await Promise.all([
      getComments(queryParams.value),
      new Promise(resolve => setTimeout(resolve, 300)),
    ]);
    commentList.value = result.list;
    total.value = result.total;
  } catch {
    ElMessage.error(t('comment.fetchFailed'));
  } finally {
    loading.value = false;
  }
};

const handleStatusChange = async (comment: Comment) => {
  try {
    await toggleCommentStatus(comment.id);
  } catch (error) {
    comment.status = comment.status === 1 ? 0 : 1;
    if (error instanceof Error) {
      ElMessage.error(error.message);
    } else {
      ElMessage.error(t('comment.statusUpdateFailed'));
    }
  }
};

const handlePinned = async (comment: Comment) => {
  try {
    await toggleCommentPinned(comment.id);
  } catch (error) {
    comment.is_pinned = !comment.is_pinned;
    if (error instanceof Error) {
      ElMessage.error(error.message);
    } else {
      ElMessage.error(t('comment.pinFailed'));
    }
  }
};

const handleDelete = async (id: number) => {
  try {
    await ElMessageBox.confirm(t('comment.deleteConfirm'), t('comment.tipTitle'), {
      type: 'warning',
    });
    await deleteComment(id);
    fetchComments();
  } catch (error) {
    if (error !== 'cancel' && error instanceof Error) ElMessage.error(error.message);
  }
};

const openReplyDialog = (comment: Comment) => {
  replyingComment.value = comment;
  replyForm.value.content = '';
  replyDialogVisible.value = true;
};

const handleReply = async () => {
  if (!replyForm.value.content.trim()) {
    ElMessage.warning(t('comment.replyContentRequired'));
    return;
  }
  if (!replyingComment.value) {
    ElMessage.error(t('comment.commentInvalid'));
    return;
  }

  replying.value = true;
  try {
    await createComment({
      content: replyForm.value.content,
      target_type: replyingComment.value.target.type,
      target_key: replyingComment.value.target.key,
      parent_id: replyingComment.value.id,
    });
    replyDialogVisible.value = false;
    fetchComments();
  } catch (error) {
    if (error instanceof Error) {
      ElMessage.error(error.message);
    } else {
      ElMessage.error(t('comment.replyFailed'));
    }
  } finally {
    replying.value = false;
  }
};

// 获取目标类型显示文本
const getTargetTypeText = (type: string) => {
  const typeMap: Record<string, string> = {
    page: t('comment.targetPage'),
  };
  return typeMap[type] || type;
};

onMounted(() => {
  // 初始化快速筛选值（从 queryParams）
  syncQuickFiltersFromQueryParams();
  fetchComments();
});
</script>

<style scoped lang="scss">
.comment-list-page {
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

.comment-list-page > :deep(.filter-panel) {
  flex-shrink: 0;
}

.comment-list-page > :deep(.common-list) {
  flex: 1;
  min-height: 0;
}

.reply-info {
  padding: 12px;
  background-color: var(--el-fill-color-light);
  border-radius: 4px;
  border: 1px solid var(--el-border-color);

  .info-row {
    display: flex;
    align-items: center;
    margin-bottom: 8px;
    font-size: 13px;

    &:last-child {
      margin-bottom: 0;
    }

    .label {
      color: var(--el-text-color-secondary);
      flex-shrink: 0;
    }

    .value {
      color: var(--el-text-color-regular);
      display: flex;
      align-items: center;
      gap: 6px;
    }
  }

  .reply-to {
    font-size: 14px;
    color: var(--el-text-color-regular);
    margin-bottom: 8px;

    .nickname {
      color: var(--el-color-primary);
      font-weight: 500;
    }
  }

  .original-content {
    font-size: 13px;
    color: var(--el-text-color-secondary);
    line-height: 1.6;
    white-space: pre-wrap;
    word-wrap: break-word;
  }
}
</style>
