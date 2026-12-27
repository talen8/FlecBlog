<template>
  <div class="admin-login">
    <div class="login-container">
      <div class="login-card">
        <div class="top-actions">
          <button type="button" :title="t('layout.switchTheme')" @click="cycleMode">
            <i :class="themeIcon"></i>
          </button>
          <el-dropdown class="language-switch" trigger="click" @command="setLanguage">
            <button type="button" :title="t('layout.switchLanguage')">
              <i class="ri-translate-2"></i>
            </button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item
                  v-for="meta in LANGUAGES"
                  :key="meta.code"
                  :command="meta.code"
                  :disabled="currentLanguage.code === meta.code"
                >
                  {{ t(meta.labelKey) }}
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
        <div class="login-header">
          <h1>{{ t('login.title') }}</h1>
          <p>{{ t('login.subtitle') }}</p>
        </div>
        <div class="login-form">
          <div class="form-item">
            <i class="ri-user-line"></i>
            <input
              type="text"
              v-model="formState.email"
              :placeholder="t('login.emailPlaceholder')"
              @keyup.enter="handleLogin"
            />
          </div>
          <div class="form-item">
            <i class="ri-lock-line"></i>
            <input
              type="password"
              v-model="formState.password"
              :placeholder="t('login.passwordPlaceholder')"
              @keyup.enter="handleLogin"
            />
          </div>
          <button class="submit-btn" :disabled="loading" @click="handleLogin">
            <span v-if="!loading">{{ t('login.submit') }}</span>
            <span v-else class="loading-text">
              <i class="ri-loader-4-line"></i>
              {{ t('login.submitting') }}
            </span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { login } from '@/api/user';
import { fetchUserInfo, setAccessToken, clearAuthState } from '@/utils/auth';
import { getLanguage, LANGUAGES, setLanguage, t } from '@/utils/i18n';
import { useTheme } from '@/composables/useTheme';
import type { LoginParams } from '@/types/user';

const router = useRouter();
const currentLanguage = getLanguage();
const { mode, cycleMode } = useTheme();
const themeIcon = computed(() => {
  if (mode.value === 'light') return 'ri-sun-line';
  if (mode.value === 'dark') return 'ri-moon-line';
  return 'ri-computer-line';
});
const loading = ref(false);
const formState = reactive<LoginParams>({
  email: '',
  password: '',
});

