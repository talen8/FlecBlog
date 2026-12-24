<script setup lang="ts">
import type { SubmitFeedbackParams, ReportType, Feedback } from '~~/types';

const { validate, upload } = useUpload();

interface Emits {
  (e: 'success'): void;
}

const emit = defineEmits<Emits>();
const toast = useToast();
const { submit, queryByTicket } = useFeedback();

// 提交成功状态
const submitSuccess = ref(false);
const submittedTicketNo = ref('');

// 工单查询对话框
const showQueryDialog = ref(false);
const queryTicketNo = ref('');
const queryLoading = ref(false);
const queryResult = ref<Feedback | null>(null);
const queryError = ref('');

// 表单数据
const formData = reactive({
  reportUrl: '',
  reportType: '' as ReportType | '',
  email: '',
  // 版权投诉 - 侵权说明
  copyrightDescription: '',
  // 不当内容投诉 - 投诉内容
  inappropriateDescription: '',
  // 摘要问题反馈 - 反馈内容
  summaryDescription: '',
  // 功能建议反馈 - 功能描述
  suggestionDescription: '',
  // 功能建议反馈 - 使用场景
  suggestionReason: '',
  // 版权投诉 - 权利人证明
  copyrightProofFiles: [] as File[],
  // 版权投诉 - 侵权内容证明
  copyrightInfringementFiles: [] as File[],
  // 不当内容 - 证据截图
  inappropriateEvidenceFiles: [] as File[],
  // 摘要问题 - 相关截图
  summaryScreenshotFiles: [] as File[],
  // 功能建议 - 相关附件
  suggestionAttachmentFiles: [] as File[],
  // 不适当内容投诉的多选原因
  inappropriateReasons: [] as string[],
  // 摘要问题类型
  summaryIssueType: '',
});

// 行内校验
const submitted = ref(false);
const errors = computed<Record<string, string>>(() => {
  if (!submitted.value) return {};
  const required = $t('form.fieldRequired');
  const e: Record<string, string> = {};
  if (!formData.reportUrl.trim()) e.reportUrl = required;
  if (!formData.reportType) e.reportType = required;
  if (formData.email.trim() && !isValidEmail(formData.email)) e.email = $t('form.invalidEmail');

  if (formData.reportType === 'copyright') {
    if (!formData.copyrightDescription.trim()) e.copyrightDescription = required;
  } else if (formData.reportType === 'inappropriate') {
    if (formData.inappropriateReasons.length === 0) e.inappropriateReasons = required;
    if (!formData.inappropriateDescription.trim()) e.inappropriateDescription = required;
  } else if (formData.reportType === 'summary') {
    if (!formData.summaryIssueType) e.summaryIssueType = required;
    if (!formData.summaryDescription.trim()) e.summaryDescription = required;
  } else if (formData.reportType === 'suggestion') {
    if (!formData.suggestionDescription.trim()) e.suggestionDescription = required;
    if (!formData.suggestionReason.trim()) e.suggestionReason = required;
  }
  return e;
});

// 提交状态
const submitting = ref(false);

// 反馈类型选项
const feedbackTypes = [
  { value: 'copyright', label: $t('feedback.copyrightType') },
  { value: 'inappropriate', label: $t('feedback.inappropriateType') },
  { value: 'summary', label: $t('feedback.summaryType') },
  { value: 'suggestion', label: $t('feedback.suggestionType') },
];

// 不适合内容的投诉原因选项
const inappropriateReasons = [
  $t('feedback.reasonFraud'),
  $t('feedback.reasonPorn'),
  $t('feedback.reasonDefamation'),
  $t('feedback.reasonMisinformation'),
  $t('feedback.reasonCrime'),
  $t('feedback.reasonHarassment'),
  $t('feedback.reasonInducement'),
  $t('feedback.reasonImpersonation'),
  $t('feedback.reasonMarketing'),
  $t('feedback.reasonPrivacy'),
];

// 文章摘要问题类型
const summaryIssueTypes = [$t('feedback.aiReasonMalicious'), $t('feedback.aiReasonMismatch')];

// 文件上传引用 - 每个上传器独立的ref
const copyrightProofInputRef = ref<HTMLInputElement>();
const copyrightInfringementInputRef = ref<HTMLInputElement>();
const inappropriateEvidenceInputRef = ref<HTMLInputElement>();
const summaryScreenshotInputRef = ref<HTMLInputElement>();
const suggestionAttachmentInputRef = ref<HTMLInputElement>();

