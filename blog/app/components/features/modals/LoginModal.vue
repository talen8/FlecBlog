<script setup lang="ts">
defineProps<{
  modelValue: boolean;
}>();

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  loginSuccess: [];
}>();

const mode = ref<'login' | 'register' | 'forgot'>('login');

const { oauthConfig } = useSysConfig();
const {
  loginUser,
  registerUser,
  forgotPassword,
  resetPassword,
  loginWithToken,
  getWechatQrcode,
  getWechatScene,
  getOAuthUrl,
} = useAuthActions();
const route = useRoute();

const currentPath = computed(() => route.fullPath);

const oauthLoading = ref<string | null>(null);

const handleOAuthClick = (provider: string) => {
  oauthLoading.value = provider;
  window.location.href = getOAuthUrl(provider, currentPath.value);
};

// 微信扫码登录
const wechatQR = ref<{
  visible: boolean;
  imageUrl: string;
  scene: string;
  status: string;
  error: string;
}>({
  visible: false,
  imageUrl: '',
  scene: '',
  status: '',
  error: '',
});
let wechatPollTimer: ReturnType<typeof setInterval> | null = null;

const clearWechatPoll = () => {
  if (wechatPollTimer) {
    clearInterval(wechatPollTimer);
    wechatPollTimer = null;
  }
};

const showWechatQR = async () => {
  wechatQR.value = { visible: true, imageUrl: '', scene: '', status: 'loading', error: '' };
  try {
    const { blob, scene } = await getWechatQrcode();
    wechatQR.value.imageUrl = URL.createObjectURL(blob);
    wechatQR.value.scene = scene;
    wechatQR.value.status = 'scanning';
    startWechatPoll(scene);
  } catch {
    wechatQR.value.status = 'error';
    wechatQR.value.error = $t('auth.qrFailed');
  }
};

const startWechatPoll = (scene: string) => {
  clearWechatPoll();
  let elapsed = 0;
  wechatPollTimer = setInterval(async () => {
    elapsed += 2;
    if (elapsed > 300) {
      wechatQR.value.status = 'expired';
      wechatQR.value.error = $t('auth.qrExpired');
      clearWechatPoll();
      return;
    }
    try {
      const res = await getWechatScene(scene);
      if (res.status === 'confirmed' && res.access_token) {
        clearWechatPoll();
        await loginWithToken(res.access_token);
        emit('loginSuccess');
        closeModal();
      } else if (res.status === 'expired') {
        wechatQR.value.status = 'expired';
        wechatQR.value.error = $t('auth.qrExpired');
        clearWechatPoll();
      }
    } catch {
      // 轮询失败静默忽略
    }
  }, 2000);
};

const refreshWechatQR = () => {
  showWechatQR();
};

const backToLoginForm = () => {
  wechatQR.value = { visible: false, imageUrl: '', scene: '', status: '', error: '' };
  clearWechatPoll();
};

const formData = ref({
  email: '',
  nickname: '',
  password: '',
  website: '',
  code: '',
});

const confirmPassword = ref('');
const loading = ref(false);
const errorMessage = ref('');
const successMessage = ref('');
const showPassword = ref(false);
const showConfirmPassword = ref(false);

const sendingCode = ref(false);
const countdown = ref(0);

const { pause: pauseCountdown, resume: startCountdown } = useIntervalFn(
  () => {
    if (--countdown.value <= 0) {
      pauseCountdown();
    }
  },
  1000,
  { immediate: false }
);

const clearMessages = () => {
  errorMessage.value = '';
  successMessage.value = '';
};

const toggleMode = () => {
  mode.value = mode.value === 'login' ? 'register' : 'login';
  clearMessages();
};

const closeModal = () => {
  emit('update:modelValue', false);
  pauseCountdown();
  clearWechatPoll();
  setTimeout(() => {
    formData.value = { email: '', nickname: '', password: '', website: '', code: '' };
    confirmPassword.value = '';
    clearMessages();
    countdown.value = 0;
    mode.value = 'login';
    wechatQR.value = { visible: false, imageUrl: '', scene: '', status: '', error: '' };
  }, 300);
};

