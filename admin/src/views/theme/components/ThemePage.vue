<template>
  <div class="theme-page-panel">
    <el-table :data="rows" border class="page-table">
      <el-table-column :label="t('theme.page.path')" min-width="200">
        <template #default="{ row }">
          <span>{{ (row as PageRow).path }}</span>
        </template>
      </el-table-column>

      <el-table-column :label="t('theme.page.title')" min-width="200">
        <template #default="{ row }">
          <span v-if="(row as PageRow).item?.title">{{ (row as PageRow).item?.title }}</span>
          <span v-else class="empty-value"></span>
        </template>
      </el-table-column>

      <el-table-column :label="t('theme.page.description')" min-width="280">
        <template #default="{ row }">
          <span v-if="(row as PageRow).item?.description" class="desc-text">
            {{ (row as PageRow).item?.description }}
          </span>
          <span v-else class="empty-value"></span>
        </template>
      </el-table-column>

      <el-table-column :label="t('theme.operation')" width="180" align="center">
        <template #default="{ row }">
          <el-button
            type="primary"
            link
            size="small"
            :disabled="disabled"
            @click="handleEdit(row as PageRow)"
          >
            {{ t('theme.edit') }}
          </el-button>
          <el-button
            type="danger"
            link
            size="small"
            :disabled="disabled || !(row as PageRow).customized"
            @click="handleReset(row as PageRow)"
          >
            {{ t('theme.page.resetDefault') }}
          </el-button>
        </template>
      </el-table-column>

      <template #empty>
        <el-empty :description="t('theme.page.empty')" />
      </template>
    </el-table>

    <el-dialog
      v-model="dialogVisible"
      :title="t('theme.page.dialogTitle')"
      width="90%"
      style="max-width: 600px"
      :close-on-click-modal="false"
    >
      <el-form ref="formRef" :model="formData" :rules="rules" label-width="90px">
        <div class="form-info">
          <div class="info-item">
            <span class="info-label">{{ t('theme.page.pathLabel') }}</span>
            <span class="info-value">{{ editingPath }}</span>
          </div>
        </div>

        <el-form-item :label="t('theme.page.title')" prop="title">
          <el-input
            v-model="formData.title"
            :placeholder="t('theme.page.titlePlaceholder')"
            maxlength="100"
            show-word-limit
            clearable
          />
        </el-form-item>

        <el-form-item :label="t('theme.page.description')" prop="description">
          <el-input
            v-model="formData.description"
            type="textarea"
            :rows="3"
            :placeholder="t('theme.page.descriptionPlaceholder')"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">{{ t('common.cancel') }}</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">{{
          t('common.confirm')
        }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import type { FormInstance, FormRules } from 'element-plus';
import type { ThemePageItem, ThemeSchema } from '@/types/theme';
import { updateThemePages } from '@/api/theme';
import { t } from '@/utils/i18n';

interface PageRow {
  path: string;
  item?: ThemePageItem;
  customized: boolean;
}

const props = withDefaults(
  defineProps<{
    schema?: ThemeSchema | Record<string, unknown>;
    pages?: Record<string, ThemePageItem>;
    disabled?: boolean;
  }>(),
  {
    schema: () => ({}),
    pages: () => ({}),
    disabled: false,
  }
);

const emit = defineEmits<{
  refresh: [];
}>();

const pagePaths = computed(() => (props.schema as ThemeSchema)?.$pages || []);

const dialogVisible = ref(false);
const submitLoading = ref(false);
const formRef = ref<FormInstance>();
const editingPath = ref('');
const formData = ref({ title: '', description: '' });

const rules: FormRules = {
  title: [{ max: 100, message: t('theme.page.titleTooLong', { max: 100 }), trigger: 'blur' }],
  description: [
    { max: 500, message: t('theme.page.descriptionTooLong', { max: 500 }), trigger: 'blur' },
  ],
};

const rows = computed<PageRow[]>(() =>
  pagePaths.value.map(path => {
    const item = props.pages?.[path];
    return {
      path,
      item,
      customized: Boolean(item?.title || item?.description),
    };
  })
);

const savePages = async (path: string, item: ThemePageItem | null) => {
  const nextPages: Record<string, ThemePageItem> = { ...props.pages };
  if (item) {
    nextPages[path] = item;
  } else {
    delete nextPages[path];
  }
  await updateThemePages(nextPages);
  emit('refresh');
};

const handleEdit = (row: PageRow) => {
  editingPath.value = row.path;
  formData.value = {
    title: row.item?.title ?? '',
    description: row.item?.description ?? '',
  };
  dialogVisible.value = true;
};

const handleReset = async (row: PageRow) => {
  try {
    await ElMessageBox.confirm(
      t('theme.page.resetConfirm', { path: row.path }),
      t('theme.prompt'),
      {
        type: 'warning',
      }
    );
    await savePages(row.path, null);
  } catch (error) {
    if (error instanceof Error) {
      ElMessage.error(error.message || t('common.operationFailed'));
    }
  }
};

const handleSubmit = async () => {
  if (!formRef.value) return;

  try {
    await formRef.value.validate();
    submitLoading.value = true;

    const title = formData.value.title.trim();
    const description = formData.value.description.trim();
    if (!title && !description) {
      await savePages(editingPath.value, null);
    } else {
      await savePages(editingPath.value, { title, description });
    }

    dialogVisible.value = false;
  } catch (error) {
    if (error instanceof Error) {
      ElMessage.error(error.message || t('common.operationFailed'));
    }
  } finally {
    submitLoading.value = false;
  }
};
</script>

<style scoped lang="scss">
.theme-page-panel {
  .page-table {
    width: 100%;
  }

  .desc-text {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    line-clamp: 2;
    overflow: hidden;
  }

  .empty-value {
    color: var(--el-text-color-secondary);
  }
}

.form-info {
  display: flex;
  justify-content: space-around;
  align-items: center;
  padding: 16px;
  margin-bottom: 20px;
  background-color: var(--el-fill-color-light);
  border-radius: 4px;
  border: 1px solid var(--el-border-color-light);

  .info-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    flex: 1;
    text-align: center;

    .info-label {
      font-size: 12px;
      color: var(--el-text-color-secondary);
    }

    .info-value {
      font-size: 14px;
      color: var(--el-text-color-primary);
      font-weight: 500;
    }
  }
}

@media (max-width: 768px) {
  .theme-page-panel {
    .search-input {
      width: 100%;
    }
  }
}
</style>
