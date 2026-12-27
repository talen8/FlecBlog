<template>
  <div class="theme-config">
    <el-card shadow="never">
      <div class="toolbar">
        <h2>{{ t('theme.title') }}</h2>
        <div class="actions">
          <el-button
            type="primary"
            :loading="saving"
            :disabled="loading || !canEditTheme || !themeConfig"
            @click="handleSave"
          >
            {{ t('theme.saveConfig') }}
          </el-button>
          <el-button :disabled="loading || !themeConfig" @click="() => loadThemeConfig()">
            {{ t('common.reset') }}
          </el-button>
        </div>
      </div>

      <el-alert
        v-if="!canEditTheme"
        :title="t('theme.superAdminOnly')"
        type="warning"
        show-icon
        :closable="false"
        class="permission-alert"
      />

      <el-skeleton v-if="loading && !themeConfig" :rows="10" animated />

      <template v-else-if="themeConfig">
        <el-tabs v-model="activeTab" class="theme-tabs">
          <el-tab-pane
            v-for="group in schemaGroups"
            :key="group.name"
            :label="groupLabel(group)"
            :name="groupTabName(group)"
          >
            <el-form label-position="top" :disabled="formDisabled">
              <el-form-item v-for="(field, key) in group.fields" :key="key">
                <template #label>
                  <span :class="{ 'field-modified': isFieldModified(String(key)) }">{{
                    fieldTitle(field) || String(key)
                  }}</span>
                  <div v-if="field.description" class="field-desc">
                    {{ field.description }}
                  </div>
                </template>

                <el-switch v-if="field.type === 'boolean'" v-model="configValues[String(key)]" />

                <el-input-number
                  v-else-if="field.type === 'number' || field.type === 'integer'"
                  v-model="configValues[String(key)]"
                  :min="field.min"
                  :max="field.max"
                  :step="field.type === 'integer' ? 1 : 0.1"
                />

                <el-select
                  v-else-if="field.type === 'string' && field.enum"
                  v-model="configValues[String(key)]"
                  :placeholder="
                    fieldPlaceholder(field.placeholder) || t('theme.placeholder.select')
                  "
                  clearable
                  filterable
                >
                  <el-option
                    v-for="opt in field.enum"
                    :key="typeof opt === 'object' ? opt.value : String(opt)"
                    :label="enumLabel(opt)"
                    :value="typeof opt === 'object' ? opt.value : opt"
                  />
                </el-select>

                <el-color-picker
                  v-else-if="field.format === 'color'"
                  v-model="configValues[String(key)]"
                />

                <el-date-picker
                  v-else-if="field.format === 'date'"
                  v-model="configValues[String(key)]"
                  type="date"
                  value-format="YYYY-MM-DD"
                  :placeholder="t('theme.placeholder.selectDate')"
                />

                <el-time-picker
                  v-else-if="field.format === 'time'"
                  v-model="configValues[String(key)]"
                  value-format="HH:mm:ss"
                  :placeholder="t('theme.placeholder.selectTime')"
                />

                <el-date-picker
                  v-else-if="field.format === 'date-time'"
                  v-model="configValues[String(key)]"
                  type="datetime"
                  value-format="YYYY-MM-DDTHH:mm:ss"
                  :placeholder="t('theme.placeholder.selectDateTime')"
                />

                <ImageUploader
                  v-else-if="field.format === 'image'"
                  :ref="(el: unknown) => setImageUploaderRef(String(key), el)"
                  v-model="configValues[String(key)]"
                  upload-type="theme_image"
                  :width="(field.width || 120) + 'px'"
                  :height="(field.height || 120) + 'px'"
                  :disabled="formDisabled"
                />

                <el-input
                  v-else-if="field.format === 'upload'"
                  v-model="configValues[String(key)]"
                  :placeholder="
                    fieldPlaceholder(field.placeholder) ||
                    field.description ||
                    t('theme.placeholder.fileUrl')
                  "
                >
                  <template #append>
                    <el-upload
                      :show-file-list="false"
                      :http-request="
                        (opts: UploadRequestOptions) => handleSimpleUpload(String(key), opts)
                      "
                      accept="image/*"
                      :disabled="formDisabled"
                    >
                      <el-button
                        :icon="Upload"
                        :type="pendingUploadFiles[String(key)] ? 'success' : 'default'"
                      />
                    </el-upload>
                  </template>
                </el-input>

                <JsonListEditor
                  v-else-if="field.type === 'array' && field['x-item-fields']"
                  v-model="configValues[String(key)]"
                  :fields="buildItemFields(field['x-item-fields'])"
                  :default-item="buildDefaultItem(field['x-item-fields'])"
                  upload-type="theme_image"
                  :disabled="formDisabled"
                />

                <el-input
                  v-else-if="field.format === 'textarea'"
                  v-model="configValues[String(key)]"
                  type="textarea"
                  :rows="4"
                  :placeholder="fieldPlaceholder(field.placeholder) || ''"
                />

                <el-input
                  v-else
                  v-model="configValues[String(key)]"
                  :placeholder="fieldPlaceholder(field.placeholder) || ''"
                  clearable
                />
              </el-form-item>
            </el-form>
          </el-tab-pane>

          <el-tab-pane :label="t('theme.menuTab')" name="menus">
            <ThemeMenu
              :schema="themeSchema"
              :menus="themeConfig.menus"
              :disabled="formDisabled"
              @refresh="loadThemeConfig"
            />
          </el-tab-pane>

          <el-tab-pane :label="t('theme.pageTab')" name="pages">
            <ThemePage
              :schema="themeSchema"
              :pages="themeConfig.pages"
              :disabled="formDisabled"
              @refresh="loadThemeConfig"
            />
          </el-tab-pane>
        </el-tabs>
      </template>

      <el-empty v-else :description="t('theme.empty')" />
    </el-card>
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: 'ThemeConfig' });