const sendCode = async () => {
  if (!formData.value.email.trim()) {
    errorMessage.value = $t('form.enterEmail');
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.value.email)) {
    errorMessage.value = $t('form.invalidEmail');
    return;
  }
  sendingCode.value = true;
  clearMessages();
  try {
    await forgotPassword({ email: formData.value.email });
    successMessage.value = $t('auth.codeSent');
    countdown.value = 60;
    startCountdown();
    setTimeout(() => (successMessage.value = ''), 2000);
  } catch (error: unknown) {
    errorMessage.value = (error as Error).message;
  } finally {
    sendingCode.value = false;
  }
};

const handleSubmit = async () => {
  const { email, nickname, password, website, code } = formData.value;

  if (!email.trim()) {
    errorMessage.value = $t('form.enterEmail');
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errorMessage.value = $t('form.invalidEmail');
    return;
  }

  if (mode.value === 'login') {
    if (!password.trim()) {
      errorMessage.value = $t('form.enterPassword');
      return;
    }
  }

  if (mode.value === 'register') {
    if (!nickname.trim()) {
      errorMessage.value = $t('form.enterNickname');
      return;
    }
    if (nickname.trim().length < 2) {
      errorMessage.value = $t('form.nicknameTooShort');
      return;
    }
    if (nickname.trim().length > 32) {
      errorMessage.value = $t('form.nicknameTooLong');
      return;
    }

    if (!password.trim()) {
      errorMessage.value = $t('form.enterPassword');
      return;
    }
    if (password.length < 6) {
      errorMessage.value = $t('form.passwordTooShort');
      return;
    }
    if (password.length > 32) {
      errorMessage.value = $t('form.passwordTooLong');
      return;
    }

    if (password !== confirmPassword.value) {
      errorMessage.value = $t('form.passwordMismatch');
      return;
    }

    if (website && !/^https?:\/\/.+/.test(website.trim())) {
      errorMessage.value = $t('auth.invalidWebsitePrefix');
      return;
    }
  }

  if (mode.value === 'forgot') {
    if (!password.trim()) {
      errorMessage.value = $t('form.enterPassword');
      return;
    }
    if (password.length < 6) {
      errorMessage.value = $t('form.passwordTooShort');
      return;
    }
    if (password.length > 32) {
      errorMessage.value = $t('form.passwordTooLong');
      return;
    }

    if (password !== confirmPassword.value) {
      errorMessage.value = $t('form.passwordMismatch');
      return;
    }

    if (!code.trim()) {
      errorMessage.value = $t('form.enterCaptcha');
      return;
    }
  }

  loading.value = true;
  clearMessages();

  try {
    if (mode.value === 'login') {
      await loginUser({ email, password });
      emit('loginSuccess');
      closeModal();
    } else if (mode.value === 'register') {
      await registerUser({ email, nickname, password, website });
      emit('loginSuccess');
      closeModal();
    } else {
      await resetPassword({ email, code, password });
      successMessage.value = $t('auth.resetSuccess');
      setTimeout(() => {
        mode.value = 'login';
        clearMessages();
      }, 2000);
    }
  } catch (error: unknown) {
    errorMessage.value = (error as Error).message;
  } finally {
    loading.value = false;
  }
};
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="modelValue" class="modal-overlay" @click.self="closeModal">
        <div class="modal-container">
          <!-- 关闭按钮 -->
          <button class="close-btn" @click="closeModal">
            <i class="ri-close-line" />
          </button>

          <!-- 标题 -->
          <div class="modal-header">
            <i
              :class="
                mode === 'login'
                  ? 'ri-user-line'
                  : mode === 'register'
                    ? 'ri-user-add-line'
                    : 'ri-lock-password-line'
              "
            />
            <h2>
              {{
                mode === 'login'
                  ? $t('auth.welcomeBack')
                  : mode === 'register'
                    ? $t('auth.createAccount')
                    : $t('auth.findPassword')
              }}
            </h2>
            <p>
              {{
                mode === 'login'
                  ? $t('auth.loginToAccount')
                  : mode === 'register'
                    ? $t('auth.createNewAccount')
                    : $t('auth.resetHint')
              }}
            </p>
          </div>

          <!-- 表单 -->
          <form class="login-form" novalidate @submit.prevent="handleSubmit">
            <!-- 邮箱（登录） -->
            <div v-if="mode === 'login'" class="form-group">
              <label><i class="ri-mail-line" />{{ $t('auth.email') }}</label>
              <input
                v-model="formData.email"
                type="email"
                :placeholder="$t('form.enterEmail')"
                :disabled="loading"
                autocomplete="email"
              />
            </div>

            <!-- 邮箱（注册 - 第一行） -->
            <div v-if="mode === 'register'" class="form-group">
              <label><i class="ri-mail-line" />{{ $t('auth.email') }}</label>
              <input
                v-model="formData.email"
                type="email"
                :placeholder="$t('form.enterEmail')"
                :disabled="loading"
                required
                autocomplete="email"
              />
            </div>

            <!-- 昵称和网站地址（注册 - 第二行并排显示） -->
            <div v-if="mode === 'register'" class="form-row">
              <div class="form-group">
                <label><i class="ri-user-line" />{{ $t('auth.nickname') }}</label>
                <input
                  v-model="formData.nickname"
                  type="text"
                  :placeholder="$t('form.enterNickname')"
                  :disabled="loading"
                  required
                />
              </div>
              <div class="form-group">
                <label><i class="ri-global-line" /> {{ $t('auth.websiteOptional') }}</label>
                <input
                  v-model="formData.website"
                  type="url"
                  placeholder="https://example.com"
                  :disabled="loading"
                />
              </div>
            </div>

            <!-- 邮箱（找回密码） -->
            <div v-if="mode === 'forgot'" class="form-group">
              <label><i class="ri-mail-line" />{{ $t('auth.emailAddress') }}</label>
              <div class="email-input-group">
                <input
                  v-model="formData.email"
                  type="email"
                  :placeholder="$t('form.enterRegEmail')"
                  :disabled="loading || sendingCode"
                />
                <button
                  type="button"
                  class="send-code-btn"
                  :disabled="sendingCode || countdown > 0 || loading"
                  @click="sendCode"
                >
                  <i v-if="sendingCode" class="ri-loader-4-line spin" />
                  {{
                    sendingCode
                      ? $t('auth.sendCodeShort')
                      : countdown > 0
                        ? `${countdown}s`
                        : $t('auth.sendCode')
                  }}
                </button>
              </div>
            </div>

            <!-- 验证码 -->
            <div v-if="mode === 'forgot'" class="form-group">
              <label><i class="ri-shield-check-line" />{{ $t('auth.captcha') }}</label>
              <input
                v-model="formData.code"
                type="text"
                :placeholder="$t('form.captchaPlaceholder')"
                :disabled="loading"
              />
            </div>

            <!-- 密码 -->
            <div class="form-group">
              <label
                ><i class="ri-lock-line" />
                {{ mode === 'forgot' ? $t('auth.newPassword') : $t('auth.password') }}</label
              >
              <div class="password-input">
                <input
                  v-model="formData.password"
                  :type="showPassword ? 'text' : 'password'"
                  :placeholder="
                    mode === 'login' ? $t('form.enterPassword') : $t('form.enterPasswordMin')
                  "
                  :disabled="loading"
                />
                <button type="button" class="toggle-password" @click="showPassword = !showPassword">
                  <i :class="showPassword ? 'ri-eye-off-line' : 'ri-eye-line'" />
                </button>
              </div>
            </div>

            <!-- 确认密码 -->
            <div v-if="mode !== 'login'" class="form-group">
              <label><i class="ri-lock-line" />{{ $t('auth.confirmPassword') }}</label>
              <div class="password-input">
                <input
                  v-model="confirmPassword"
                  :type="showConfirmPassword ? 'text' : 'password'"
                  :placeholder="$t('form.reEnterPassword')"
                  :disabled="loading"
                />
                <button
                  type="button"
                  class="toggle-password"
                  @click="showConfirmPassword = !showConfirmPassword"
                >
                  <i :class="showConfirmPassword ? 'ri-eye-off-line' : 'ri-eye-line'" />
                </button>
              </div>
            </div>

            <!-- 忘记密码链接 -->
            <div v-if="mode === 'login'" class="forgot-link">
              <a @click.prevent="mode = 'forgot'">{{ $t('auth.forgotPassword') }}</a>
            </div>

            <!-- 提示信息 -->
            <Transition name="fade">
              <div v-if="errorMessage" class="message error">
                <i class="ri-error-warning-line" />{{ errorMessage }}
              </div>
              <div v-else-if="successMessage" class="message success">
                <i class="ri-checkbox-circle-line" />{{ successMessage }}
              </div>
            </Transition>

            <!-- 提交按钮 -->
            <button type="submit" class="submit-btn" :disabled="loading">
              <i v-if="loading" class="ri-loader-4-line spin" />
              {{
                loading
                  ? $t('common.processing')
                  : mode === 'login'
                    ? $t('auth.login')
                    : mode === 'register'
                      ? $t('auth.register')
                      : $t('auth.resetPassword')
              }}
            </button>
          </form>

          <!-- 第三方登录 -->
          <div v-if="mode === 'login'" class="social-login">
            <div class="divider">
              <span>{{ $t('auth.otherMethods') }}</span>
            </div>
            <div class="social-buttons">
              <button
                v-if="oauthConfig['github.enabled'] === 'true'"
                class="social-btn github"
                :disabled="oauthLoading !== null"
                @click="handleOAuthClick('github')"
              >
                <i v-if="oauthLoading === 'github'" class="ri-loader-4-line spin" />
                <i v-else class="ri-github-fill" />
              </button>
              <button
                v-if="oauthConfig['google.enabled'] === 'true'"
                class="social-btn google"
                :disabled="oauthLoading !== null"
                @click="handleOAuthClick('google')"
              >
                <i v-if="oauthLoading === 'google'" class="ri-loader-4-line spin" />
                <i v-else class="ri-google-fill" />
              </button>
              <button
                v-if="oauthConfig['qq.enabled'] === 'true'"
                class="social-btn qq"
                :disabled="oauthLoading !== null"
                @click="handleOAuthClick('qq')"
              >
                <i v-if="oauthLoading === 'qq'" class="ri-loader-4-line spin" />
                <i v-else class="ri-qq-fill" />
              </button>
              <button
                v-if="oauthConfig['microsoft.enabled'] === 'true'"
                class="social-btn microsoft"
                :disabled="oauthLoading !== null"
                @click="handleOAuthClick('microsoft')"
              >
                <i v-if="oauthLoading === 'microsoft'" class="ri-loader-4-line spin" />
                <i v-else class="ri-microsoft-fill" />
              </button>
              <button
                v-if="oauthConfig['oidc.enabled'] === 'true'"
                class="social-btn oidc"
                :disabled="oauthLoading !== null"
                @click="handleOAuthClick('oidc')"
              >
                <i v-if="oauthLoading === 'oidc'" class="ri-loader-4-line spin" />
                <i v-else class="ri-door-open-fill" />
              </button>
              <button
                v-if="oauthConfig['wechat.enabled'] === 'true'"
                class="social-btn wechat"
                @click="showWechatQR"
              >
                <i class="ri-wechat-fill" />
              </button>
            </div>
          </div>

          <!-- 底部链接 -->
          <div class="modal-footer">
            <span>{{
              mode === 'login'
                ? $t('auth.noAccount')
                : mode === 'register'
                  ? $t('auth.hasAccount')
                  : $t('auth.rememberPassword')
            }}</span>
            <a @click.prevent="mode === 'login' ? toggleMode() : (mode = 'login')">
              {{
                mode === 'login'
                  ? $t('auth.registerNow')
                  : mode === 'register'
                    ? $t('auth.loginNow')
                    : $t('auth.backToLogin')
              }}
            </a>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>

  <!-- 微信扫码登录弹窗 -->
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="wechatQR.visible" class="modal-overlay" @click.self="backToLoginForm">
        <div class="modal-container wechat-modal">
          <button class="close-btn" @click="backToLoginForm">
            <i class="ri-close-line" />
          </button>
          <div class="wechat-qr-section">
            <h3 class="qr-title">{{ $t('auth.wechatQR') }}</h3>
            <div v-if="wechatQR.status === 'loading'" class="qr-loading">
              <i class="ri-loader-4-line spin" />
              <p>{{ $t('common.generatingQRCode') }}</p>
            </div>
            <div v-else-if="wechatQR.status === 'scanning'" class="qr-content">
              <img :src="wechatQR.imageUrl" :alt="$t('auth.wechatQR')" class="qr-image" />
              <p class="qr-tip">{{ $t('auth.scanWechat') }}</p>
            </div>
            <div v-else-if="wechatQR.status === 'expired'" class="qr-content">
              <div class="qr-expired">
                <i class="ri-time-line" />
                <p>{{ wechatQR.error }}</p>
              </div>
              <button class="qr-refresh-btn" @click="refreshWechatQR">
                <i class="ri-refresh-line" /> {{ $t('auth.refreshQR') }}
              </button>
            </div>
            <div v-else class="qr-content">
              <div class="qr-expired">
                <i class="ri-error-warning-line" />
                <p>{{ wechatQR.error }}</p>
              </div>
              <button class="qr-refresh-btn" @click="refreshWechatQR">
                <i class="ri-refresh-line" /> {{ $t('auth.retry') }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style lang="scss" scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  padding: 1rem;
}

