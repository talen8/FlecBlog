<script lang="ts" setup>
definePageMeta({
  showSidebar: false,
});

const { title } = usePageSeo({
  path: '/subscribe',
  title: $t('nav.subscribeSite'),
  description: $t('subscribe.description'),
});

const route = useRoute();
const { subscribe, unsubscribe } = useSubscribe();
const { themeConfig } = useTheme();
const { copy: copyToClipboard } = useClipboard();

// 公众号订阅
const showWechatDialog = ref(false);

// RSS订阅
const showRSSDialog = ref(false);
const rss2Url = computed(() => `${import.meta.client ? window.location.origin : ''}/rss.xml`);
const atomUrl = computed(() => `${import.meta.client ? window.location.origin : ''}/atom.xml`);

// RSS 地址复制反馈
const copyLabel = ref<Record<string, string>>({});
let copyTimer: ReturnType<typeof setTimeout> | undefined;

// 订阅
const showSubscribeDialog = ref(false);
const email = ref('');
const subscribeLoading = ref(false);
const subscribeDone = ref(false);
const subscribeError = ref('');

// 退订
const showUnsubscribeDialog = ref(false);
const unsubscribeLoading = ref(false);
const unsubscribeMessage = ref('');
const unsubscribeSuccess = ref(false);

// 检查退订操作
onMounted(() => {
  const { action, token } = route.query;
  if (action === 'unsubscribe' && token) {
    showUnsubscribeDialog.value = true;
    handleUnsubscribe(token as string);
  }
});

const handleCopy = async (text: string, key: string) => {
  try {
    await copyToClipboard(text);
    copyLabel.value[key] = $t('common.copied');
  } catch {
    copyLabel.value[key] = $t('common.copyFailed');
  }

  clearTimeout(copyTimer);
  copyTimer = setTimeout(() => (copyLabel.value = {}), 2000);
};

const handleSubscribe = async () => {
  if (subscribeDone.value) {
    showSubscribeDialog.value = false;
    return;
  }
  const trimmedEmail = email.value.trim();
  if (!trimmedEmail) {
    subscribeError.value = $t('form.enterEmail');
    return;
  }
  if (!isValidEmail(trimmedEmail)) {
    subscribeError.value = $t('form.invalidEmail');
    return;
  }

  subscribeError.value = '';
  subscribeLoading.value = true;
  try {
    await subscribe(trimmedEmail);
    subscribeDone.value = true;
  } catch (error: unknown) {
    subscribeError.value = (error as Error).message;
  } finally {
    subscribeLoading.value = false;
  }
};

// 退订
const handleUnsubscribe = async (token: string) => {
  unsubscribeLoading.value = true;
  try {
    await unsubscribe(token);
    unsubscribeSuccess.value = true;
    unsubscribeMessage.value = $t('subscribe.unsubscribed');
  } catch (error: unknown) {
    unsubscribeSuccess.value = false;
    unsubscribeMessage.value = (error as Error).message;
  } finally {
    unsubscribeLoading.value = false;
  }
};

const closeUnsubscribeDialog = () => {
  showUnsubscribeDialog.value = false;
  navigateTo('/subscribe', { replace: true });
};
</script>