// 文件数组映射
type FileArrayKey =
  | 'copyrightProofFiles'
  | 'copyrightInfringementFiles'
  | 'inappropriateEvidenceFiles'
  | 'summaryScreenshotFiles'
  | 'suggestionAttachmentFiles';

const fileArrayMap: Record<string, FileArrayKey> = {
  copyrightProof: 'copyrightProofFiles',
  copyrightInfringement: 'copyrightInfringementFiles',
  inappropriateEvidence: 'inappropriateEvidenceFiles',
  summaryScreenshot: 'summaryScreenshotFiles',
  suggestionAttachment: 'suggestionAttachmentFiles',
};

// 处理文件选择
const handleFileUpload = (event: Event, targetKey: keyof typeof fileArrayMap) => {
  const target = event.target as HTMLInputElement;
  const files = Array.from(target.files || []);

  if (files.length === 0) return;

  // 验证每个文件
  const validFiles: File[] = [];
  for (const file of files) {
    const validationError = validate(file, 'feedback');
    if (validationError) {
      toast.warning(validationError);
      continue;
    }
    validFiles.push(file);
  }

  if (validFiles.length > 0) {
    const arrayKey = fileArrayMap[targetKey] as FileArrayKey;
    formData[arrayKey] = [...formData[arrayKey], ...validFiles];
  }

  // 清空input以允许重复选择同一文件
  target.value = '';
};

// 移除文件
const removeFile = (index: number, targetKey: keyof typeof fileArrayMap) => {
  const arrayKey = fileArrayMap[targetKey] as FileArrayKey;
  formData[arrayKey].splice(index, 1);
};

// 验证表单
const validateForm = (): boolean => {
  submitted.value = true;
  return Object.keys(errors.value).length === 0;
};

// 上传所有文件并返回URL数组
const uploadFiles = async (files: File[]): Promise<string[]> => {
  if (files.length === 0) return [];

  const uploadPromises = files.map(file => upload(file, 'feedback'));
  const uploadResults = await Promise.all(uploadPromises);
  return uploadResults.map(result => result.file_url);
};

// 提交表单
const handleSubmit = async () => {
  if (!validateForm()) return;

  submitting.value = true;
  try {
    // 收集当前类型的文件并上传
    let allFiles: File[] = [];
    let description = '';
    let reason = '';

    switch (formData.reportType) {
      case 'copyright':
        allFiles = [...formData.copyrightProofFiles, ...formData.copyrightInfringementFiles];
        description = formData.copyrightDescription;
        // 版权侵权需要记录文件分组信息，存在reason字段
        reason = JSON.stringify({
          proofCount: formData.copyrightProofFiles.length,
          infringementCount: formData.copyrightInfringementFiles.length,
        });
        break;
      case 'inappropriate':
        allFiles = [...formData.inappropriateEvidenceFiles];
        description = formData.inappropriateDescription;
        reason = formData.inappropriateReasons.join(', ');
        break;
      case 'summary':
        allFiles = [...formData.summaryScreenshotFiles];
        description = formData.summaryDescription;
        reason = formData.summaryIssueType;
        break;
      case 'suggestion':
        allFiles = [...formData.suggestionAttachmentFiles];
        description = formData.suggestionDescription;
        reason = formData.suggestionReason;
        break;
    }

    const attachmentUrls = await uploadFiles(allFiles);

    const submitData: SubmitFeedbackParams = {
      reportUrl: formData.reportUrl,
      reportType: formData.reportType as ReportType,
      email: formData.email || undefined,
      description: description || '-', // 版权投诉没有描述字段，用占位符
      reason: reason || undefined,
      attachmentFiles: attachmentUrls.length > 0 ? attachmentUrls : undefined,
    };

    const result = await submit(submitData);
    submittedTicketNo.value = result.ticket_no;
    submitSuccess.value = true;
    resetForm();
    emit('success');
  } catch (error: unknown) {
    toast.error((error as Error).message);
  } finally {
    submitting.value = false;
  }
};

// 重置表单
const resetForm = () => {
  formData.reportUrl = '';
  formData.reportType = '' as ReportType | '';
  formData.email = '';
  formData.copyrightDescription = '';
  formData.inappropriateDescription = '';
  formData.summaryDescription = '';
  formData.suggestionDescription = '';
  formData.suggestionReason = '';
  formData.copyrightProofFiles = [];
  formData.copyrightInfringementFiles = [];
  formData.inappropriateEvidenceFiles = [];
  formData.summaryScreenshotFiles = [];
  formData.suggestionAttachmentFiles = [];
  formData.inappropriateReasons = [];
  formData.summaryIssueType = '';
  submitted.value = false;
};

