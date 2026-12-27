<template>
  <el-form label-width="100px" class="setting-form">
    <el-form-item :label="t('setting.importExport.articleData')">
      <el-button type="primary" :disabled="readonly" @click="articleImportVisible = true">{{
        t('setting.importExport.importArticles')
      }}</el-button>
    </el-form-item>

    <el-form-item :label="t('setting.importExport.commentData')">
      <el-button type="primary" :disabled="readonly" @click="commentImportVisible = true">{{
        t('setting.importExport.importComments')
      }}</el-button>
    </el-form-item>
  </el-form>

  <!-- 文章导入对话框 -->
  <el-dialog
    v-model="articleImportVisible"
    :title="t('setting.importExport.importArticles')"
    width="600px"
    :close-on-click-modal="false"
  >
    <el-form label-width="100px">
      <el-form-item :label="t('setting.importExport.dataSource')">
        <el-select
          v-model="articleSourceType"
          :placeholder="t('setting.importExport.dataSourcePlaceholder')"
          style="width: 100%"
          :disabled="readonly"
        >
          <el-option :label="t('setting.importExport.sourceHexo')" value="hexo" />
          <el-option :label="t('setting.importExport.sourceMarkdown')" value="markdown" />
        </el-select>
        <div class="form-tip">{{ t('setting.importExport.articleSourceTip') }}</div>
      </el-form-item>

      <el-form-item :label="t('setting.importExport.uploadFile')">
        <el-upload
          :auto-upload="false"
          :file-list="articleFileList"
          :on-change="handleArticleFileChange"
          :on-remove="handleArticleFileRemove"
          accept=".md,.markdown"
          :limit="100"
          multiple
          drag
          :disabled="readonly"
        >
          <el-icon class="el-icon--upload"><upload-filled /></el-icon>
          <div class="el-upload__text">{{ t('setting.importExport.dropOrClick') }}</div>
          <template #tip>
            <div class="el-upload__tip">{{ t('setting.importExport.articleFileTip') }}</div>
          </template>
        </el-upload>
      </el-form-item>

      <el-form-item :label="t('setting.importExport.imageHandling')">
        <el-switch v-model="articleUploadImages" :disabled="readonly" />
        <div class="form-tip" style="margin: 0 15px">
          {{ t('setting.importExport.imageHandlingTip') }}
        </div>
      </el-form-item>
    </el-form>

    <el-alert
      v-if="articleImportResult"
      :type="articleImportResult.failed > 0 ? 'warning' : 'success'"
      :closable="false"
      style="margin-top: 16px"
    >
      <div>
        {{
          t('setting.importExport.articleResult', {
            success: articleImportResult.success,
            failed: articleImportResult.failed,
          })
        }}
      </div>
      <div
        v-if="articleImportResult.errors?.length"
        style="margin-top: 8px; font-size: 12px; color: var(--el-text-color-secondary)"
      >
        <div v-for="(err, i) in articleImportResult.errors" :key="i">
          {{ err.filename }}: {{ err.error }}
        </div>
      </div>
    </el-alert>

    <template #footer>
      <el-button @click="articleImportVisible = false">{{ t('common.cancel') }}</el-button>
      <el-button
        type="primary"
        :loading="articleUploading"
        :disabled="readonly || articleFileList.length === 0"
        @click="handleArticleImport"
      >
        {{
          articleUploading
            ? t('setting.importExport.importing')
            : t('setting.importExport.startImport')
        }}
      </el-button>
    </template>
  </el-dialog>

  <!-- 评论导入对话框 -->
  <el-dialog
    v-model="commentImportVisible"
    :title="t('setting.importExport.importComments')"
    width="600px"
    :close-on-click-modal="false"
  >
    <el-form label-width="100px">
      <el-form-item :label="t('setting.importExport.dataSource')">
        <el-select
          v-model="commentSourceType"
          :placeholder="t('setting.importExport.dataSourcePlaceholder')"
          style="width: 100%"
          :disabled="readonly"
        >
          <el-option label="Artalk" value="artalk" />
        </el-select>
        <div class="form-tip">{{ t('setting.importExport.commentSourceTip') }}</div>
      </el-form-item>

      <el-form-item :label="t('setting.importExport.uploadFile')">
        <el-upload
          :auto-upload="false"
          :file-list="commentFileList"
          :on-change="handleCommentFileChange"
          :on-remove="handleCommentFileRemove"
          accept=".json,.artrans"
          :limit="1"
          drag
          :disabled="readonly"
        >
          <el-icon class="el-icon--upload"><upload-filled /></el-icon>
          <div class="el-upload__text">{{ t('setting.importExport.dropOrClick') }}</div>
          <template #tip>
            <div class="el-upload__tip">{{ t('setting.importExport.commentFileTip') }}</div>
          </template>
        </el-upload>
      </el-form-item>
    </el-form>

    <el-alert
      v-if="commentImportResult"
      :type="commentImportResult.failed > 0 ? 'warning' : 'success'"
      :closable="false"
      style="margin-top: 16px"
    >
      <div>
        <strong>{{ t('setting.importExport.importDone') }}</strong>
      </div>
      <div style="margin-top: 8px">
        {{
          t('setting.importExport.commentResult', {
            total: commentImportResult.total,
            success: commentImportResult.success,
            failed: commentImportResult.failed,
          })
        }}
      </div>
      <div
        v-if="commentImportResult.user_created > 0"
        style="margin-top: 4px; font-size: 12px; color: var(--el-text-color-secondary)"
      >
        {{ t('setting.importExport.guestCreated', { count: commentImportResult.user_created }) }}
      </div>
      <div
        v-if="commentImportResult.errors?.length"
        style="
          margin-top: 12px;
          font-size: 12px;
          color: var(--el-text-color-secondary);
          max-height: 200px;
          overflow-y: auto;
        "
      >
        <div>
          <strong>{{ t('setting.importExport.failureDetails') }}{{ t('common.colon') }}</strong>
        </div>
        <div v-for="(err, i) in commentImportResult.errors" :key="i" style="margin-top: 4px">
          {{ t('setting.importExport.errorLine', { index: err.index + 1, error: err.error }) }}
        </div>
      </div>
    </el-alert>

    <template #footer>
      <el-button @click="commentImportVisible = false">{{ t('common.cancel') }}</el-button>
      <el-button
        type="primary"
        :loading="commentUploading"
        :disabled="readonly || commentFileList.length === 0 || !commentSourceType"
        @click="handleCommentImport"
      >
        {{
          commentUploading
            ? t('setting.importExport.importing')
            : t('setting.importExport.startImport')
        }}
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { ElMessage } from 'element-plus';
import { UploadFilled } from '@element-plus/icons-vue';
import type { UploadUserFile, UploadFile } from 'element-plus';
import { importArticles } from '@/api/article';
import { importComments } from '@/api/comment';
import { t } from '@/utils/i18n';
import type { ImportArticlesResult } from '@/types/article';
import type { ImportCommentsResult } from '@/types/comment';