<template>
  <div id="subscribe-page">
    <h1 class="page-title">{{ title }}</h1>
    <div class="page-subtitle">{{ $t('subscribe.subtitle') }}</div>

    <!-- 订阅方式卡片 -->
    <div class="subscribe-list">
      <!-- 公众号订阅 -->
      <button
        type="button"
        class="subscribe-item subscribe-wechat"
        :title="$t('subscribe.wechatTitle')"
        @click="showWechatDialog = true"
      >
        <div class="subscribe-description">
          {{ $t('subscribe.featuredOrFull') }}<br />{{ $t('subscribe.fullText') }}
        </div>
        <div class="subscribe-info-group">
          <div class="subscribe-title">{{ $t('subscribe.wechatSub') }}</div>
          <div class="subscribe-info">{{ $t('subscribe.recommended') }}</div>
          <i class="ri-wechat-fill subscribe-icon" />
        </div>
      </button>

      <!-- 邮件订阅 -->
      <button
        type="button"
        class="subscribe-item subscribe-mail"
        :title="$t('subscribe.emailSub')"
        @click="
          showSubscribeDialog = true;
          email = '';
          subscribeDone = false;
          subscribeError = '';
        "
      >
        <div class="subscribe-description">
          {{ $t('subscribe.allOrBrief') }}<br />{{ $t('subscribe.articleBrief') }}
        </div>
        <div class="subscribe-info-group">
          <div class="subscribe-title">{{ $t('subscribe.emailSub') }}</div>
          <div class="subscribe-info">{{ $t('subscribe.recommended') }}</div>
          <i class="ri-mail-fill subscribe-icon" />
        </div>
      </button>

      <!-- RSS 订阅 -->
      <button
        type="button"
        class="subscribe-item subscribe-rss"
        title="RSS"
        @click="showRSSDialog = true"
      >
        <div class="subscribe-description">
          {{ $t('subscribe.allOrBrief') }}<br />{{ $t('subscribe.articleBrief') }}
        </div>
        <div class="subscribe-info-group">
          <div class="subscribe-title">RSS</div>
          <div class="subscribe-info">{{ $t('subscribe.backupWay') }}</div>
          <i class="ri-rss-fill subscribe-icon" />
        </div>
      </button>
    </div>

    <!-- 公众号二维码弹窗 -->
    <UiBaseDialog
      v-model="showWechatDialog"
      :title="themeConfig.wechat_qrcode ? $t('subscribe.followWechat') : $t('subscribe.wechatSub')"
      confirm-text=""
    >
      <div class="wechat-dialog-content">
        <template v-if="themeConfig.wechat_qrcode">
          <p class="wechat-desc">
            {{ $t('subscribe.scanWechatText') }}<br />
            {{ $t('subscribe.pushNotifications') }}
          </p>
          <div class="qrcode-wrapper">
            <NuxtImg
              :src="themeConfig.wechat_qrcode"
              :alt="themeConfig.wechat_name || $t('subscribe.wechatQrAlt')"
              class="qrcode-image"
              loading="lazy"
            />
          </div>
          <p v-if="themeConfig.wechat_name" class="wechat-name">
            {{ themeConfig.wechat_name }}
          </p>
        </template>
        <template v-else>
          <p class="wechat-desc">
            {{ $t('subscribe.wechatNotConfiguredText') }}
            {{ $t('subscribe.emailAdvice') }}
          </p>
        </template>
      </div>
    </UiBaseDialog>

    <!-- RSS订阅弹窗 -->
    <UiBaseDialog v-model="showRSSDialog" :title="$t('subscribe.rssTitle')" confirm-text="">
      <div class="rss-dialog-content">
        <p class="rss-desc">
          {{ $t('subscribe.copyRssText') }}<br />
          {{ $t('subscribe.rssClientHint') }}
        </p>

        <!-- RSS地址复制区域 -->
        <div class="rss-url-item">
          <span class="url-label">RSS 2.0</span>
          <div class="url-copy-box">
            <code class="url-text">{{ rss2Url }}</code>
            <button class="copy-btn" @click="handleCopy(rss2Url, 'rss2')">
              {{ copyLabel.rss2 || $t('common.copy') }}
            </button>
          </div>
        </div>
        <div class="rss-url-item">
          <span class="url-label">Atom</span>
          <div class="url-copy-box">
            <code class="url-text">{{ atomUrl }}</code>
            <button class="copy-btn" @click="handleCopy(atomUrl, 'atom')">
              {{ copyLabel.atom || $t('common.copy') }}
            </button>
          </div>
        </div>

        <!-- 客户端订阅按钮 -->
        <div class="rss-url-item">
          <span class="url-label">Follow</span>
          <div class="url-copy-box">
            <code class="url-text">follow://add?url={{ atomUrl }}</code>
            <a
              :href="`follow://add?url=${encodeURIComponent(atomUrl)}`"
              target="_blank"
              class="copy-btn"
            >
              {{ $t('nav.subscribeSite') }}
            </a>
          </div>
        </div>
      </div>
    </UiBaseDialog>

    <!-- 订阅弹窗 -->
    <UiBaseDialog
      v-model="showSubscribeDialog"
      :title="$t('subscribe.emailSub')"
      :confirm-text="subscribeDone ? $t('common.confirm') : $t('subscribe.confirmSubscribe')"
      :loading="subscribeLoading"
      @confirm="handleSubscribe"
    >
      <div class="dialog-content">
        <p class="dialog-desc">
          {{ $t('subscribe.afterSubscribeText') }}
          {{ $t('subscribe.unsubscribeHint') }}
        </p>

        <div class="input-group">
          <label for="email">{{ $t('subscribe.emailAddressText') }}</label>
          <input
            id="email"
            v-model="email"
            type="email"
            :placeholder="$t('form.enterYourEmail')"
            :disabled="subscribeLoading"
            @keyup.enter="handleSubscribe"
          />
          <p v-if="subscribeError" class="error-message">{{ subscribeError }}</p>
          <p v-else-if="subscribeDone" class="success-message">{{ $t('subscribe.successText') }}</p>
        </div>
      </div>
    </UiBaseDialog>

    <!-- 退订弹窗 -->
    <UiBaseDialog
      v-model="showUnsubscribeDialog"
      :title="$t('subscribe.unsubscribeTitle')"
      :confirm-text="$t('common.confirm')"
      :close-on-click-outside="!unsubscribeLoading"
      @confirm="closeUnsubscribeDialog"
    >
      <div class="dialog-content unsubscribe-content">
        <div v-if="unsubscribeLoading" class="loading-state">
          <i class="ri-loader-4-line loading-icon" />
          <p>{{ unsubscribeMessage }}</p>
        </div>

        <div v-else class="result-state">
          <i
            :class="
              unsubscribeSuccess
                ? 'ri-checkbox-circle-line success-icon'
                : 'ri-close-circle-line error-icon'
            "
          />
          <h3>{{ unsubscribeMessage }}</h3>
        </div>
      </div>
    </UiBaseDialog>
  </div>
