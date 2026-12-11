<template>
  <section class="page-container">
    <header class="page-header">
      <h1>系统设置</h1>
    </header>

    <t-card :bordered="false" class="settings-card">
      <t-loading :loading="loading" size="small">
        <t-form
          :data="form"
          :label-width="140"
          label-align="right"
        >
          <t-form-item label="GitHub 仓库" name="github_repo" tips="Release 在版本管理页手动同步">
            <t-input v-model="form.github_repo" placeholder="owner/repo" autocomplete="off" />
          </t-form-item>
          <t-form-item label="GitHub Token" name="github_token" tips="可选，用于提高 API 速率限制">
            <t-input
              v-model="form.github_token"
              type="password"
              placeholder="ghp_xxxx"
              autocomplete="off"
            />
          </t-form-item>

          <t-divider />

          <t-form-item
            label="AI 接口地址"
            name="ai_base_url"
            tips="OpenAI 兼容接口，如 https://api.openai.com/v1"
          >
            <t-input
              v-model="form.ai_base_url"
              placeholder="https://api.openai.com/v1"
              autocomplete="off"
            />
          </t-form-item>
          <t-form-item label="AI 密钥" name="ai_api_key" tips="配置后客户端即可使用 AI 能力">
            <t-input
              v-model="form.ai_api_key"
              type="password"
              placeholder="sk-xxxx"
              autocomplete="off"
            />
          </t-form-item>
          <t-form-item label="AI 模型" name="ai_model" tips="如 gpt-4o-mini">
            <t-input v-model="form.ai_model" placeholder="gpt-4o-mini" autocomplete="off" />
          </t-form-item>

          <t-divider />

          <t-form-item
            label="托管存储地址"
            name="hosted_storage_url"
            tips="托管存储服务地址，使用托管存储时必填"
          >
            <t-input
              v-model="form.hosted_storage_url"
              placeholder="https://your-storage.example.com"
              autocomplete="off"
            />
          </t-form-item>
          <t-form-item
            label="托管存储 Token"
            name="hosted_storage_token"
            tips="需要 upload 权限，在托管存储后台创建"
          >
            <t-input
              v-model="form.hosted_storage_token"
              type="password"
              placeholder="Bearer Token"
              autocomplete="off"
            />
          </t-form-item>
        </t-form>
      </t-loading>

      <div class="settings-footer">
        <t-button theme="primary" :loading="saving" @click="onSave">保存</t-button>
      </div>
    </t-card>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { getSettings, saveSettings } from '@/api'
import { notifySuccess, runWithFlag } from '@/composables'
import type { AppSettings } from '@/types'

defineOptions({ name: 'SettingsView' })

const loading = ref(false)
const saving = ref(false)
const form = ref<AppSettings>({
  github_repo: '',
  github_token: '',
  ai_base_url: '',
  ai_api_key: '',
  ai_model: '',
  hosted_storage_url: '',
  hosted_storage_token: '',
})

async function load() {
  await runWithFlag(loading, async () => {
    form.value = await getSettings()
  })
}

async function onSave() {
  await runWithFlag(saving, async () => {
    // 空字符串表示清空，与后端 PUT 语义保持一致
    await saveSettings(form.value)
    notifySuccess('设置已保存')
  })
}

onMounted(load)
</script>

<style scoped>
.settings-card {
  max-width: 640px;
}

.settings-footer {
  margin-top: 8px;
}
</style>