const handleLogin = async () => {
  if (!formState.email || !formState.password) {
    ElMessage.warning(t('login.required'));
    return;
  }

  loading.value = true;
  try {
    const { access_token } = await login(formState);
    setAccessToken(access_token);
    await fetchUserInfo();
    ElMessage.success(t('login.success'));
    router.push('/');
  } catch (error) {
    clearAuthState();
    ElMessage.error(error instanceof Error ? error.message : t('login.failed'));
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped lang="scss">
.admin-login {
  --login-bg: #f8fafc;
  --login-decor: #e2e8f0;
  --login-card-bg: #fff;
  --login-card-border: #e2e8f0;
  --login-card-shadow: 0 4px 24px rgba(0, 0, 0, 0.06);
  --login-text: #1e293b;
  --login-muted: #64748b;
  --login-icon: #94a3b8;
  --login-input-bg: #f8fafc;
  --login-hover-bg: #f1f5f9;
  --login-btn-bg: #1e293b;
  --login-btn-hover: #334155;
  --login-focus-ring: rgba(30, 41, 59, 0.1);

  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: var(--login-bg);
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: -50%;
    right: -20%;
    width: 600px;
    height: 600px;
    background: var(--login-decor);
    border-radius: 50%;
    opacity: 0.5;
  }

  &::after {
    content: '';
    position: absolute;
    bottom: -30%;
    left: -10%;
    width: 400px;
    height: 400px;
    background: var(--login-decor);
    border-radius: 50%;
    opacity: 0.5;
  }
}

html.dark .admin-login {
  --login-bg: var(--el-bg-color-page);
  --login-decor: var(--el-fill-color);
  --login-card-bg: var(--el-bg-color);
  --login-card-border: var(--el-border-color-light);
  --login-card-shadow: var(--el-box-shadow-light);
  --login-text: var(--el-text-color-primary);
  --login-muted: var(--el-text-color-secondary);
  --login-icon: var(--el-text-color-placeholder);
  --login-input-bg: var(--el-fill-color-light);
  --login-hover-bg: var(--el-fill-color);
  --login-btn-bg: var(--el-color-primary);
  --login-btn-hover: var(--el-color-primary-light-3);
  --login-focus-ring: rgba(64, 158, 255, 0.2);
}

.login-container {
  width: 100%;
  max-width: 400px;
  padding: 20px;
  position: relative;
  z-index: 1;
}

.login-card {
  position: relative;
  background: var(--login-card-bg);
  border-radius: 16px;
  box-shadow: var(--login-card-shadow);
  padding: 48px 40px;
  border: 1px solid var(--login-card-border);
}

.top-actions {
  position: absolute;
  top: 16px;
  right: 16px;
  display: flex;
  align-items: center;
  gap: 8px;

  button {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border: none;
    background: transparent;
    color: var(--login-icon);
    font-size: 18px;
    cursor: pointer;
    border-radius: 4px;
    transition:
      background-color 0.3s,
      color 0.3s;

    &:hover {
      background-color: var(--login-hover-bg);
      color: var(--login-text);
    }
  }
}

.login-header {
  text-align: center;
  margin-bottom: 36px;

  h1 {
    font-size: 24px;
    color: var(--login-text);
    margin-bottom: 8px;
    font-weight: 600;
  }

  p {
    color: var(--login-muted);
    font-size: 14px;
  }
}

.login-form {
  .form-item {
    position: relative;
    margin-bottom: 20px;

    i {
      position: absolute;
      left: 14px;
      top: 50%;
      transform: translateY(-50%);
      color: var(--login-icon);
      font-size: 18px;
    }

    input {
      width: 100%;
      height: 48px;
      line-height: 48px;
      padding: 0 16px 0 44px;
      border: 1px solid var(--login-card-border);
      border-radius: 10px;
      color: var(--login-text);
      font-size: 15px;
      background: var(--login-input-bg);
      transition: all 0.2s ease;

      &:focus {
        border-color: var(--login-text);
        background: var(--login-card-bg);
        box-shadow: 0 0 0 3px var(--login-focus-ring);
      }

      &::placeholder {
        color: var(--login-icon);
      }
    }
  }

  .submit-btn {
    width: 100%;
    height: 48px;
    background: var(--login-btn-bg);
    border: none;
    border-radius: 10px;
    color: #fff;
    font-size: 16px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s ease;
    margin-top: 8px;

    &:hover:not(:disabled) {
      background: var(--login-btn-hover);
    }

    &:active:not(:disabled) {
      transform: scale(0.98);
    }

    &:disabled {
      opacity: 0.7;
      cursor: not-allowed;
    }

    .loading-text {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;

      i {
        animation: spin 1s linear infinite;
        position: static;
        transform: none;
        color: #fff;
        font-size: 16px;
      }
    }
  }
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }

  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 768px) {
  .admin-login {
    &::before,
    &::after {
      display: none;
    }
  }

  .login-container {
    max-width: 100%;
    padding: 16px;
  }

  .login-card {
    padding: 36px 24px;
    border-radius: 12px;
  }

  .login-header {
    margin-bottom: 28px;

    h1 {
      font-size: 22px;
    }

    p {
      font-size: 13px;
    }
  }

  .login-form {
    .form-item {
      margin-bottom: 16px;

      input {
        height: 44px;
        font-size: 14px;
      }
    }

    .submit-btn {
      height: 44px;
      font-size: 15px;
    }
  }
}
</style>
