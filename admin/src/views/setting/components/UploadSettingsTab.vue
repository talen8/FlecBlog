<template>
  <el-form :model="form" label-width="120px" class="setting-form">
    <el-divider content-position="left">{{ t('setting.upload.divBasic') }}</el-divider>

    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('storage_type') }">{{
          t('setting.upload.storageType')
        }}</span>
      </template>
      <el-select
        v-model="form.storage_type"
        :placeholder="t('setting.upload.storageTypePlaceholder')"
        style="width: 220px"
        :disabled="loading"
      >
        <el-option :label="t('setting.upload.storageLocal')" value="local" />
        <el-option :label="t('setting.upload.storageS3')" value="s3" />
        <el-option :label="t('setting.upload.storagePanel')" value="panel" />
      </el-select>
    </el-form-item>

    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('max_file_size') }">{{
          t('setting.upload.maxFileSize')
        }}</span>
      </template>
      <el-input-number v-model="form.max_file_size" :min="0" :step="1" :disabled="loading" />
      <span class="unit-tip">MB</span>
    </el-form-item>

    <el-form-item v-if="form.storage_type !== 'panel'">
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('path_pattern') }">{{
          t('setting.upload.pathPattern')
        }}</span>
      </template>
      <el-input
        v-model="form.path_pattern"
        placeholder="{timestamp}_{random}{ext}"
        :disabled="loading"
      />
    </el-form-item>

    <template v-if="form.storage_type === 's3'">
      <el-form-item>
        <template #label>
          <span :class="{ 'field-modified': isFieldModified('access_key') }">{{
            accessLabel
          }}</span>
        </template>
        <el-input
          v-model="form.access_key"
          :placeholder="accessPlaceholder"
          clearable
          :disabled="loading"
        />
      </el-form-item>

      <el-form-item>
        <template #label>
          <span :class="{ 'field-modified': isFieldModified('secret_key') }">{{
            secretLabel
          }}</span>
        </template>
        <el-input
          v-model="form.secret_key"
          type="password"
          show-password
          :placeholder="secretPlaceholder"
          clearable
          :disabled="loading"
          autocomplete="new-password"
        />
      </el-form-item>

      <el-form-item v-if="showRegion">
        <template #label>
          <span :class="{ 'field-modified': isFieldModified('region') }">{{
            t('setting.upload.region')
          }}</span>
        </template>
        <el-input
          v-model="form.region"
          :placeholder="regionPlaceholder"
          clearable
          :disabled="loading"
        />
      </el-form-item>

      <el-form-item>
        <template #label>
          <span :class="{ 'field-modified': isFieldModified('bucket') }">{{
            t('setting.upload.bucket')
          }}</span>
        </template>
        <el-input
          v-model="form.bucket"
          :placeholder="bucketPlaceholder"
          clearable
          :disabled="loading"
        />
      </el-form-item>

      <el-form-item v-if="showEndpoint">
        <template #label>
          <span :class="{ 'field-modified': isFieldModified('endpoint') }">{{
            t('setting.upload.endpoint')
          }}</span>
        </template>
        <el-input
          v-model="form.endpoint"
          :placeholder="endpointPlaceholder"
          clearable
          :disabled="loading"
        />
      </el-form-item>

      <el-form-item>
        <template #label>
          <span :class="{ 'field-modified': isFieldModified('domain') }">{{
            t('setting.upload.domain')
          }}</span>
        </template>
        <el-input
          v-model="form.domain"
          :placeholder="domainPlaceholder"
          clearable
          :disabled="loading"
        />
      </el-form-item>

      <el-form-item v-if="showUseSSL">
        <template #label>
          <span :class="{ 'field-modified': isFieldModified('use_ssl') }">{{
            t('setting.upload.useSsl')
          }}</span>
        </template>
        <el-switch
          v-model="form.use_ssl"
          :active-value="true"
          :inactive-value="false"
          :disabled="loading"
        />
      </el-form-item>
    </template>
  </el-form>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { t } from '@/utils/i18n';
import type { UploadForm } from '@/types/setting';

const form = defineModel<UploadForm>('form', { required: true });

defineProps<{
  loading?: boolean;
  isFieldModified: (key: string) => boolean;
}>();

const accessLabel = computed(() => 'Access Key');
const secretLabel = computed(() => 'Secret Key');
const accessPlaceholder = computed(() => '');
const secretPlaceholder = computed(() => '');

const regionPlaceholder = computed(() => {
  return form.value.storage_type === 's3' ? t('setting.upload.regionPlaceholder') : '';
});

const endpointPlaceholder = computed(() => {
  return form.value.storage_type === 's3' ? t('setting.upload.endpointPlaceholder') : '';
});

const showRegion = computed(() => form.value.storage_type === 's3');
const showEndpoint = computed(() => form.value.storage_type === 's3');
const showUseSSL = computed(() => form.value.storage_type === 's3');

const bucketPlaceholder = computed(() => t('setting.upload.bucketPlaceholder'));
const domainPlaceholder = computed(() => t('setting.upload.domainPlaceholder'));
</script>

<style lang="scss" scoped>
.unit-tip {
  margin-left: 8px;
  color: #909399;
}

@media (max-width: 768px) {
  :deep(.el-form-item__label) {
    width: 100px !important;
    font-size: 13px;
  }
}
</style>
