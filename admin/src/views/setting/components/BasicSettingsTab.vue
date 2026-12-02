<template>
  <el-form :model="form" label-width="120px" class="setting-form">
    <el-divider content-position="left">{{ t('setting.basic.divBasicInfo') }}</el-divider>

    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('title') }">{{
          t('setting.basic.blogTitle')
        }}</span>
      </template>
      <el-input
        v-model="form.title"
        :placeholder="t('setting.basic.blogTitle')"
        :disabled="loading"
      />
    </el-form-item>

    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('subtitle') }">{{
          t('setting.basic.blogSubtitle')
        }}</span>
      </template>
      <el-input
        v-model="form.subtitle"
        :placeholder="t('setting.basic.blogSubtitle')"
        :disabled="loading"
      />
    </el-form-item>

    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('description') }">{{
          t('setting.basic.blogDescription')
        }}</span>
      </template>
      <el-input
        v-model="form.description"
        type="textarea"
        :rows="2"
        :placeholder="t('setting.basic.blogDescriptionPlaceholder')"
        :disabled="loading"
      />
    </el-form-item>

    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('keywords') }">{{
          t('setting.basic.blogKeywords')
        }}</span>
      </template>
      <el-input
        v-model="form.keywords"
        :placeholder="t('setting.basic.blogKeywordsPlaceholder')"
        :disabled="loading"
      />
    </el-form-item>

    <div class="image-row">
      <el-form-item>
        <template #label>
          <span :class="{ 'field-modified': isFieldModified('favicon') }">{{
            t('setting.basic.siteFavicon')
          }}</span>
        </template>
        <ImageUploader
          ref="faviconUploaderRef"
          v-model="form.favicon"
          upload-type="blog_icon"
          width="120px"
          height="120px"
          :disabled="loading"
        />
      </el-form-item>
    </div>

    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('established') }">{{
          t('setting.basic.establishedDate')
        }}</span>
      </template>
      <el-date-picker
        v-model="form.established"
        type="date"
        value-format="YYYY-MM-DD"
        :placeholder="t('setting.basic.establishedDatePlaceholder')"
        :disabled="loading"
      />
    </el-form-item>

    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('site_language') }">{{
          t('setting.basic.siteLanguage')
        }}</span>
      </template>
      <el-select v-model="form.site_language" :disabled="loading" style="width: 220px">
        <el-option
          v-for="meta in SITE_LANGUAGES"
          :key="meta.code"
          :label="t(meta.labelKey)"
          :value="meta.code"
        />
      </el-select>
    </el-form-item>

    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('site_timezone') }">{{
          t('setting.basic.siteTimezone')
        }}</span>
      </template>
      <el-select v-model="form.site_timezone" :disabled="loading" style="width: 260px">
        <el-option v-for="tz in TIMEZONE_OPTIONS" :key="tz" :label="tz" :value="tz" />
      </el-select>
    </el-form-item>

    <el-divider content-position="left">{{ t('setting.basic.divAuthor') }}</el-divider>

    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('author') }">{{
          t('setting.basic.authorName')
        }}</span>
      </template>
      <el-input
        v-model="form.author"
        :placeholder="t('setting.basic.authorName')"
        :disabled="loading"
      />
    </el-form-item>

    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('author_email') }">{{
          t('setting.basic.authorEmail')
        }}</span>
      </template>
      <el-input
        v-model="form.author_email"
        :placeholder="t('setting.basic.authorEmailPlaceholder')"
        :disabled="loading"
      />
    </el-form-item>

    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('author_desc') }">{{
          t('setting.basic.authorDesc')
        }}</span>
      </template>
      <el-input
        v-model="form.author_desc"
        type="textarea"
        :rows="3"
        :placeholder="t('setting.basic.authorDescPlaceholder')"
        :disabled="loading"
      />
    </el-form-item>

    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('home_url') }">{{
          t('setting.basic.homeUrl')
        }}</span>
      </template>
      <el-input
        v-model="form.home_url"
        :placeholder="t('setting.basic.homeUrlPlaceholder')"
        :disabled="loading"
      />
    </el-form-item>

    <div class="image-row">
      <el-form-item>
        <template #label>
          <span :class="{ 'field-modified': isFieldModified('author_avatar') }">{{
            t('setting.basic.authorAvatar')
          }}</span>
        </template>
        <ImageUploader
          ref="authorAvatarUploaderRef"
          v-model="form.author_avatar"
          upload-type="owner_avatar"
          width="120px"
          height="120px"
          :disabled="loading"
        />
      </el-form-item>
    </div>

    <el-divider content-position="left">{{ t('setting.basic.divRecord') }}</el-divider>

    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('icp') }">{{
          t('setting.basic.icp')
        }}</span>
      </template>
      <el-input v-model="form.icp" :placeholder="t('setting.basic.icp')" :disabled="loading" />
    </el-form-item>

    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('police_record') }">{{
          t('setting.basic.policeRecord')
        }}</span>
      </template>
      <el-input
        v-model="form.police_record"
        :placeholder="t('setting.basic.policeRecord')"
        :disabled="loading"
      />
    </el-form-item>

    <el-divider content-position="left">{{ t('setting.basic.divExtension') }}</el-divider>

    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('emojis') }">{{
          t('setting.basic.emojis')
        }}</span>
      </template>
      <el-input
        v-model="form.emojis"
        :placeholder="t('setting.basic.emojisPlaceholder')"
        :disabled="loading"
      />
    </el-form-item>

    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('meting_api') }">Meting-API</span>
      </template>
      <el-input
        v-model="form.meting_api"
        :placeholder="t('setting.basic.metingApiPlaceholder')"
        :disabled="loading"
      />
    </el-form-item>

    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('cravatar_url') }">Cravatar URL</span>
      </template>
      <el-input
        v-model="form.cravatar_url"
        :placeholder="t('setting.basic.cravatarUrlPlaceholder')"
        :disabled="loading"
      />
    </el-form-item>

    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('ip_api_url') }">{{
          t('setting.basic.ipApiUrl')
        }}</span>
      </template>
      <el-input
        v-model="form.ip_api_url"
        :placeholder="t('setting.basic.ipApiUrlPlaceholder')"
        :disabled="loading"
      />
    </el-form-item>

    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('cover_maker_api') }">{{
          t('setting.basic.coverMakerApi')
        }}</span>
      </template>
      <el-input
        v-model="form.cover_maker_api"
        :placeholder="t('setting.basic.coverMakerApiPlaceholder')"
        :disabled="loading"
      />
    </el-form-item>

    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('worker_proxy') }">{{
          t('setting.basic.workerProxy')
        }}</span>
      </template>
      <el-input
        v-model="form.worker_proxy"
        :placeholder="t('setting.basic.workerProxyPlaceholder')"
        :disabled="loading"
      />
    </el-form-item>

    <el-divider content-position="left">{{ t('setting.basic.divSystemUrl') }}</el-divider>

    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('admin_url') }">{{
          t('setting.basic.adminUrl')
        }}</span>
      </template>
      <el-input
        v-model="form.admin_url"
        :placeholder="t('setting.basic.adminUrlPlaceholder')"
        :disabled="loading"
      />
    </el-form-item>

    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('blog_url') }">{{
          t('setting.basic.blogUrl')
        }}</span>
      </template>
      <el-input
        v-model="form.blog_url"
        :placeholder="t('setting.basic.blogUrlPlaceholder')"
        :disabled="loading"
      />
    </el-form-item>

    <el-divider content-position="left">{{ t('setting.basic.divCustomCode') }}</el-divider>

    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('custom_head') }">{{
          t('setting.basic.customHead')
        }}</span>
      </template>
      <el-input
        v-model="form.custom_head"
        type="textarea"
        :rows="4"
        :placeholder="t('setting.basic.customHeadPlaceholder')"
        :disabled="loading"
      />
    </el-form-item>

    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('custom_body') }">{{
          t('setting.basic.customBody')
        }}</span>
      </template>
      <el-input
        v-model="form.custom_body"
        type="textarea"
        :rows="4"
        :placeholder="t('setting.basic.customBodyPlaceholder')"
        :disabled="loading"
      />
    </el-form-item>
  </el-form>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import ImageUploader from '@/components/common/ImageUploader.vue';