// 处理不适合内容原因的选择
const toggleReason = (reason: string) => {
  const index = formData.inappropriateReasons.indexOf(reason);
  if (index > -1) {
    formData.inappropriateReasons.splice(index, 1);
  } else {
    formData.inappropriateReasons.push(reason);
  }
};

// 返回表单
const backToForm = () => {
  submitSuccess.value = false;
  submittedTicketNo.value = '';
};

// 打开工单查询对话框
const openQueryDialog = () => {
  showQueryDialog.value = true;
  queryTicketNo.value = '';
  queryResult.value = null;
  queryError.value = '';
};

// 关闭工单查询对话框
const closeQueryDialog = () => {
  showQueryDialog.value = false;
  queryTicketNo.value = '';
  queryResult.value = null;
};

// 查询工单
const handleQueryTicket = async () => {
  const ticketNo = queryTicketNo.value.trim();
  if (!ticketNo) {
    queryError.value = $t('feedback.enterTicket');
    return;
  }
  queryError.value = '';

  queryLoading.value = true;
  try {
    queryResult.value = await queryByTicket(ticketNo);
  } catch (error: unknown) {
    queryError.value = (error as Error).message;
    queryResult.value = null;
  } finally {
    queryLoading.value = false;
  }
};

// 获取状态标签文本
const getStatusLabel = (status: string) => {
  const labels: Record<string, string> = {
    pending: $t('common.pending'),
    resolved: $t('common.resolved'),
    closed: $t('common.closed'),
  };
  return labels[status] || status;
};
</script>