</template>

<style lang="scss" scoped>
@use '@/assets/css/mixins' as *;

#subscribe-page {
  @extend .cardHover;
  width: 100%;
  padding: 40px;
}

.page-title {
  margin: 0 0 10px;
  font-weight: bold;
  font-size: 2rem;
}

.page-subtitle {
  margin-bottom: 30px;
  color: var(--theme-meta-color);
  font-size: 1rem;
}

// 订阅卡片列表
.subscribe-list {
  display: flex;
  width: 100%;
  flex-direction: row;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 20px;
}

.subscribe-item {
  appearance: none;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-width: 240px;
  height: 240px;
  overflow: hidden;
  text-decoration: none;
  width: calc(100% / 3 - 8px);
  padding: 0;
  border: none;
  font: inherit;
  text-align: left;
  transition: all 0.4s ease-in-out;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  position: relative;
  cursor: pointer;

  &.subscribe-wechat {
    background: var(--flec-subscribe-wechat);
  }

  &.subscribe-mail {
    background: var(--flec-subscribe-mail);
  }

  &.subscribe-rss {
    background: var(--flec-subscribe-rss);
  }

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 12px rgba(0, 0, 0, 0.15);

    .subscribe-icon {
      transform: translate(-3px, -3px) scale(1.05);
      opacity: 0.6;
      filter: blur(1px);
    }
  }
}

.subscribe-description {
  font-size: 16px;
  color: white;
  margin: 26px 0 0 30px;
  line-height: 1.6;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  position: relative;
  z-index: 2;
}

.subscribe-info-group {
  position: relative;
  margin: 0 0 26px 30px;
  color: white;
  z-index: 2;
}

.subscribe-title {
  font-size: 36px;
  font-weight: 700;
  line-height: 1;
  margin-bottom: 8px;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.subscribe-info {
  opacity: 0.9;
  font-size: 14px;
}

.subscribe-icon {
  position: absolute;
  bottom: -125px;
  right: -25px;
  font-size: 140px;
  user-select: none;
  transition: all 0.8s cubic-bezier(0.39, 0.575, 0.565, 1);
  transform-origin: bottom right;
  filter: blur(3px);
  opacity: 0.3;
  z-index: 1;
  color: rgba(255, 255, 255, 0.3);
}

.rss-desc,
.wechat-desc,
.dialog-desc {
  color: var(--theme-meta-color);
  line-height: 1.6;
}

// RSS弹窗内容
.rss-dialog-content {
  text-align: center;
  padding: 10px 0;

  .rss-desc {
    margin-bottom: 24px;
  }

  .rss-url-item {
    margin-bottom: 16px;
    text-align: left;

    .url-label {
      font-size: 14px;
      font-weight: 500;
      margin-bottom: 8px;
    }

    .url-copy-box {
      display: flex;
      gap: 8px;
      min-width: 0;

      .url-text {
        flex: 1;
        min-width: 0;
        padding: 10px 12px;
        background: var(--flec-card-bg);
        border: 1px solid var(--flec-border);
        border-radius: 6px;
        font-size: 13px;
        font-family: monospace;
        word-break: break-all;
      }

      .copy-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        padding: 10px 16px;
        background: var(--theme-color);
        color: white;
        border: none;
        border-radius: 6px;
        font-size: 13px;
        cursor: pointer;
        text-decoration: none;

        &:hover {
          opacity: 0.9;
        }
      }
    }
  }
}