import { t } from '@/utils/i18n';
import type { BasicForm } from '@/types/setting';

// 站点支持的语言
const SITE_LANGUAGES = [
  { code: 'zh', labelKey: 'setting.basic.langZh' },
  { code: 'zh-TW', labelKey: 'setting.basic.langZHTW' },
  { code: 'ja', labelKey: 'setting.basic.langJa' },
  { code: 'en', labelKey: 'setting.basic.langEn' },
] as const;

const form = defineModel<BasicForm>('form', { required: true });

// 常用站点时区（IANA 名称）
const TIMEZONE_OPTIONS = [
  // 亚洲
  'Asia/Shanghai',
  'Asia/Hong_Kong',
  'Asia/Taipei',
  'Asia/Tokyo',
  'Asia/Seoul',
  'Asia/Singapore',
  'Asia/Bangkok',
  'Asia/Jakarta',
  'Asia/Kuala_Lumpur',
  'Asia/Kolkata',
  'Asia/Dubai',
  // 欧洲
  'Europe/London',
  'Europe/Paris',
  'Europe/Berlin',
  'Europe/Moscow',
  // 美洲
  'America/New_York',
  'America/Chicago',
  'America/Los_Angeles',
  'America/Sao_Paulo',
  // 大洋洲
  'Australia/Sydney',
  'Pacific/Auckland',
  // 其它
  'UTC',
];

defineProps<{
  loading?: boolean;
  isFieldModified: (key: string) => boolean;
}>();

// 图片上传器引用
const authorAvatarUploaderRef = ref<InstanceType<typeof ImageUploader>>();
const faviconUploaderRef = ref<InstanceType<typeof ImageUploader>>();

// 暴露给父组件使用
defineExpose({
  authorAvatarUploaderRef,
  faviconUploaderRef,
});
</script>

<style lang="scss" scoped>
.setting-form {
  .image-row {
    display: flex;
    gap: 40px;

    .el-form-item {
      margin-bottom: 22px;
    }
  }
}

// 移动端适配
@media (max-width: 768px) {
  .setting-form {
    .image-row {
      flex-direction: column;
      gap: 0;
    }
  }

  :deep(.el-form-item__label) {
    width: 100px !important;
    font-size: 13px;
  }
}
</style>