<template>
  <div class="feedback-form">
    <!-- 成功状态 -->
    <div v-if="submitSuccess" class="success-state">
      <div class="success-icon">
        <i class="ri-checkbox-circle-fill" />
      </div>
      <h3 class="success-title">{{ $t('feedback.submitSuccess') }}</h3>
      <div class="ticket-no">{{ submittedTicketNo }}</div>
      <p class="success-notice">{{ $t('feedback.keepTicket') }}</p>
      <button type="button" class="back-btn" @click="backToForm">
        <i class="ri-arrow-left-line" />
        {{ $t('common.back') }}
      </button>
    </div>

    <!-- 表单 -->
    <form v-else @submit.prevent="handleSubmit">
      <!-- 01 反馈的地址 -->
      <div class="form-group">
        <label class="label required">
          <span class="number">*01</span>
          {{ $t('feedback.reportUrlLabel') }}
        </label>
        <input
          v-model="formData.reportUrl"
          type="url"
          class="input"
          :placeholder="$t('feedback.reportUrlPlaceholder')"
          :disabled="submitting"
        />
        <p v-if="errors.reportUrl" class="field-error">{{ errors.reportUrl }}</p>
      </div>

      <!-- 02 反馈类型 -->
      <div class="form-group">
        <label class="label required">
          <span class="number">*02</span>
          {{ $t('feedback.typeLabel') }}
        </label>
        <div class="radio-group">
          <label
            v-for="option in feedbackTypes"
            :key="option.value"
            class="radio-item"
            :class="{ active: formData.reportType === option.value }"
          >
            <input
              v-model="formData.reportType"
              type="radio"
              :value="option.value"
              :disabled="submitting"
            />
            <span class="radio-label">{{ option.label }}</span>
          </label>
        </div>
        <p v-if="errors.reportType" class="field-error">{{ errors.reportType }}</p>
      </div>

      <!-- 03 联系邮箱（可选） -->
      <div class="form-group">
        <label class="label">
          <span class="number">03</span>
          {{ $t('feedback.contactEmailLabel') }}
        </label>
        <div class="info-text">{{ $t('feedback.emailHint') }}</div>
        <input
          v-model="formData.email"
          type="email"
          class="input"
          :placeholder="$t('form.enterEmailAddress')"
          :disabled="submitting"
        />
        <p v-if="errors.email" class="field-error">{{ errors.email }}</p>
      </div>

      <!-- 内容版权侵权投诉 -->
      <template v-if="formData.reportType === 'copyright'">
        <div class="form-group">
          <label class="label required">
            <span class="number">*04</span>
            {{ $t('feedback.infringementLabel') }}
          </label>
          <textarea
            v-model="formData.copyrightDescription"
            class="textarea"
            :placeholder="$t('feedback.infringementPlaceholder')"
            rows="6"
            :disabled="submitting"
          />
          <p v-if="errors.copyrightDescription" class="field-error">
            {{ errors.copyrightDescription }}
          </p>
        </div>

        <div class="form-group">
          <label class="label required">
            <span class="number">*05</span>
            {{ $t('feedback.rightsOwnerLabel') }}
          </label>
          <div class="info-text">
            {{ $t('feedback.rightsProofHint') }}
          </div>
          <div class="file-upload-section">
            <input
              ref="copyrightProofInputRef"
              type="file"
              multiple
              accept="image/*,.pdf,.doc,.docx"
              style="display: none"
              @change="handleFileUpload($event, 'copyrightProof')"
            />
            <div class="upload-area" @click="copyrightProofInputRef?.click()">
              <i class="ri-add-line" />
              <span>{{ $t('common.clickSelect') }}<br />{{ $t('common.imageOrFile') }}</span>
            </div>
          </div>
          <!-- 文件列表 -->
          <div v-if="formData.copyrightProofFiles.length > 0" class="uploaded-files-inline">
            <div class="file-list">
              <div
                v-for="(file, index) in formData.copyrightProofFiles"
                :key="index"
                class="file-item"
              >
                <i class="ri-file-line" />
                <span class="file-name">{{ file.name }}</span>
                <button
                  type="button"
                  class="remove-btn"
                  @click="removeFile(index, 'copyrightProof')"
                >
                  <i class="ri-close-line" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div class="form-group">
          <label class="label required">
            <span class="number">*06</span>
            {{ $t('feedback.infringingContentLabel') }}
          </label>
          <div class="info-text">{{ $t('feedback.comparisonHint') }}</div>
          <div class="file-upload-section">
            <input
              ref="copyrightInfringementInputRef"
              type="file"
              multiple
              accept="image/*,.pdf,.doc,.docx"
              style="display: none"
              @change="handleFileUpload($event, 'copyrightInfringement')"
            />
            <div class="upload-area" @click="copyrightInfringementInputRef?.click()">
              <i class="ri-add-line" />
              <span>{{ $t('common.clickSelect') }}<br />{{ $t('common.imageOrFile') }}</span>
            </div>
          </div>
          <!-- 文件列表 -->
          <div v-if="formData.copyrightInfringementFiles.length > 0" class="uploaded-files-inline">
            <div class="file-list">
              <div
                v-for="(file, index) in formData.copyrightInfringementFiles"
                :key="index"
                class="file-item"
              >
                <i class="ri-file-line" />
                <span class="file-name">{{ file.name }}</span>
                <button
                  type="button"
                  class="remove-btn"
                  @click="removeFile(index, 'copyrightInfringement')"
                >
                  <i class="ri-close-line" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </template>

      <!-- 不适合的内容投诉 -->
      <template v-if="formData.reportType === 'inappropriate'">
        <div class="form-group">
          <label class="label required">
            <span class="number">*04</span>
            {{ $t('feedback.reasonLabel') }}
          </label>
          <div class="checkbox-group">
            <label v-for="reason in inappropriateReasons" :key="reason" class="checkbox-item">
              <input
                type="checkbox"
                :checked="formData.inappropriateReasons.includes(reason)"
                :disabled="submitting"
                @change="toggleReason(reason)"
              />
              <span class="checkbox-label">{{ reason }}</span>
            </label>
          </div>
          <p v-if="errors.inappropriateReasons" class="field-error">
            {{ errors.inappropriateReasons }}
          </p>
        </div>

        <div class="form-group">
          <label class="label required">
            <span class="number">*05</span>
            {{ $t('feedback.complaintLabel') }}
          </label>
          <textarea
            v-model="formData.inappropriateDescription"
            class="textarea"
            :placeholder="$t('form.pleaseEnter')"
            rows="6"
            :disabled="submitting"
          />
          <p v-if="errors.inappropriateDescription" class="field-error">
            {{ errors.inappropriateDescription }}
          </p>
        </div>

        <div class="form-group">
          <label class="label">
            <span class="number">06</span>
            {{ $t('feedback.evidenceLabel') }}
          </label>
          <div class="file-upload-section">
            <input
              ref="inappropriateEvidenceInputRef"
              type="file"
              multiple
              accept="image/*,.pdf,.doc,.docx"
              style="display: none"
              @change="handleFileUpload($event, 'inappropriateEvidence')"
            />
            <div class="upload-area" @click="inappropriateEvidenceInputRef?.click()">
              <i class="ri-add-line" />
              <span>{{ $t('common.clickSelect') }}<br />{{ $t('common.imageOrFile') }}</span>
            </div>
          </div>
          <!-- 文件列表 -->
          <div v-if="formData.inappropriateEvidenceFiles.length > 0" class="uploaded-files-inline">
            <div class="file-list">
              <div
                v-for="(file, index) in formData.inappropriateEvidenceFiles"
                :key="index"
                class="file-item"
              >
                <i class="ri-file-line" />
                <span class="file-name">{{ file.name }}</span>
                <button
                  type="button"
                  class="remove-btn"
                  @click="removeFile(index, 'inappropriateEvidence')"
                >
                  <i class="ri-close-line" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </template>

      <!-- 文章摘要问题反馈 -->
      <template v-if="formData.reportType === 'summary'">
        <div class="form-group">
          <label class="label required">
            <span class="number">*04</span>
            {{ $t('feedback.summaryType') }}
          </label>
          <div class="info-text">
            {{ $t('feedback.aiSummaryHint') }}
          </div>
          <div class="radio-group">
            <label
              v-for="issueType in summaryIssueTypes"
              :key="issueType"
              class="radio-item"
              :class="{ active: formData.summaryIssueType === issueType }"
            >
              <input
                v-model="formData.summaryIssueType"
                type="radio"
                :value="issueType"
                :disabled="submitting"
              />
              <span class="radio-label">{{ issueType }}</span>
            </label>
          </div>
          <p v-if="errors.summaryIssueType" class="field-error">{{ errors.summaryIssueType }}</p>
        </div>

        <div class="form-group">
          <label class="label required">
            <span class="number">*05</span>
            {{ $t('feedback.contentLabel') }}
          </label>
          <textarea
            v-model="formData.summaryDescription"
            class="textarea"
            :placeholder="$t('form.pleaseEnter')"
            rows="6"
            :disabled="submitting"
          />
          <p v-if="errors.summaryDescription" class="field-error">
            {{ errors.summaryDescription }}
          </p>
        </div>

        <div class="form-group">
          <label class="label">
            <span class="number">06</span>
            {{ $t('feedback.screenshotLabel') }}
          </label>
          <div class="file-upload-section">
            <input
              ref="summaryScreenshotInputRef"
              type="file"
              multiple
              accept="image/*,.pdf,.doc,.docx"
              style="display: none"
              @change="handleFileUpload($event, 'summaryScreenshot')"
            />
            <div class="upload-area" @click="summaryScreenshotInputRef?.click()">
              <i class="ri-add-line" />
              <span>{{ $t('common.clickSelect') }}<br />{{ $t('common.imageOrFile') }}</span>
            </div>
          </div>
          <!-- 文件列表 -->
          <div v-if="formData.summaryScreenshotFiles.length > 0" class="uploaded-files-inline">
            <div class="file-list">
              <div
                v-for="(file, index) in formData.summaryScreenshotFiles"
                :key="index"
                class="file-item"
              >
                <i class="ri-file-line" />
                <span class="file-name">{{ file.name }}</span>
                <button
                  type="button"
                  class="remove-btn"
                  @click="removeFile(index, 'summaryScreenshot')"
                >
                  <i class="ri-close-line" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </template>

      <!-- 功能建议反馈 -->
      <template v-if="formData.reportType === 'suggestion'">
        <div class="form-group">
          <label class="label required">
            <span class="number">*04</span>
            {{ $t('feedback.featureLabel') }}
          </label>
          <textarea
            v-model="formData.suggestionDescription"
            class="textarea"
            :placeholder="$t('feedback.featurePlaceholder')"
            rows="4"
            :disabled="submitting"
          />
          <p v-if="errors.suggestionDescription" class="field-error">
            {{ errors.suggestionDescription }}
          </p>
        </div>

        <div class="form-group">
          <label class="label required">
            <span class="number">*05</span>
            {{ $t('feedback.useCaseLabel') }}
          </label>
          <textarea
            v-model="formData.suggestionReason"
            class="textarea"
            :placeholder="$t('feedback.useCasePlaceholder')"
            rows="4"
            :disabled="submitting"
          />
          <p v-if="errors.suggestionReason" class="field-error">{{ errors.suggestionReason }}</p>
        </div>

        <div class="form-group">
          <label class="label">
            <span class="number">06</span>
            {{ $t('feedback.attachmentLabel') }}
          </label>
          <div class="info-text">{{ $t('feedback.uploadHint') }}</div>
          <div class="file-upload-section">
            <input
              ref="suggestionAttachmentInputRef"
              type="file"
              multiple
              accept="image/*,.pdf,.doc,.docx"
              style="display: none"
              @change="handleFileUpload($event, 'suggestionAttachment')"
            />
            <div class="upload-area" @click="suggestionAttachmentInputRef?.click()">
              <i class="ri-add-line" />
              <span>{{ $t('common.clickSelect') }}<br />{{ $t('common.imageOrFile') }}</span>
            </div>
          </div>
          <!-- 文件列表 -->
          <div v-if="formData.suggestionAttachmentFiles.length > 0" class="uploaded-files-inline">
            <div class="file-list">
              <div
                v-for="(file, index) in formData.suggestionAttachmentFiles"
                :key="index"
                class="file-item"
              >
                <i class="ri-file-line" />
                <span class="file-name">{{ file.name }}</span>
                <button
                  type="button"
                  class="remove-btn"
                  @click="removeFile(index, 'suggestionAttachment')"
                >
                  <i class="ri-close-line" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </template>

      <!-- 提交按钮 -->
      <div class="form-actions">
        <button type="submit" class="submit-btn" :disabled="submitting">
          <i class="ri-send-plane-fill" :class="{ 'ri-loader-4-line ri-spin': submitting }" />
          {{ submitting ? $t('common.submitting') : $t('feedback.submitFeedback') }}
        </button>
        <button type="button" class="query-btn" @click="openQueryDialog">
          <i class="ri-search-line" />
          {{ $t('feedback.ticketQuery') }}
        </button>
      </div>
    </form>

    <!-- 工单查询对话框 -->
    <div v-if="showQueryDialog" class="dialog-overlay" @click.self="closeQueryDialog">
      <div class="dialog-content">
        <div class="dialog-header">
          <h3>{{ $t('feedback.ticketQuery') }}</h3>
          <button class="close-btn" @click="closeQueryDialog">
            <i class="ri-close-line" />
          </button>
        </div>

        <div class="dialog-body">
          <div class="query-input-group">
            <input
              v-model="queryTicketNo"
              type="text"
              class="query-input"
              :placeholder="$t('feedback.ticketNoPlaceholder')"
              @keyup.enter="handleQueryTicket"
              @input="queryError = ''"
            />
            <button
              type="button"
              class="query-search-btn"
              :disabled="queryLoading"
              @click="handleQueryTicket"
            >
              <i class="ri-search-line" :class="{ 'ri-loader-4-line ri-spin': queryLoading }" />
              {{ queryLoading ? $t('common.querying') : $t('common.query') }}
            </button>
          </div>
          <p v-if="queryError" class="field-error">{{ queryError }}</p>

          <!-- 查询结果 -->
          <div v-if="queryResult" class="query-result">
            <div class="result-header">
              <span class="result-ticket"
                >{{ $t('feedback.ticketNumber') }} {{ queryResult.ticket_no }}</span
              >
              <span class="result-status" :class="`status-${queryResult.status}`">
                {{ getStatusLabel(queryResult.status) }}
              </span>
            </div>

            <div class="result-item">
              <label>{{ $t('feedback.feedbackTime') }}</label>
              <span>{{ formatFriendly(queryResult.feedback_time) }}</span>
            </div>

            <div v-if="queryResult.admin_reply" class="result-item">
              <label>{{ $t('feedback.adminReply') }}</label>
              <p class="reply-content">{{ queryResult.admin_reply }}</p>
            </div>

            <div v-if="queryResult.reply_time" class="result-item">
              <label>{{ $t('feedback.replyTime') }}</label>
              <span>{{ formatFriendly(queryResult.reply_time) }}</span>
            </div>

            <div v-if="!queryResult.admin_reply" class="result-empty">
              <i class="ri-time-line" />
              <p>{{ $t('feedback.processing') }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
@use '@/assets/css/mixins' as *;

.feedback-form {
  max-width: 600px;
  margin: 0 auto;

  .field-error {
    margin-top: 0.4rem;
    font-size: 0.8rem;
    color: var(--flec-danger);
  }

  .form-group {
    margin-bottom: 1.5rem;

    .label {
      margin-bottom: 0.5rem;
      font-weight: 500;
      color: var(--font-color);

      .number {
        font-weight: 700;
      }
    }

    .info-text {
      margin-bottom: 0.5rem;
      font-size: 0.8rem;
      line-height: 1.4;
      color: var(--font-color);
      opacity: 0.6;
    }

    .input,
    .textarea {
      width: 100%;
      padding: 0.6rem;
      border: 1px solid var(--flec-border);
      border-radius: 4px;
      color: var(--font-color);
      background-color: transparent;

      &:focus {
        outline: none;
        border-color: var(--theme-color);
      }

      &:disabled {
        opacity: 0.6;
        cursor: not-allowed;
      }

      &::placeholder {
        color: var(--font-color);
        opacity: 0.6;
      }
    }

    .textarea {
      resize: vertical;
      min-height: 80px;
      font-family: inherit;
      line-height: 1.5;
    }

    .radio-group,
    .checkbox-group {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .radio-item,
    .checkbox-item {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.6rem;
      border: 1px solid var(--flec-border);
      border-radius: 4px;
      cursor: pointer;

      &:hover {
        border-color: var(--theme-color);
      }

      &.active {
        border-color: var(--theme-color);
      }

      input[type='radio'],
      input[type='checkbox'] {
        margin: 0;
      }

      .radio-label,
      .checkbox-label {
        flex: 1;
        color: var(--font-color);
      }
    }

    .file-upload-section {
      .upload-area {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 0.5rem;
        padding: 1.5rem;
        border: 1px solid var(--flec-border);
        border-radius: 4px;
        background-color: transparent;
        cursor: pointer;
        text-align: center;

        &:hover:not(.uploading) {
          border-color: var(--flec-btn);
        }

        &.uploading {
          border-color: var(--theme-color);
          cursor: not-allowed;
          opacity: 0.8;
        }

        i {
          font-size: 1.5rem;
          color: var(--font-color);

          &.ri-spin {
            animation: spin 1s linear infinite;
            color: var(--theme-color);
          }
        }

        span {
          color: var(--font-color);
          font-size: 0.9rem;
          line-height: 1.3;
        }
      }
    }
  }

  .uploaded-files-inline {
    margin-top: 0.75rem;

    .file-list {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .file-item {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.5rem;
      background-color: transparent;
      border: 1px solid var(--flec-border);
      border-radius: 4px;

      i {
        color: var(--flec-btn);
        font-size: 0.9rem;
      }

      .file-name {
        flex: 1;
        font-size: 0.9rem;
        color: var(--font-color);
      }

      .remove-btn {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 20px;
        height: 20px;
        border: none;
        background: transparent;
        border-radius: 50%;
        color: var(--font-color);
        opacity: 0.7;
        cursor: pointer;

        &:hover {
          background-color: var(--flec-heavy-bg);
          opacity: 1;
        }

        i {
          font-size: 0.8rem;
        }
      }
    }
  }

  .form-actions {
    margin-top: 2rem;
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;

    .submit-btn,
    .query-btn {
      flex: 1;
      min-width: max-content;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      padding: 0.75rem;
      font-size: 1rem;
      border: none;
      border-radius: 4px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s;

      i {
        font-size: 1rem;
      }
    }

    .submit-btn {
      background: var(--flec-btn);
      color: white;

      &:hover:not(:disabled) {
        background: var(--flec-btn-hover);
      }

      &:disabled {
        opacity: 0.6;
        cursor: not-allowed;
      }
    }

    .query-btn {
      background: transparent;
      color: var(--flec-btn);
      border: 1px solid var(--flec-btn);

      &:hover {
        background: var(--flec-btn);
        color: white;
      }
    }
  }

  // 成功状态
  .success-state {
    text-align: center;
    padding: 3rem 2rem;

    .success-icon {
      margin-bottom: 1rem;

      i {
        font-size: 3.5rem;
        color: #52c41a;
      }
    }

    .success-title {
      font-size: 1.5rem;
      font-weight: 600;
      color: var(--font-color);
      margin-bottom: 1.5rem;
    }

    .ticket-no {
      font-size: 1.5rem;
      font-weight: 700;
      color: var(--font-color);
      letter-spacing: 2px;
      margin-bottom: 1rem;
    }

    .success-notice {
      font-size: 0.95rem;
      font-weight: 600;
      color: var(--font-color);
      margin-bottom: 2rem;
      line-height: 1.6;
    }

    .back-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.75rem 2rem;
      background: var(--flec-btn);
      color: white;
      border: none;
      border-radius: 4px;
      font-size: 1rem;
      font-weight: 500;
      cursor: pointer;
      transition: background 0.2s;

      &:hover {
        background: var(--flec-btn-hover);
      }

      i {
        font-size: 1rem;
      }
    }
  }

  // 对话框样式
  .dialog-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 9999;
    padding: 1rem;
  }

  .dialog-content {
    @extend .cardHover;
    width: 100%;
    max-width: 500px;
    max-height: 80vh;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }

  .dialog-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 1.25rem 1.5rem;
    border-bottom: 1px solid var(--flec-border);

    h3 {
      font-size: 1.2rem;
      font-weight: 600;
      color: var(--font-color);
      margin: 0;
    }

    .close-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      border: none;
      background: transparent;
      color: var(--font-color);
      opacity: 0.6;
      border-radius: 4px;
      cursor: pointer;
      transition: all 0.2s;

      &:hover {
        background: var(--flec-heavy-bg);
        opacity: 1;
      }

      i {
        font-size: 1.2rem;
      }
    }
  }

  .dialog-body {
    padding: 1.5rem;
    overflow-y: auto;
  }

  .query-input-group {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    margin-bottom: 1.5rem;

    .query-input {
      flex: 1;
      min-width: 0;
      padding: 0.75rem;
      border: 1px solid var(--flec-border);
      border-radius: 4px;
      background: transparent;
      color: var(--font-color);
      font-size: 0.95rem;

      &:focus {
        outline: none;
        border-color: var(--flec-btn);
      }

      &::placeholder {
        color: var(--font-color);
        opacity: 0.5;
      }
    }

    .query-search-btn {
      flex-shrink: 0;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.75rem 1.5rem;
      background: var(--flec-btn);
      color: white;
      border: none;
      border-radius: 4px;
      font-size: 0.95rem;
      font-weight: 500;
      cursor: pointer;
      white-space: nowrap;
      transition: all 0.2s;

      &:hover:not(:disabled) {
        background: var(--flec-btn-hover);
      }

      &:disabled {
        opacity: 0.6;
        cursor: not-allowed;
      }

      i {
        font-size: 1rem;
      }
    }
  }

  .query-result {
    background: var(--flec-heavy-bg);
    border: 1px solid var(--flec-border);
    border-radius: 8px;
    padding: 1.5rem;

    .result-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 1.5rem;
      padding-bottom: 1rem;
      border-bottom: 1px solid var(--flec-border);

      .result-ticket {
        font-size: 1rem;
        font-weight: 600;
        color: var(--font-color);
      }

      .result-status {
        padding: 0.25rem 0.75rem;
        border-radius: 12px;
        font-size: 0.85rem;
        font-weight: 500;

        &.status-pending {
          background: #fff3e0;
          color: #e65100;
        }

        &.status-resolved {
          background: #e8f5e9;
          color: #2e7d32;
        }

        &.status-closed {
          background: #e3f2fd;
          color: #1565c0;
        }
      }
    }

    .result-item {
      margin-bottom: 1rem;

      &:last-child {
        margin-bottom: 0;
      }

      label {
        display: block;
        font-size: 0.85rem;
        font-weight: 600;
        color: var(--font-color);
        opacity: 0.7;
        margin-bottom: 0.25rem;
      }

      span {
        font-size: 0.95rem;
        color: var(--font-color);
      }

      .reply-content {
        margin: 0.5rem 0 0 0;
        font-size: 0.95rem;
        line-height: 1.6;
        color: var(--font-color);
        white-space: pre-wrap;
      }
    }

    .result-empty {
      text-align: center;
      padding: 2rem 1rem;
      color: var(--font-color);
      opacity: 0.6;

      i {
        font-size: 3rem;
        margin-bottom: 1rem;
      }

      p {
        margin: 0;
        font-size: 0.95rem;
      }
    }
  }
}

@media screen and (max-width: 768px) {
  .feedback-form {
    .form-group {
      margin-bottom: 1.25rem;

      .radio-item,
      .checkbox-item {
        padding: 0.5rem;
      }
    }

    .form-actions {
      flex-direction: column;
      gap: 0.75rem;
    }

    .success-state {
      padding: 2rem 1rem;

      .success-icon i {
        font-size: 3rem;
      }

      .success-title {
        font-size: 1.2rem;
      }

      .ticket-no {
        font-size: 1.2rem;
        letter-spacing: 1px;
      }

      .success-notice {
        font-size: 0.85rem;
      }
    }

    .dialog-content {
      margin: 0 1rem;
    }

    .query-input-group {
      flex-direction: column;
    }
  }
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }

  to {
    transform: rotate(360deg);
  }
}
</style>
