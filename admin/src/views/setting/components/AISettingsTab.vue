<template>
  <el-form :model="form" label-width="120px" class="setting-form" autocomplete="off">
    <el-divider content-position="left">{{ t('setting.ai.divBasic') }}</el-divider>

    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('base_url') }">{{
          t('setting.ai.apiEndpoint')
        }}</span>
      </template>
      <el-input
        v-model="form.base_url"
        name="ai-endpoint"
        autocomplete="off"
        :placeholder="t('setting.ai.apiEndpointPlaceholder')"
        :disabled="loading"
      />
    </el-form-item>

    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('api_key') }">{{
          t('setting.ai.apiKey')
        }}</span>
      </template>
      <el-input
        v-model="form.api_key"
        name="ai-secret"
        type="password"
        show-password
        :placeholder="t('setting.ai.apiKeyPlaceholder')"
        :disabled="loading"
        autocomplete="new-password"
      />
    </el-form-item>

    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('model') }">{{
          t('setting.ai.modelName')
        }}</span>
      </template>
      <el-input
        v-model="form.model"
        :placeholder="t('setting.ai.modelPlaceholder')"
        :disabled="loading"
      />
    </el-form-item>

    <el-form-item label=" ">
      <el-button :loading="testing" @click="handleTest">{{
        t('setting.ai.testConnection')
      }}</el-button>
    </el-form-item>

    <el-divider content-position="left">{{ t('setting.ai.divPrompt') }}</el-divider>

    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('summary_prompt') }">{{
          t('setting.ai.summaryPrompt')
        }}</span>
      </template>
      <el-input
        v-model="form.summary_prompt"
        type="textarea"
        :rows="5"
        :placeholder="t('setting.ai.summaryPromptPlaceholder')"
        :disabled="loading"
      />
    </el-form-item>

    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('ai_summary_prompt') }">{{
          t('setting.ai.aiSummaryPrompt')
        }}</span>
      </template>
      <el-input
        v-model="form.ai_summary_prompt"
        type="textarea"
        :rows="5"
        :placeholder="t('setting.ai.aiSummaryPromptPlaceholder')"
        :disabled="loading"
      />
    </el-form-item>

    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('title_prompt') }">{{
          t('setting.ai.titlePrompt')
        }}</span>
      </template>
      <el-input
        v-model="form.title_prompt"
        type="textarea"
        :rows="5"
        :placeholder="t('setting.ai.titlePromptPlaceholder')"
        :disabled="loading"
      />
    </el-form-item>

    <el-divider content-position="left">MCP</el-divider>

    <el-form-item>
      <template #label>
        <span :class="{ 'field-modified': isFieldModified('mcp_secret') }">Secret</span>
      </template>
      <el-input
        v-model="form.mcp_secret"
        type="password"
        show-password
        readonly
        :placeholder="t('setting.ai.mcpSecretPlaceholder')"
      >
        <template #append>
          <el-button
            type="warning"
            plain
            :disabled="loading || resetting"
            :loading="resetting"
            @click="resetSecret"
            >{{ t('common.reset') }}</el-button
          >
        </template>
      </el-input>
    </el-form-item>
  </el-form>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { testAIConfig } from '@/api/ai';
import { resetMCPSecret } from '@/api/sysconfig';
import { t } from '@/utils/i18n';
import type { AIForm } from '@/types/setting';

const form = defineModel<AIForm>('form', { required: true });

defineProps<{
  loading?: boolean;
  isFieldModified: (key: string) => boolean;
}>();

const testing = ref(false);
const resetting = ref(false);

const handleTest = async () => {
  testing.value = true;
  try {
    await testAIConfig({
      base_url: form.value.base_url,
      api_key: form.value.api_key,
      model: form.value.model,
    });
    ElMessage.success(t('setting.ai.testSuccess'));
  } catch (error: unknown) {
    ElMessage.error((error as Error)?.message || t('setting.ai.testFailed'));
  } finally {
    testing.value = false;
  }
};

const resetSecret = async () => {
  try {
    await ElMessageBox.confirm(
      t('setting.ai.resetConfirmMessage'),
      t('setting.ai.resetConfirmTitle'),
      {
        type: 'warning',
        confirmButtonText: t('setting.ai.confirmReset'),
        cancelButtonText: t('common.cancel'),
      }
    );
  } catch {
    return;
  }

  resetting.value = true;
  try {
    const data = await resetMCPSecret();
    form.value.mcp_secret = data.secret || '';
  } catch (error: unknown) {
    ElMessage.error((error as Error)?.message || t('setting.ai.resetFailed'));
  } finally {
    resetting.value = false;
  }
};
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