const props = withDefaults(defineProps<{ readonly?: boolean }>(), {
  readonly: false,
});

const emit = defineEmits<{
  'import-success': [];
}>();

// 文章导入相关
const articleImportVisible = ref(false);
const articleFileList = ref<UploadUserFile[]>([]);
const articleUploading = ref(false);
const articleImportResult = ref<ImportArticlesResult | undefined>();
const articleSourceType = ref<string>('hexo');
const articleUploadImages = ref(false);

const handleArticleFileChange = (file: UploadFile, files: UploadUserFile[]) => {
  articleFileList.value = files;
};

const handleArticleFileRemove = (file: UploadFile, files: UploadUserFile[]) => {
  articleFileList.value = files;
};

const handleArticleImport = async () => {
  if (props.readonly) {
    ElMessage.warning(t('setting.importExport.superAdminOnly'));
    return;
  }

  if (articleFileList.value.length === 0) return;

  try {
    articleUploading.value = true;
    articleImportResult.value = undefined;

    const formData = new FormData();
    formData.append('source_type', articleSourceType.value);
    formData.append('upload_images', String(articleUploadImages.value));
    articleFileList.value.forEach(file => {
      if (file.raw) formData.append('files', file.raw);
    });

    const result = await importArticles(formData);
    articleImportResult.value = result;

    if (result.failed === 0) {
      emit('import-success');
    } else if (result.success > 0) {
      ElMessage.warning(
        t('setting.importExport.articleImportPartial', {
          success: result.success,
          failed: result.failed,
        })
      );
      emit('import-success');
    } else {
      ElMessage.error(t('setting.importExport.importFailed'));
    }
  } catch (error: unknown) {
    ElMessage.error((error as Error)?.message || t('setting.importExport.importFailed'));
  } finally {
    articleUploading.value = false;
  }
};

watch(articleImportVisible, val => {
  if (!val) {
    setTimeout(() => {
      articleFileList.value = [];
      articleImportResult.value = undefined;
      articleSourceType.value = 'hexo';
      articleUploadImages.value = false;
    }, 300);
  }
});

// 评论导入相关
const commentImportVisible = ref(false);
const commentFileList = ref<UploadUserFile[]>([]);
const commentUploading = ref(false);
const commentImportResult = ref<ImportCommentsResult | undefined>();
const commentSourceType = ref<string>('artalk');

const handleCommentFileChange = (file: UploadFile, files: UploadUserFile[]) => {
  commentFileList.value = files;
};

const handleCommentFileRemove = (file: UploadFile, files: UploadUserFile[]) => {
  commentFileList.value = files;
};

const handleCommentImport = async () => {
  if (props.readonly) {
    ElMessage.warning(t('setting.importExport.superAdminOnly'));
    return;
  }

  if (commentFileList.value.length === 0) {
    ElMessage.warning(t('setting.importExport.fileRequired'));
    return;
  }

  if (!commentSourceType.value) {
    ElMessage.warning(t('setting.importExport.sourceRequired'));
    return;
  }

  try {
    commentUploading.value = true;
    commentImportResult.value = undefined;

    const formData = new FormData();
    const rawFile = commentFileList.value[0]?.raw;
    if (!rawFile) {
      ElMessage.error(t('setting.importExport.fileReadFailed'));
      return;
    }
    formData.append('file', rawFile);
    formData.append('source_type', commentSourceType.value);

    const result = await importComments(formData);
    commentImportResult.value = result;

    if (result.failed === 0) {
      emit('import-success');
    } else if (result.success > 0) {
      ElMessage.warning(
        t('setting.importExport.commentImportPartial', {
          success: result.success,
          failed: result.failed,
        })
      );
      emit('import-success');
    } else {
      ElMessage.error(t('setting.importExport.importFailedCheckFormat'));
    }
  } catch (error: unknown) {
    ElMessage.error((error as Error)?.message || t('setting.importExport.importFailed'));
  } finally {
    commentUploading.value = false;
  }
};

watch(commentImportVisible, val => {
  if (!val) {
    setTimeout(() => {
      commentFileList.value = [];
      commentImportResult.value = undefined;
      commentSourceType.value = 'artalk';
    }, 300);
  }
});
</script>

<style lang="scss" scoped>
:deep(.el-icon--upload) {
  font-size: 40px;
  color: #409eff;
  margin-bottom: 12px;
}

.form-tip {
  font-size: 12px;
  color: var(--el-text-color-secondary);
  line-height: 1.5;
  margin-top: 8px;
}
</style>
