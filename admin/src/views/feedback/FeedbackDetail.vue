<template>
  <div class="feedback-detail-page">
    <el-card v-loading="loading">
      <template #header>
        <div class="card-header">
          <span class="title">{{ t('feedbackDetail.pageTitle') }} #{{ feedback?.ticket_no }}</span>
          <el-button @click="handleBack">{{ t('feedbackDetail.backToList') }}</el-button>
        </div>
      </template>

      <div v-if="feedback" class="feedback-detail">
        <!-- 基本信息 -->
        <el-descriptions :title="t('feedbackDetail.basicInfo')" :column="2" border>
          <el-descriptions-item :label="t('feedbackDetail.ticketNo')">
            {{ feedback.ticket_no }}
          </el-descriptions-item>

          <el-descriptions-item :label="t('feedbackDetail.reportUrl')">
            <a :href="feedback.report_url" target="_blank" class="url-link">
              {{ feedback.report_url }}
            </a>
          </el-descriptions-item>

          <el-descriptions-item :label="t('feedbackDetail.reportType')">
            <el-tag :type="getReportTypeTagType(feedback.report_type)">
              {{ getReportTypeLabel(feedback.report_type) }}
            </el-tag>
          </el-descriptions-item>

          <el-descriptions-item :label="t('feedbackDetail.status')">
            <el-tag :type="getStatusTagType(feedback.status)">
              {{ getStatusLabel(feedback.status) }}
            </el-tag>
          </el-descriptions-item>

          <el-descriptions-item :label="t('feedbackDetail.contactEmail')">
            {{ feedback.email || t('feedbackDetail.notFilled') }}
          </el-descriptions-item>

          <el-descriptions-item :label="t('feedbackDetail.ipAddress')">
            {{ feedback.ip }}
          </el-descriptions-item>

          <el-descriptions-item :label="t('feedbackDetail.feedbackTime')">
            {{ formatDate(feedback.feedback_time) }}
          </el-descriptions-item>

          <el-descriptions-item :label="t('feedbackDetail.replyTime')">
            {{
              feedback.reply_time ? formatDate(feedback.reply_time) : t('feedbackDetail.notReplied')
            }}
          </el-descriptions-item>
        </el-descriptions>

        <!-- 反馈内容 - 根据类型显示不同的字段 -->
        <div class="content-section">
          <h3 class="section-title">{{ t('feedbackDetail.contentTitle') }}</h3>
          <div class="content-box">
            <div v-if="feedback.form_content" class="form-content">
              <!-- 版权侵权内容投诉 -->
              <template v-if="feedback.report_type === 'copyright'">
                <div v-if="feedback.form_content.description" class="form-field">
                  <strong
                    >{{ t('feedbackDetail.infringementDescription')
                    }}{{ t('common.colon') }}</strong
                  >
                  <div class="field-value">
                    {{ feedback.form_content.description }}
                  </div>
                </div>

                <div class="form-field">
                  <strong
                    >{{ t('feedbackDetail.copyrightProofFiles') }}{{ t('common.colon') }}</strong
                  >
                  <div class="field-value">
                    <div
                      v-if="getCopyrightProofFiles(feedback.form_content).length"
                      class="attachment-list"
                    >
                      <div
                        v-for="(file, index) in getCopyrightProofFiles(feedback.form_content)"
                        :key="index"
                        class="attachment-item"
                      >
                        <el-link :href="file" target="_blank" type="primary">
                          <i class="el-icon-paperclip"></i>
                          {{ getFileName(file) }}
                        </el-link>
                      </div>
                    </div>
                    <span v-else class="empty-text">{{ t('feedbackDetail.notUploaded') }}</span>
                  </div>
                </div>

                <div class="form-field">
                  <strong
                    >{{ t('feedbackDetail.infringementProof') }}{{ t('common.colon') }}</strong
                  >
                  <div class="field-value">
                    <div
                      v-if="getCopyrightInfringementFiles(feedback.form_content).length"
                      class="attachment-list"
                    >
                      <div
                        v-for="(file, index) in getCopyrightInfringementFiles(
                          feedback.form_content
                        )"
                        :key="index"
                        class="attachment-item"
                      >
                        <el-link :href="file" target="_blank" type="primary">
                          <i class="el-icon-paperclip"></i>
                          {{ getFileName(file) }}
                        </el-link>
                      </div>
                    </div>
                    <span v-else class="empty-text">{{ t('feedbackDetail.notUploaded') }}</span>
                  </div>
                </div>
              </template>

              <!-- 不当内容举报投诉 -->
              <template v-else-if="feedback.report_type === 'inappropriate'">
                <div v-if="feedback.form_content.reason" class="form-field">
                  <strong>{{ t('feedbackDetail.complaintReason') }}{{ t('common.colon') }}</strong>
                  <div class="field-value">
                    {{ feedback.form_content.reason }}
                  </div>
                </div>

                <div v-if="feedback.form_content.description" class="form-field">
                  <strong>{{ t('feedbackDetail.complaintContent') }}{{ t('common.colon') }}</strong>
                  <div class="field-value">
                    {{ feedback.form_content.description }}
                  </div>
                </div>

                <div class="form-field">
                  <strong
                    >{{ t('feedbackDetail.evidenceScreenshots') }}{{ t('common.colon') }}</strong
                  >
                  <div class="field-value">
                    <div
                      v-if="feedback.form_content.attachmentFiles?.length"
                      class="attachment-list"
                    >
                      <div
                        v-for="(file, index) in feedback.form_content.attachmentFiles"
                        :key="index"
                        class="attachment-item"
                      >
                        <el-link :href="file" target="_blank" type="primary">
                          <i class="el-icon-paperclip"></i>
                          {{ getFileName(file) }}
                        </el-link>
                      </div>
                    </div>
                    <span v-else class="empty-text">{{ t('feedbackDetail.notUploaded') }}</span>
                  </div>
                </div>
              </template>

              <!-- 文章摘要问题反馈 -->
              <template v-else-if="feedback.report_type === 'summary'">
                <div v-if="feedback.form_content.reason" class="form-field">
                  <strong>{{ t('feedbackDetail.problemType') }}{{ t('common.colon') }}</strong>
                  <div class="field-value">
                    {{ feedback.form_content.reason }}
                  </div>
                </div>

                <div v-if="feedback.form_content.description" class="form-field">
                  <strong>{{ t('feedbackDetail.feedbackContent') }}{{ t('common.colon') }}</strong>
                  <div class="field-value">
                    {{ feedback.form_content.description }}
                  </div>
                </div>

                <div class="form-field">
                  <strong
                    >{{ t('feedbackDetail.relatedScreenshots') }}{{ t('common.colon') }}</strong
                  >
                  <div class="field-value">
                    <div
                      v-if="feedback.form_content.attachmentFiles?.length"
                      class="attachment-list"
                    >
                      <div
                        v-for="(file, index) in feedback.form_content.attachmentFiles"
                        :key="index"
                        class="attachment-item"
                      >
                        <el-link :href="file" target="_blank" type="primary">
                          <i class="el-icon-paperclip"></i>
                          {{ getFileName(file) }}
                        </el-link>
                      </div>
                    </div>
                    <span v-else class="empty-text">{{ t('feedbackDetail.notUploaded') }}</span>
                  </div>
                </div>
              </template>

              <!-- 功能建议优化反馈 -->
              <template v-else-if="feedback.report_type === 'suggestion'">
                <div v-if="feedback.form_content.description" class="form-field">
                  <strong
                    >{{ t('feedbackDetail.featureDescription') }}{{ t('common.colon') }}</strong
                  >
                  <div class="field-value">
                    {{ feedback.form_content.description }}
                  </div>
                </div>

                <div v-if="feedback.form_content.reason" class="form-field">
                  <strong>{{ t('feedbackDetail.useCase') }}{{ t('common.colon') }}</strong>
                  <div class="field-value">
                    {{ feedback.form_content.reason }}
                  </div>
                </div>

                <div class="form-field">
                  <strong
                    >{{ t('feedbackDetail.relatedAttachments') }}{{ t('common.colon') }}</strong
                  >
                  <div class="field-value">
                    <div
                      v-if="feedback.form_content.attachmentFiles?.length"
                      class="attachment-list"
                    >
                      <div
                        v-for="(file, index) in feedback.form_content.attachmentFiles"
                        :key="index"
                        class="attachment-item"
                      >
                        <el-link :href="file" target="_blank" type="primary">
                          <i class="el-icon-paperclip"></i>
                          {{ getFileName(file) }}
                        </el-link>
                      </div>
                    </div>
                    <span v-else class="empty-text">{{ t('feedbackDetail.notUploaded') }}</span>
                  </div>
                </div>
              </template>

              <!-- 未知类型的通用显示 -->
              <template v-else>
                <div v-if="feedback.form_content.description" class="form-field">
                  <strong
                    >{{ t('feedbackDetail.detailedDescription') }}{{ t('common.colon') }}</strong
                  >
                  <div class="field-value">
                    {{ feedback.form_content.description }}
                  </div>
                </div>

                <div v-if="feedback.form_content.reason" class="form-field">
                  <strong>{{ t('feedbackDetail.reasonOrType') }}{{ t('common.colon') }}</strong>
                  <div class="field-value">
                    {{ feedback.form_content.reason }}
                  </div>
                </div>

                <div v-if="feedback.form_content.attachmentFiles?.length" class="form-field">
                  <strong>{{ t('feedbackDetail.attachmentFiles') }}{{ t('common.colon') }}</strong>
                  <div class="field-value">
                    <div class="attachment-list">
                      <div
                        v-for="(file, index) in feedback.form_content.attachmentFiles"
                        :key="index"
                        class="attachment-item"
                      >
                        <el-link :href="file" target="_blank" type="primary">
                          <i class="el-icon-paperclip"></i>
                          {{ getFileName(file) }}
                        </el-link>
                      </div>
                    </div>
                  </div>
                </div>
              </template>
            </div>
            <div v-else class="empty-content">{{ t('feedbackDetail.noContent') }}</div>
          </div>
        </div>

        <!-- 管理员回复 -->
        <div class="content-section">
          <h3 class="section-title">{{ t('feedbackDetail.adminReply') }}</h3>
          <div class="content-box" v-if="feedback.admin_reply">
            <pre>{{ feedback.admin_reply }}</pre>
          </div>
          <el-empty v-else :description="t('feedbackDetail.noReply')" :image-size="80" />
        </div>

        <!-- 处理表单 -->
        <el-divider />

        <div class="process-section">
          <h3 class="section-title">{{ t('feedbackDetail.processFeedback') }}</h3>
          <el-form :model="form" label-width="100px" @submit.prevent="handleSubmit">
            <el-form-item :label="t('feedbackDetail.status')">
              <el-radio-group v-model="form.status">
                <el-radio-button label="resolved">{{
                  t('feedbackDetail.statusResolved')
                }}</el-radio-button>
                <el-radio-button label="closed">{{
                  t('feedbackDetail.statusClosed')
                }}</el-radio-button>
              </el-radio-group>
            </el-form-item>

            <el-form-item :label="t('feedbackDetail.adminReply')">
              <el-input
                v-model="form.admin_reply"
                type="textarea"
                :rows="8"
                :placeholder="t('feedbackDetail.replyPlaceholder')"
              />
            </el-form-item>

            <el-form-item>
              <el-button type="primary" @click="handleSubmit" :loading="submitting">
                {{ t('feedbackDetail.save') }}
              </el-button>
            </el-form-item>
          </el-form>
        </div>

        <!-- 技术信息 -->
        <el-divider />
        <div class="content-section">
          <h3 class="section-title">{{ t('feedbackDetail.techInfo') }}</h3>
          <div class="content-box tech-info">
            <div><strong>User Agent:</strong></div>
            <div>{{ feedback.user_agent }}</div>
          </div>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { getFeedbackDetail, updateFeedback } from '@/api/feedback';
