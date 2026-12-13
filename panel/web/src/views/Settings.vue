<template>
  <section class="page-container">
    <header class="page-header">
      <h1>系统设置</h1>
      <t-button theme="primary" :loading="saving" @click="onSave">保存</t-button>
    </header>

    <t-loading :loading="loading" size="small">
      <t-form
        :data="form"
        :label-width="140"
        label-align="right"
        class="settings-form"
      >
        <t-card :bordered="false" title="GitHub">
          <t-form-item label="GitHub 仓库" name="github_repo" tips="用于同步 GitHub Release 的仓库">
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
        </t-card>

        <t-card :bordered="false" title="AI 服务">
          <t-form-item
            label="接口地址"
            name="ai_base_url"
            tips="OpenAI 兼容接口地址"
          >
            <t-input
              v-model="form.ai_base_url"
              placeholder="https://api.openai.com/v1"
              autocomplete="off"
            />
          </t-form-item>
          <t-form-item label="密钥" name="ai_api_key" tips="配置后客户端即可使用 AI 能力">
            <t-input
              v-model="form.ai_api_key"
              type="password"
              placeholder="sk-xxxx"
              autocomplete="off"
            />
          </t-form-item>
          <t-form-item label="模型" name="ai_model" tips="OpenAI 兼容接口使用的模型名称">
            <t-input v-model="form.ai_model" placeholder="gpt-4o-mini" autocomplete="off" />
          </t-form-item>
        </t-card>

        <t-card :bordered="false" title="Telegram 存储">
          <t-form-item
            label="Bot Token"
            name="telegram_bot_token"
            tips="在 @BotFather 创建机器人后获取"
          >
            <t-input
              v-model="form.telegram_bot_token"
              type="password"
              placeholder="123456:ABC-DEF..."
              autocomplete="off"
            />
          </t-form-item>
          <t-form-item
            label="Chat ID"
            name="telegram_chat_id"
            tips="频道用户名或数字 ID，机器人需为频道管理员"
          >
            <t-input
              v-model="form.telegram_chat_id"
              placeholder="-1001234567890"
              autocomplete="off"
            />
          </t-form-item>
        </t-card>
      </t-form>
    </t-loading>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { getSettings, saveSettings } from '@/api'
import { notifySuccess, runWithFlag } from '@/composables'
import type { Settings } from '@/types/settings'

defineOptions({ name: 'SettingsView' })

const loading = ref(false)
const saving = ref(false)
const form = ref<Settings>({
  github_repo: '',
  github_token: '',
  ai_base_url: '',
  ai_api_key: '',
  ai_model: '',
  telegram_bot_token: '',
  telegram_chat_id: '',
})

async function load() {
  await runWithFlag(loading, async () => {
    form.value = await getSettings()
  })
}

async function onSave() {
  await runWithFlag(saving, async () => {
    // 空字符串表示清空
    await saveSettings(form.value)
    notifySuccess('设置已保存')
  })
}

onMounted(load)
</script>

<style scoped>
.settings-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
</style>