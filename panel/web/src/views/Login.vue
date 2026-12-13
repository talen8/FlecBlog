<template>
  <div class="login-page">
    <t-card class="login-card" :bordered="false">
      <div class="login-brand">
        <img class="brand-logo" src="/logo.png" alt="" />
        <span class="brand-text">FlecPanel</span>
      </div>

      <t-form :data="form" label-align="top">
        <t-form-item label="用户名" name="username">
          <t-input
            v-model="form.username"
            placeholder="请输入用户名"
            autocomplete="username"
            @enter="onSubmit"
          />
        </t-form-item>
        <t-form-item label="密码" name="password">
          <t-input
            v-model="form.password"
            type="password"
            placeholder="请输入密码"
            autocomplete="current-password"
            @enter="onSubmit"
          />
        </t-form-item>
        <t-button class="login-submit" theme="primary" block :loading="submitting" @click="onSubmit">登录</t-button>
      </t-form>
    </t-card>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { login } from '@/api'
import { notifyError } from '@/composables'

defineOptions({ name: 'LoginView' })

const router = useRouter()
const submitting = ref(false)
const form = ref({ username: '', password: '' })

/** 提交登录 */
async function onSubmit() {
  if (!form.value.username || !form.value.password) {
    notifyError('请输入用户名和密码')
    return
  }

  submitting.value = true
  try {
    await login(form.value.username, form.value.password)
    await router.replace('/')
  } catch (error) {
    notifyError(error)
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.login-page {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100vh;
  background: var(--td-bg-color-page);
}

.login-card {
  width: 360px;
}

.login-brand {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 24px;
}

.login-submit {
  margin-top: 24px;
}

.brand-logo {
  height: 28px;
  width: auto;
}

.brand-text {
  margin-left: 8px;
  font-size: 18px;
  font-weight: 600;
  color: var(--td-text-color-primary);
  white-space: nowrap;
}
</style>