import type { Feedback, FeedbackStatus, ReportType } from '@/types/feedback';
import { formatDate } from '@/utils/date';
import { t } from '@/utils/i18n';

const route = useRoute();
const router = useRouter();
const loading = ref(false);
const submitting = ref(false);
const feedbackId = ref(Number(route.params.id));
const feedback = ref<Feedback | null>(null);
const form = ref<{
  status: FeedbackStatus;
  admin_reply: string;
}>({
  status: 'resolved',
  admin_reply: '',
});

/**
 * 获取反馈详情
 */
const fetchDetail = async () => {
  loading.value = true;
  try {
    const res = await getFeedbackDetail(feedbackId.value);
    feedback.value = res;
  } catch (_error) {
    ElMessage.error(t('feedbackDetail.fetchFailed'));
    handleBack();
  } finally {
    loading.value = false;
  }
};

/**
 * 提交更新
 */
const handleSubmit = async () => {
  submitting.value = true;
  try {
    await updateFeedback(feedbackId.value, form.value);
    ElMessage.success(t('feedbackDetail.updateSuccess'));
    // 清空表单
    form.value.status = 'resolved';
    form.value.admin_reply = '';
    // 刷新详情
    await fetchDetail();
  } catch (_error) {
    ElMessage.error(t('feedbackDetail.updateFailed'));
  } finally {
    submitting.value = false;
  }
};

