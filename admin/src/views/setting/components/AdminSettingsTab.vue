<template>
  <el-form :model="form" label-width="120px" class="setting-form">
    <el-divider content-position="left">{{ t('setting.admin.divPersonalization') }}</el-divider>

    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('admin_title') }">{{
          t('setting.admin.siteTitle')
        }}</span>
      </template>
      <el-input
        v-model="form.admin_title"
        :placeholder="t('setting.admin.siteTitlePlaceholder')"
        :disabled="loading"
      />
    </el-form-item>

    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('admin_favicon') }">{{
          t('setting.admin.favicon')
        }}</span>
      </template>
      <ImageUploader
        ref="faviconUploaderRef"
        v-model="form.admin_favicon"
        upload-type="blog_icon"
        width="120px"
        height="120px"
        :disabled="loading"
      />
    </el-form-item>
  </el-form>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import ImageUploader from '@/components/common/ImageUploader.vue';
import { t } from '@/utils/i18n';
import type { AdminForm } from '@/types/setting';

const form = defineModel<AdminForm>('form', { required: true });

defineProps<{
  loading?: boolean;
  isFieldModified: (key: string) => boolean;
}>();

// 图片上传器引用
const faviconUploaderRef = ref<InstanceType<typeof ImageUploader>>();

// 暴露给父组件使用
defineExpose({
  faviconUploaderRef,
});
</script>

<style lang="scss" scoped>
// 移动端适配
@media (max-width: 768px) {
  :deep(.el-form-item__label) {
    width: 100px !important;
    font-size: 13px;
  }
}
</style>