import { computed, onMounted, onBeforeUnmount, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { ElMessage, type UploadRequestOptions } from 'element-plus';
import { Upload } from '@element-plus/icons-vue';
import JsonListEditor from '@/components/common/JsonListEditor.vue';
import type { FieldConfig } from '@/components/common/JsonListEditor.vue';
import ImageUploader from '@/components/common/ImageUploader.vue';
import ThemeMenu from './components/ThemeMenu.vue';
import ThemePage from './components/ThemePage.vue';
import { getThemeConfig, updateThemeConfig } from '@/api/theme';
import { uploadFile } from '@/api/file';
import type { ThemeConfigResponse, SchemaField, SchemaGroup } from '@/types/theme';
import { useTabs } from '@/composables/useTabs';
import { isSuperAdmin } from '@/utils/auth';
import { getLanguage, t } from '@/utils/i18n';

/** 按语言代码加载主题 schema，新增语言需加 theme.<code>.json */
const themeSchemas = import.meta.glob<Record<string, unknown>>('@/config/theme.*.json', {
  eager: true,
  import: 'default',
});
const themeSchema = themeSchemas[`/src/config/theme.${getLanguage().code}.json`];

const groupLabel = (group: SchemaGroup): string => group.label || t('theme.configItem');

const fieldTitle = (field: SchemaField): string => field.title || '';

const fieldPlaceholder = (placeholder?: string): string | undefined => placeholder;

const enumLabel = (opt: string | { label: string; value: string }): string =>
  typeof opt === 'object' ? opt.label : String(opt);

const route = useRoute();
const { setTabDirty } = useTabs();
const activeTab = ref(
  route.query.tab === 'menus' || route.query.tab === 'pages' ? String(route.query.tab) : 'config'
);
const loading = ref(false);
const saving = ref(false);
const themeConfig = ref<ThemeConfigResponse | null>(null);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const configValues = ref<Record<string, any>>({});
const pendingUploadFiles = ref<Record<string, File>>({});
const pendingPreviews = ref<Record<string, string>>({});
interface ImageUploaderExposed {
  uploadPendingFile: () => Promise<string | null>;
  getPendingCount: () => number;
}
const imageUploaderRefs = ref<Record<string, ImageUploaderExposed>>({});

const setImageUploaderRef = (key: string, el: unknown) => {
  if (el) {
    imageUploaderRefs.value[key] = el as ImageUploaderExposed;
  } else {
    delete imageUploaderRefs.value[key];
  }
};

const canEditTheme = computed(() => isSuperAdmin());
const formDisabled = computed(() => loading.value || saving.value || !canEditTheme.value);

const originalConfigValues = ref<Record<string, unknown>>({});

const schema = themeSchema as unknown as Record<string, unknown>;

const schemaGroups = computed<SchemaGroup[]>(() =>
  Object.entries(schema)
    .filter(
      ([k, v]) =>
        !k.startsWith('$') &&
        v &&
        typeof v === 'object' &&
        !('type' in (v as Record<string, unknown>))
    )
    .map(([name, val]) => ({
      name,
      label: name,
      fields: val as Record<string, SchemaField>,
    }))
);

const groupTabName = (group: SchemaGroup) => `config:${group.name}`;

const isFieldModified = (key: string): boolean => {
  if (loading.value) return false;
  const current = configValues.value[key];
  const original = originalConfigValues.value[key];
  if (current === original) return false;
  if (current === undefined && original === undefined) return false;
  if (current === null && original === null) return false;
  return JSON.stringify(current) !== JSON.stringify(original);
};

const buildItemFields = (itemFields: Array<string | Record<string, unknown>>): FieldConfig[] => {
  if (!itemFields || itemFields.length === 0) return [];
  if (typeof itemFields[0] === 'string') {
    return (itemFields as string[]).map(key => ({
      key,
      type: 'text' as const,
      placeholder: key,
    }));
  }
  return (itemFields as Array<Record<string, unknown>>).map(raw => {
    const field = raw as unknown as FieldConfig & {
      options?: Array<{ label: string; value: string }>;
    };
    return {
      ...field,
      placeholder: fieldPlaceholder(field.placeholder),
      ...(field.options
        ? { options: field.options.map(opt => ({ ...opt, label: enumLabel(opt) })) }
        : {}),
    };
  });
};

const buildDefaultItem = (
  itemFields: Array<string | Record<string, unknown>>
): Record<string, unknown> => {
  const obj: Record<string, unknown> = {};
  if (!itemFields || itemFields.length === 0) return obj;
  if (typeof itemFields[0] === 'string') {
    (itemFields as string[]).forEach(k => {
      obj[k] = '';
    });
  } else {
    (itemFields as Array<Record<string, unknown>>).forEach(f => {
      obj[f.key as string] = f.default ?? '';
    });
  }
  return obj;
};

const collectDefaults = (obj: Record<string, unknown>, out: Record<string, unknown>) => {
  for (const [k, v] of Object.entries(obj)) {
    if (k.startsWith('$')) continue;
    if (v && typeof v === 'object' && 'type' in (v as Record<string, unknown>)) {
      const field = v as SchemaField;
      const key = String(k);
      if (out[key] === undefined && field.default !== undefined) {
        out[key] = field.default;
      }
    } else if (v && typeof v === 'object') {
      collectDefaults(v as Record<string, unknown>, out);
    }
  }
};

const handleSimpleUpload = (key: string, opts: UploadRequestOptions): Promise<void> => {
  const file = opts.file as File;
  if (!file.type.startsWith('image/')) {
    ElMessage.error(t('theme.selectImageFile'));
    return Promise.resolve();
  }
  if (pendingPreviews.value[key]) {
    URL.revokeObjectURL(pendingPreviews.value[key]);
  }
  const blobUrl = URL.createObjectURL(file);
  pendingPreviews.value[key] = blobUrl;
  pendingUploadFiles.value[key] = file;
  configValues.value[key] = blobUrl;
  return Promise.resolve();
};

const loadThemeConfig = async () => {
  loading.value = true;
  try {
    const result = await getThemeConfig();
    themeConfig.value = result;
    const rawConfig = (result.config || {}) as Record<string, unknown>;

    const defaults: Record<string, unknown> = {};
    collectDefaults(schema, defaults);

    for (const url of Object.values(pendingPreviews.value)) {
      URL.revokeObjectURL(url);
    }
    pendingUploadFiles.value = {};
    pendingPreviews.value = {};
    const mergedConfig = { ...defaults, ...rawConfig };
    configValues.value = mergedConfig;
    originalConfigValues.value = { ...mergedConfig };
  } catch (error) {
    ElMessage.error((error as Error)?.message || t('theme.loadFailed'));
  } finally {
    loading.value = false;
  }
};

const handleSave = async () => {
  if (!canEditTheme.value) {
    ElMessage.warning(t('theme.superAdminOnly'));
    return;
  }
  if (!themeConfig.value) return;

  saving.value = true;
  try {
    for (const [key, file] of Object.entries(pendingUploadFiles.value)) {
      try {
        const result = await uploadFile(file, 'theme_image');
        configValues.value[key] = result.file_url;
      } catch (_e) {
        ElMessage.error(t('theme.uploadFileFailed', { name: file.name }));
        return;
      }
    }
    for (const url of Object.values(pendingPreviews.value)) {
      URL.revokeObjectURL(url);
    }
    pendingUploadFiles.value = {};
    pendingPreviews.value = {};

    const uploadPromises: Promise<string | null>[] = [];
    for (const uploader of Object.values(imageUploaderRefs.value)) {
      if (uploader?.getPendingCount()) {
        uploadPromises.push(uploader.uploadPendingFile());
      }
    }
    if (uploadPromises.length > 0) {
      const results = await Promise.allSettled(uploadPromises);
      const failed = results.filter(r => r.status === 'rejected');
      if (failed.length > 0) {
        ElMessage.error(t('theme.uploadImagesFailed', { count: failed.length }));
        return;
      }
    }

    const updatedConfig = await updateThemeConfig({ ...configValues.value });
    themeConfig.value = {
      config: updatedConfig as Record<string, unknown>,
      menus: themeConfig.value.menus,
      pages: themeConfig.value.pages,
    };
    configValues.value = { ...(updatedConfig as Record<string, unknown>) };
    originalConfigValues.value = { ...(updatedConfig as Record<string, unknown>) };
    ElMessage.success(t('theme.saveSuccess'));
  } catch (error) {
    ElMessage.error((error as Error)?.message || t('theme.saveFailed'));
  } finally {
    saving.value = false;
  }
};

watch(
  () => route.query.tab,
  tab => {
    if (tab === 'config') {
      const first = schemaGroups.value[0];
      if (first) activeTab.value = groupTabName(first);
      return;
    }
    if (tab === 'menus' || tab === 'pages') {
      activeTab.value = String(tab);
    }
  }
);

watch(
  schemaGroups,
  groups => {
    if (activeTab.value === 'config' && groups[0]) {
      activeTab.value = groupTabName(groups[0]);
    }
  },
  { immediate: true }
);

// 未保存修改检测
const hasUnsavedChanges = computed(() => {
  if (loading.value) return false;
  return Object.keys(configValues.value).some(
    key =>
      JSON.stringify(configValues.value[key]) !== JSON.stringify(originalConfigValues.value[key])
  );
});

watch(hasUnsavedChanges, dirty => setTabDirty('/theme', dirty));

onBeforeUnmount(() => setTabDirty('/theme', false));

onMounted(() => {
  void loadThemeConfig();
});
</script>

<style lang="scss" scoped>
.theme-config {
  height: 100%;

  :deep(.el-card) {
    height: 100%;
    display: flex;
    flex-direction: column;

    .el-card__body {
      flex: 1;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
  }

  .toolbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;

    h2 {
      margin: 0;
      font-size: 20px;
      font-weight: 500;
    }

    .actions {
      display: flex;
      gap: 12px;

      .el-button {
        margin: 0;
      }
    }
  }

  .permission-alert {
    margin-bottom: 16px;
  }

  .theme-tabs {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;

    :deep(.el-tabs__nav-wrap) {
      &::after {
        display: none;
      }
    }

    :deep(.el-tabs__content) {
      flex: 1;
      overflow: hidden;

      .el-tab-pane {
        height: 100%;
        overflow-y: auto;

        .el-form,
        .theme-info,
        .theme-menu-panel,
        .theme-page-panel {
          max-width: 95%;
          margin: 0 auto;
        }
      }
    }
  }

  .field-desc {
    font-size: 12px;
    color: var(--el-text-color-secondary);
    font-weight: normal;
    line-height: 1.4;
    margin-top: 2px;
  }

  .field-modified {
    color: var(--el-color-warning);
    font-weight: 600;
  }

  :deep(.el-form-item__content) {
    align-items: flex-start;
  }
}

@media (max-width: 768px) {
  .theme-config {
    .toolbar {
      flex-direction: column;

      .actions {
        width: 100%;
        justify-content: flex-start;
      }
    }

    :deep(.el-form-item__label) {
      width: 100px !important;
      font-size: 13px;
    }

    .theme-tabs {
      :deep(.el-tabs__nav-scroll) {
        overflow-x: auto;
        -webkit-overflow-scrolling: touch;
        scrollbar-width: none;

        &::-webkit-scrollbar {
          display: none;
        }
      }

      :deep(.el-tabs__nav-wrap.is-scrollable) {
        padding: 0;
      }

      :deep(.el-tab-pane) {
        overflow-x: auto;
        -webkit-overflow-scrolling: touch;
        scrollbar-width: none;

        &::-webkit-scrollbar {
          display: none;
        }

        .el-form,
        .theme-info,
        .theme-menu-panel,
        .theme-page-panel {
          max-width: none;
        }
      }
    }
  }
}
</style>