const handleBack = () => {
  router.push('/feedback');
};

const getReportTypeLabel = (reportType: ReportType) => {
  const labels: Record<string, string> = {
    copyright: t('feedbackDetail.reportTypeCopyright'),
    inappropriate: t('feedbackDetail.reportTypeInappropriate'),
    summary: t('feedbackDetail.reportTypeSummary'),
    suggestion: t('feedbackDetail.reportTypeSuggestion'),
  };
  return labels[reportType] || reportType;
};

// Element Plus 标签类型
type TagType = 'success' | 'warning' | 'danger' | 'info';

const getReportTypeTagType = (reportType: ReportType): TagType => {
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
    pending: t('feedbackDetail.statusPending'),
    resolved: t('feedbackDetail.statusResolved'),
    closed: t('feedbackDetail.statusClosed'),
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

/**
 * 从URL中提取文件名
 */
const getFileName = (url: string) => {
  if (!url) return t('feedbackDetail.unnamedFile');
  try {
    const parts = url.split('/');
    const fileName = parts[parts.length - 1];
    return fileName ? decodeURIComponent(fileName) : t('feedbackDetail.unnamedFile');
  } catch {
    return url;
  }
};

/**
 * 获取版权侵权的权利人证明文件
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const getCopyrightProofFiles = (content: any) => {
  if (!content.attachmentFiles?.length) return [];

  try {
    const meta = JSON.parse(content.reason || '{}');
    const proofCount = meta.proofCount || 0;
    return content.attachmentFiles.slice(0, proofCount);
  } catch {
    // 如果解析失败，默认前一半是权利人证明
    const half = Math.ceil(content.attachmentFiles.length / 2);
    return content.attachmentFiles.slice(0, half);
  }
};

/**
 * 获取版权侵权的侵权内容证明文件
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const getCopyrightInfringementFiles = (content: any) => {
  if (!content.attachmentFiles?.length) return [];

  try {
    const meta = JSON.parse(content.reason || '{}');
    const proofCount = meta.proofCount || 0;
    return content.attachmentFiles.slice(proofCount);
  } catch {
    // 如果解析失败，默认后一半是侵权证据
    const half = Math.ceil(content.attachmentFiles.length / 2);
    return content.attachmentFiles.slice(half);
  }
};

onMounted(() => {
  fetchDetail();
});
</script>

<style scoped lang="scss">
.feedback-detail-page {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .title {
      font-size: 18px;
      font-weight: 600;
      color: var(--el-text-color-primary);
    }
  }

  .feedback-detail {
    .content-section {
      margin-top: 24px;

      .section-title {
        font-size: 16px;
        font-weight: 600;
        color: var(--el-text-color-primary);
        margin-bottom: 12px;
      }

      .content-box {
        padding: 16px;
        background-color: var(--el-fill-color-light);
        border-radius: 4px;
        border: 1px solid var(--el-border-color);

        pre {
          margin: 0;
          font-family: inherit;
          white-space: pre-wrap;
          word-wrap: break-word;
          line-height: 1.6;
          color: var(--el-text-color-regular);
        }

        .form-content {
          .form-field {
            margin-bottom: 16px;

            &:last-child {
              margin-bottom: 0;
            }

            strong {
              color: var(--el-text-color-primary);
              display: block;
              margin-bottom: 8px;
              font-size: 14px;
            }

            .field-value {
              color: var(--el-text-color-regular);
              line-height: 1.6;

              .empty-text {
                color: var(--el-text-color-secondary);
                font-style: italic;
              }

              .attachment-list {
                display: flex;
                flex-direction: column;
                gap: 8px;
              }

              .attachment-item {
                .el-link {
                  display: inline-flex;
                  align-items: center;
                  gap: 4px;
                }
              }
            }
          }
        }

        .empty-content {
          color: var(--el-text-color-secondary);
          text-align: center;
          font-style: italic;
        }
      }
    }

    .url-link {
      color: #409eff;
      text-decoration: none;

      &:hover {
        text-decoration: underline;
      }
    }

    .tech-info {
      .field-value {
        margin-top: 8px;
        font-family: monospace;
        font-size: 12px;
        color: var(--el-text-color-regular);
        word-break: break-all;
      }
    }

    .process-section {
      margin-top: 24px;

      .section-title {
        font-size: 16px;
        font-weight: 600;
        color: var(--el-text-color-primary);
        margin-bottom: 16px;
      }
    }
  }
}
</style>