// 公众号弹窗内容
.wechat-dialog-content {
  text-align: center;
  padding: 10px 0;

  .wechat-desc {
    margin-bottom: 20px;
  }

  .qrcode-wrapper {
    display: flex;
    justify-content: center;
    margin-bottom: 16px;

    .qrcode-image {
      width: 200px;
      height: 200px;
      border-radius: 8px;
      object-fit: contain;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }
  }

  .wechat-name {
    font-size: 16px;
    font-weight: 500;
    color: var(--font-color);
    margin: 0;
  }
}

// 弹窗内容样式
.dialog-content {
  .dialog-desc {
    margin-bottom: 20px;
    text-align: center;
  }

  .input-group {
    position: relative;
    margin-bottom: 16px;
    padding-bottom: 24px;

    label {
      display: block;
      margin-bottom: 8px;
      color: var(--font-color);
      font-size: 0.95rem;
      font-weight: 500;
    }

    input {
      width: 100%;
      height: 44px;
      padding: 0 16px;
      border: 2px solid var(--flec-border);
      border-radius: 8px;
      background: var(--flec-card-bg);
      color: var(--font-color);
      font-size: 0.95rem;
      transition: all 0.2s;

      &:focus {
        outline: none;
        border-color: var(--theme-color);
        box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
      }

      &:disabled {
        opacity: 0.6;
        cursor: not-allowed;
      }

      &::placeholder {
        color: var(--theme-meta-color);
      }
    }
  }

  .error-message,
  .success-message {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    font-size: 0.875rem;
  }

  .error-message {
    color: var(--toast-error);
  }

  .success-message {
    color: var(--toast-success);
  }
}

// 退订弹窗内容
.unsubscribe-content {
  text-align: center;
  padding: 20px 0;

  .loading-state {
    .loading-icon {
      font-size: 48px;
      color: var(--theme-color);
      animation: spin 1s linear infinite;
      margin-bottom: 16px;
    }

    p {
      color: var(--theme-meta-color);
      font-size: 1rem;
    }
  }

  .result-state {
    .success-icon,
    .error-icon {
      font-size: 64px;
      margin-bottom: 16px;
    }

    .success-icon {
      color: #4caf50;
    }

    .error-icon {
      color: #f44336;
    }

    h3 {
      margin: 0;
      font-size: 1.25rem;
      color: var(--font-color);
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

// 响应式设计
@media screen and (max-width: 1024px) {
  #subscribe-page {
    padding: 30px;

    .page-title {
      font-size: 1.75rem;
    }

    .page-subtitle {
      font-size: 0.95rem;
      margin-bottom: 25px;
    }
  }

  .subscribe-item {
    width: calc(50% - 6px);
    height: 220px;

    .subscribe-description {
      font-size: 15px;
      margin: 22px 0 0 25px;
    }

    .subscribe-info-group {
      margin: 0 0 22px 25px;
    }

    .subscribe-title {
      font-size: 32px;
    }

    .subscribe-icon {
      font-size: 120px;
      bottom: -110px;
    }
  }
}

@media screen and (max-width: 768px) {
  #subscribe-page {
    padding: 18px;

    .page-title {
      font-size: 1.4rem;
    }

    .page-subtitle {
      font-size: 0.875rem;
      margin-bottom: 20px;
    }
  }

  .subscribe-list {
    flex-direction: column;
    gap: 10px;
    margin-bottom: 16px;
  }

  .subscribe-item {
    min-width: 0;
    width: 100%;
    height: 180px;

    .subscribe-description {
      font-size: 14px;
      margin: 20px 0 0 20px;
    }

    .subscribe-info-group {
      margin: 0 0 20px 20px;
    }

    .subscribe-title {
      font-size: 28px;
    }

    .subscribe-info {
      font-size: 0.8rem;
    }

    .subscribe-icon {
      font-size: 100px;
      bottom: -90px;
    }
  }

  .rss-dialog-content {
    .rss-url-item {
      .url-copy-box {
        flex-direction: column;

        .url-text,
        .copy-btn {
          width: 100%;
        }
      }
    }
  }

  .wechat-dialog-content {
    .qrcode-wrapper {
      .qrcode-image {
        width: 70vw;
        max-width: 200px;
        height: auto;
        aspect-ratio: 1;
      }
    }
  }
}
</style>