.modal-container {
  background-color: var(--flec-card-bg);
  border-radius: 1rem;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  width: 100%;
  max-width: min(580px, 92vw);
  padding: 2.5rem;
  position: relative;
  animation: slideUp 0.3s ease;
}

.social-login {
  margin-top: 1.5rem;

  .divider {
    display: flex;
    align-items: center;
    color: var(--font-color);
    font-size: 0.875rem;

    &::before,
    &::after {
      content: '';
      flex: 1;
      height: 1px;
      background-color: var(--theme-meta-color);
    }

    span {
      padding: 0 1rem;
    }
  }

  .social-buttons {
    display: flex;
    justify-content: center;
    gap: 1.5rem;

    .social-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.8rem;

      &.github {
        color: var(--flec-github-icon, #202328);
      }

      &.google {
        color: var(--flec-google-icon, #5383ec);
      }

      &.qq {
        color: var(--flec-qq-icon, #12b7f5);
      }

      &.microsoft {
        color: var(--flec-microsoft-icon, #00a4ef);
      }

      &.oidc {
        color: var(--flec-oidc-icon, var(--theme-color));
      }

      &.wechat {
        color: var(--flec-wechat-icon, #07c160);
      }
    }
  }
}

.wechat-modal {
  max-width: min(400px, 92vw);
  padding: 2rem;
}

.wechat-qr-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;

  .qr-title {
    font-size: 1.25rem;
    font-weight: 600;
    color: var(--font-color);
    margin: 0 0 0.5rem;
  }

  .qr-loading {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.75rem;
    padding: 2rem 0;
    color: var(--theme-meta-color);

    i {
      font-size: 2rem;
      color: var(--theme-color);
    }

    p {
      font-size: 0.9rem;
    }
  }

  .qr-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.75rem;

    .qr-image {
      width: 200px;
      height: 200px;
      border-radius: 0.5rem;
      border: 1px solid var(--flec-border);
    }

    .qr-tip {
      font-size: 0.9rem;
      color: var(--theme-meta-color);
    }

    .qr-expired {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.5rem;
      padding: 1.5rem 0;
      color: var(--theme-meta-color);

      i {
        font-size: 3rem;
        opacity: 0.5;
      }

      p {
        font-size: 0.9rem;
      }
    }

    .qr-refresh-btn {
      padding: 0.5rem 1.5rem;
      background: var(--theme-color);
      color: var(--font-light-color);
      border: none;
      border-radius: 0.5rem;
      font-size: 0.9rem;
      cursor: pointer;
      transition: opacity 0.3s;

      &:hover {
        opacity: 0.85;
      }

      i {
        margin-right: 0.25rem;
      }
    }
  }
}

:global([data-theme='light']) {
  --flec-github-icon: #202328;
  --flec-google-icon: #5383ec;
  --flec-qq-icon: #12b7f5;
  --flec-oidc-icon: #6366f1;
  --flec-wechat-icon: #07c160;
}

:global([data-theme='dark']) {
  --flec-github-icon: #f0f0f0;
  --flec-google-icon: #8fb4ff;
  --flec-qq-icon: #5cd9ff;
  --flec-microsoft-icon: #41bce9;
  --flec-oidc-icon: #a5b4fc;
  --flec-wechat-icon: #07c160;
}

.close-btn {
  position: absolute;
  top: 1rem;
  right: 1rem;
  width: 2rem;
  height: 2rem;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: transparent;
  color: var(--font-color);
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 1.25rem;

  &:hover {
    background-color: var(--flec-heavy-bg);
    transform: rotate(90deg);
  }
}

.modal-header {
  text-align: center;
  margin-bottom: 2rem;

  i {
    font-size: 3rem;
    color: var(--theme-color);
    margin-bottom: 0.5rem;
  }

  h2 {
    font-size: 1.75rem;
    font-weight: 600;
    color: var(--font-color);
  }

  p {
    color: var(--theme-meta-color);
    font-size: 0.95rem;
    margin: 0;
  }
}

.login-form {
  .form-row {
    display: flex;
    gap: 1rem;
    margin-bottom: 1.5rem;

    .form-group {
      flex: 1;
      margin-bottom: 0;
    }
  }

  .form-group {
    margin-bottom: 1.5rem;

    label {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.9rem;
      font-weight: 500;
      color: var(--font-color);
      margin-bottom: 0.5rem;

      i {
        font-size: 1rem;
      }
    }

    input {
      width: 100%;
      padding: 0.75rem 1rem;
      border: 2px solid var(--flec-border);
      border-radius: 0.5rem;
      font-size: 1rem;
      color: var(--font-color);
      background-color: var(--flec-heavy-bg);
      transition: all 0.3s ease;

      &:focus {
        outline: none;
        border-color: var(--theme-color);
        box-shadow: 0 0 0 3px color-mix(in srgb, var(--theme-color) 10%, transparent);
      }

      &:disabled {
        opacity: 0.6;
        cursor: not-allowed;
      }
    }
  }

  .password-input {
    position: relative;

    input {
      padding-right: 3rem;
    }

    .toggle-password {
      position: absolute;
      right: 0.75rem;
      top: 50%;
      transform: translateY(-50%);
      background: transparent;
      border: none;
      color: var(--theme-meta-color);
      cursor: pointer;
      padding: 0.5rem;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: color 0.3s ease;

      &:hover {
        color: var(--theme-color);
      }

      i {
        font-size: 1.25rem;
      }
    }
  }

  .forgot-link {
    text-align: right;
    margin: -0.5rem 0 0.5rem;

    a {
      color: var(--theme-color);
      font-size: 0.9rem;
      cursor: pointer;

      &:hover {
        text-decoration: underline;
      }
    }
  }

  .email-input-group {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;

    input {
      flex: 1;
      min-width: 0;
    }

    .send-code-btn {
      flex-shrink: 0;
      padding: 0.75rem 1rem;
      background: var(--theme-color);
      color: var(--font-light-color);
      border: none;
      border-radius: 0.5rem;
      font-size: 0.9rem;
      white-space: nowrap;
      cursor: pointer;

      &:hover:not(:disabled) {
        opacity: 0.85;
      }

      &:disabled {
        opacity: 0.6;
        cursor: not-allowed;
      }
    }
  }

  .message {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.75rem 1rem;
    border-radius: 0.5rem;
    font-size: 0.9rem;
    margin-bottom: 1rem;

    &.error {
      background: #fef2f2;
      color: #dc2626;
    }

    &.success {
      background: #f0fdf4;
      color: #16a34a;
    }
  }

  .submit-btn {
    width: 100%;
    padding: 0.875rem;
    background: var(--theme-color);
    color: var(--font-light-color);
    border: none;
    border-radius: 0.5rem;
    font-size: 1rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s;

    &:hover:not(:disabled) {
      transform: translateY(-2px);
      opacity: 0.9;
    }

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    i {
      margin-right: 0.5rem;
    }
  }
}

.modal-footer {
  margin-top: 0.5rem;
  text-align: center;
  font-size: 0.9rem;
  color: var(--theme-meta-color);

  a {
    color: var(--theme-color);
    cursor: pointer;

    &:hover {
      text-decoration: underline;
    }
  }
}

// 动画
@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.spin {
  animation: spin 1s linear infinite;
}

// 过渡动画
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.3s ease;

  .modal-container {
    transition: all 0.3s ease;
  }
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;

  .modal-container {
    transform: scale(0.9) translateY(20px);
  }
}

.fade-enter-active,
.fade-leave-active {
  transition: all 0.3s;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

// 响应式设计
@media screen and (max-width: 768px) {
  .modal-overlay {
    padding: 0.5rem;
    align-items: flex-start;
  }

  .modal-container {
    padding: 1.5rem 1.2rem;
    max-width: min(420px, 92vw);
    max-height: calc(100vh - 1rem);
    overflow-y: auto;
    margin-top: 0.5rem;

    // 优化滚动体验
    -webkit-overflow-scrolling: touch;

    &::-webkit-scrollbar {
      width: 4px;
    }

    &::-webkit-scrollbar-track {
      background: transparent;
    }

    &::-webkit-scrollbar-thumb {
      background: var(--flec-border, #e5e7eb);
      border-radius: 2px;
    }
  }

  .close-btn {
    width: 1.75rem;
    height: 1.75rem;
    font-size: 1.1rem;
  }

  .modal-header {
    margin-bottom: 1.25rem;

    i {
      font-size: 2.25rem;
      margin-bottom: 0.25rem;
    }

    h2 {
      font-size: 1.35rem;
      margin-bottom: 0.25rem;
    }

    p {
      font-size: 0.85rem;
    }
  }

  .login-form {
    .form-row {
      flex-direction: column;
      gap: 0;
      margin-bottom: 0;

      .form-group {
        margin-bottom: 1rem;
      }
    }

    .form-group {
      margin-bottom: 1rem;

      label {
        font-size: 0.85rem;
        margin-bottom: 0.4rem;
        gap: 0.35rem;

        i {
          font-size: 0.9rem;
        }
      }

      input {
        padding: 0.65rem 0.85rem;
        font-size: 0.95rem;
      }
    }

    .password-input {
      .toggle-password {
        right: 0.5rem;
        padding: 0.4rem;

        i {
          font-size: 1.1rem;
        }
      }
    }

    .forgot-link {
      margin: -0.25rem 0 0.5rem;

      a {
        font-size: 0.85rem;
      }
    }

    .email-input-group {
      gap: 0.4rem;

      .send-code-btn {
        padding: 0.65rem 0.75rem;
        font-size: 0.85rem;
      }
    }

    .message {
      padding: 0.65rem 0.85rem;
      font-size: 0.85rem;
      margin-bottom: 0.75rem;
    }

    .submit-btn {
      padding: 0.75rem;
      font-size: 0.95rem;
    }
  }

  .modal-footer {
    margin-top: 0;
    font-size: 0.85rem;
  }
}
</style>
