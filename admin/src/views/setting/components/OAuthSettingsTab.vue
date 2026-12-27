<template>
  <el-form :model="form" label-width="140px" class="setting-form">
    <el-divider content-position="left">{{ t('setting.oauth.divGithub') }}</el-divider>
    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('github.enabled') }">{{
          t('setting.oauth.enableGithub')
        }}</span>
      </template>
      <el-switch
        v-model="form['github.enabled']"
        active-value="true"
        inactive-value="false"
        :disabled="loading"
      />
    </el-form-item>
    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('github.client_id') }">Client ID</span>
      </template>
      <el-input
        v-model="form['github.client_id']"
        placeholder="GitHub Client ID"
        :disabled="loading"
      />
    </el-form-item>
    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('github.client_secret') }"
          >Client Secret</span
        >
      </template>
      <el-input
        v-model="form['github.client_secret']"
        type="password"
        show-password
        placeholder="GitHub Client Secret"
        :disabled="loading"
        autocomplete="off"
      />
    </el-form-item>
    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('github.redirect_url') }">{{
          t('setting.oauth.redirectUrl')
        }}</span>
      </template>
      <el-input
        v-model="form['github.redirect_url']"
        :placeholder="t('setting.oauth.redirectUrlPlaceholder', { provider: 'github' })"
        :disabled="loading"
      />
    </el-form-item>

    <el-divider content-position="left">{{ t('setting.oauth.divGoogle') }}</el-divider>
    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('google.enabled') }">{{
          t('setting.oauth.enableGoogle')
        }}</span>
      </template>
      <el-switch
        v-model="form['google.enabled']"
        active-value="true"
        inactive-value="false"
        :disabled="loading"
      />
    </el-form-item>
    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('google.client_id') }">Client ID</span>
      </template>
      <el-input
        v-model="form['google.client_id']"
        placeholder="Google Client ID"
        :disabled="loading"
      />
    </el-form-item>
    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('google.client_secret') }"
          >Client Secret</span
        >
      </template>
      <el-input
        v-model="form['google.client_secret']"
        type="password"
        show-password
        placeholder="Google Client Secret"
        :disabled="loading"
        autocomplete="off"
      />
    </el-form-item>
    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('google.redirect_url') }">{{
          t('setting.oauth.redirectUrl')
        }}</span>
      </template>
      <el-input
        v-model="form['google.redirect_url']"
        :placeholder="t('setting.oauth.redirectUrlPlaceholder', { provider: 'google' })"
        :disabled="loading"
      />
    </el-form-item>

    <el-divider content-position="left">{{ t('setting.oauth.divQq') }}</el-divider>
    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('qq.enabled') }">{{
          t('setting.oauth.enableQq')
        }}</span>
      </template>
      <el-switch
        v-model="form['qq.enabled']"
        active-value="true"
        inactive-value="false"
        :disabled="loading"
      />
    </el-form-item>
    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('qq.client_id') }">AppID</span>
      </template>
      <el-input
        v-model="form['qq.client_id']"
        :placeholder="t('setting.oauth.qqAppIdPlaceholder')"
        :disabled="loading"
      />
    </el-form-item>
    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('qq.client_secret') }">AppKey</span>
      </template>
      <el-input
        v-model="form['qq.client_secret']"
        type="password"
        show-password
        :placeholder="t('setting.oauth.qqAppKeyPlaceholder')"
        :disabled="loading"
        autocomplete="off"
      />
    </el-form-item>
    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('qq.redirect_url') }">{{
          t('setting.oauth.redirectUrl')
        }}</span>
      </template>
      <el-input
        v-model="form['qq.redirect_url']"
        :placeholder="t('setting.oauth.redirectUrlPlaceholder', { provider: 'qq' })"
        :disabled="loading"
      />
    </el-form-item>

    <el-divider content-position="left">{{ t('setting.oauth.divMicrosoft') }}</el-divider>
    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('microsoft.enabled') }">{{
          t('setting.oauth.enableMicrosoft')
        }}</span>
      </template>
      <el-switch
        v-model="form['microsoft.enabled']"
        active-value="true"
        inactive-value="false"
        :disabled="loading"
      />
    </el-form-item>
    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('microsoft.client_id') }">Client ID</span>
      </template>
      <el-input
        v-model="form['microsoft.client_id']"
        placeholder="Microsoft Application (client) ID"
        :disabled="loading"
      />
    </el-form-item>
    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('microsoft.client_secret') }"
          >Client Secret</span
        >
      </template>
      <el-input
        v-model="form['microsoft.client_secret']"
        type="password"
        show-password
        placeholder="Microsoft Client Secret"
        :disabled="loading"
        autocomplete="off"
      />
    </el-form-item>
    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('microsoft.redirect_url') }">{{
          t('setting.oauth.redirectUrl')
        }}</span>
      </template>
      <el-input
        v-model="form['microsoft.redirect_url']"
        :placeholder="t('setting.oauth.redirectUrlPlaceholder', { provider: 'microsoft' })"
        :disabled="loading"
      />
    </el-form-item>

    <el-divider content-position="left">{{ t('setting.oauth.divWechat') }}</el-divider>
    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('wechat.enabled') }">{{
          t('setting.oauth.enableWechat')
        }}</span>
      </template>
      <el-switch
        v-model="form['wechat.enabled']"
        active-value="true"
        inactive-value="false"
        :disabled="loading"
      />
    </el-form-item>
    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('wechat.appid') }">AppID</span>
      </template>
      <el-input
        v-model="form['wechat.appid']"
        :placeholder="t('setting.oauth.wechatAppIdPlaceholder')"
        :disabled="loading"
      />
    </el-form-item>
    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('wechat.secret') }">AppSecret</span>
      </template>
      <el-input
        v-model="form['wechat.secret']"
        type="password"
        show-password
        :placeholder="t('setting.oauth.wechatAppSecretPlaceholder')"
        :disabled="loading"
        autocomplete="off"
      />
    </el-form-item>

    <el-divider content-position="left">{{ t('setting.oauth.divOidc') }}</el-divider>
    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('oidc.enabled') }">{{
          t('setting.oauth.enableOidc')
        }}</span>
      </template>
      <el-switch
        v-model="form['oidc.enabled']"
        active-value="true"
        inactive-value="false"
        :disabled="loading"
      />
    </el-form-item>
    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('oidc.issuer_url') }">Issuer URL</span>
      </template>
      <el-input
        v-model="form['oidc.issuer_url']"
        placeholder="https://your-casdoor.example.com/.well-known/openid-configuration"
        :disabled="loading"
      />
    </el-form-item>
    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('oidc.client_id') }">Client ID</span>
      </template>
      <el-input v-model="form['oidc.client_id']" placeholder="OIDC Client ID" :disabled="loading" />
    </el-form-item>
    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('oidc.client_secret') }"
          >Client Secret</span
        >
      </template>
      <el-input
        v-model="form['oidc.client_secret']"
        type="password"
        show-password
        placeholder="OIDC Client Secret"
        :disabled="loading"
        autocomplete="off"
      />
    </el-form-item>
    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('oidc.redirect_url') }">{{
          t('setting.oauth.redirectUrl')
        }}</span>
      </template>
      <el-input
        v-model="form['oidc.redirect_url']"
        :placeholder="t('setting.oauth.redirectUrlPlaceholder', { provider: 'oidc' })"
        :disabled="loading"
      />
    </el-form-item>
  </el-form>
</template>

<script setup lang="ts">
import { t } from '@/utils/i18n';
import type { OAuthForm } from '@/types/setting';

const form = defineModel<OAuthForm>('form', { required: true });

defineProps<{
  loading?: boolean;
  isFieldModified: (key: string) => boolean;
}>();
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
