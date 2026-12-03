<template>
  <el-form :model="form" label-width="120px" class="setting-form">
    <el-divider content-position="left">{{ t('setting.notification.divEmail') }}</el-divider>

    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('email_host') }">{{
          t('setting.notification.host')
        }}</span>
      </template>
      <el-input
        v-model="form.email_host"
        :placeholder="t('setting.notification.hostPlaceholder')"
        :disabled="loading"
      />
    </el-form-item>

    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('email_port') }">{{
          t('setting.notification.port')
        }}</span>
      </template>
      <el-input
        v-model="form.email_port"
        type="number"
        :placeholder="t('setting.notification.portPlaceholder')"
        :disabled="loading"
      />
    </el-form-item>

    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('email_secure') }">{{
          t('setting.notification.security')
        }}</span>
      </template>
      <el-select
        v-model="form.email_secure"
        :placeholder="t('setting.notification.securityPlaceholder')"
        :disabled="loading"
        style="width: 100%"
      >
        <el-option label="SSL/TLS" value="ssl" />
        <el-option label="STARTTLS" value="starttls" />
        <el-option :label="t('setting.notification.securityNone')" value="none" />
      </el-select>
    </el-form-item>

    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('email_username') }">{{
          t('setting.notification.username')
        }}</span>
      </template>
      <el-input
        v-model="form.email_username"
        :placeholder="t('setting.notification.usernamePlaceholder')"
        :disabled="loading"
      />
    </el-form-item>

    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('email_password') }">{{
          t('setting.notification.password')
        }}</span>
      </template>
      <el-input
        v-model="form.email_password"
        type="password"
        show-password
        :placeholder="t('setting.notification.passwordPlaceholder')"
        :disabled="loading"
        autocomplete="new-password"
      />
    </el-form-item>

    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('email_from') }">{{
          t('setting.notification.sender')
        }}</span>
      </template>
      <el-input
        v-model="form.email_from"
        :placeholder="t('setting.notification.senderPlaceholder')"
        :disabled="loading"
      />
    </el-form-item>

    <el-divider content-position="left">{{ t('setting.notification.divFeishu') }}</el-divider>

    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('feishu_webhook_url') }">{{
          t('setting.notification.webhookUrl')
        }}</span>
      </template>
      <el-input
        v-model="form.feishu_webhook_url"
        placeholder="https://open.feishu.cn/open-apis/bot/v2/hook/xxxxx"
        :disabled="loading"
      />
    </el-form-item>

    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('feishu_secret') }">{{
          t('setting.notification.signSecret')
        }}</span>
      </template>
      <el-input
        v-model="form.feishu_secret"
        type="password"
        show-password
        :placeholder="t('setting.notification.signSecretPlaceholder')"
        :disabled="loading"
        autocomplete="new-password"
      />
    </el-form-item>

    <el-divider content-position="left">Telegram</el-divider>

    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('telegram_bot_token') }">Bot Token</span>
      </template>
      <el-input
        v-model="form.telegram_bot_token"
        type="password"
        show-password
        placeholder="123456:ABC-DEF..."
        :disabled="loading"
        autocomplete="new-password"
      />
    </el-form-item>

    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('telegram_chat_id') }">Chat ID</span>
      </template>
      <el-input v-model="form.telegram_chat_id" placeholder="-1001234567890" :disabled="loading" />
    </el-form-item>
  </el-form>
</template>

<script setup lang="ts">
import { t } from '@/utils/i18n';
import type { NotificationForm } from '@/types/setting';

const form = defineModel<NotificationForm>('form', { required: true });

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
