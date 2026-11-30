<script setup lang="ts">
import type { UserInfo, UserRole } from '~~/types';

definePageMeta({});

const { title } = usePageSeo({
  path: '/profile',
  title: $t('profile.title'),
  description: $t('profile.description'),
});

const router = useRouter();
const route = useRoute();
const toast = useToast();
const { upload } = useUpload();
const { getAvatarUrl } = useAvatar();
const {
  getUserProfile,
  updateUserProfile,
  changePassword,
  setPassword,
  deactivateAccount,
  unbindOAuth,
} = useUser();

const userInfo = ref<UserInfo | null>(null);
const showEditDialog = ref(false);
const showBadgeDialog = ref(false);
const showPasswordDialog = ref(false);
const showSetPasswordDialog = ref(false);
const showDeactivateDialog = ref(false);
const showUnbindDialog = ref(false);
const unbindProvider = ref('');

// ===== 通用验证函数 =====
const validators = {
  nickname: (val: string) => {
    if (!val.trim()) return $t('profile.nicknameEmpty');
    if (val.length < 2 || val.length > 32) return $t('profile.nicknameLength');
    return '';
  },
  email: (val: string) => {
    if (!val.trim()) return $t('profile.emailEmpty');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) return $t('form.invalidEmail');
    return '';
  },
  website: (val: string) => {
    if (val && !/^https?:\/\/.+/.test(val)) return $t('auth.invalidWebsitePrefix');
    return '';
  },
  badge: (val: string) => {
    const forbidden = ['站长', '博主', '管理员', 'admin', 'root', 'super_admin'];
    if (forbidden.includes(val)) return $t('profile.forbiddenName');
    return '';
  },
  password: (val: string, isNew = false) => {
    if (!val) return isNew ? $t('form.enterNewPassword') : $t('form.enterPassword');
    if (val.length < 6 || val.length > 32) return $t('profile.passwordLength');
    return '';
  },
};

// ===== 基础功能 =====
const getRoleName = (role: UserRole): string => {
  const roleMap: Record<UserRole, string> = {
    super_admin: $t('common.superAdmin'),
    admin: $t('common.admin'),
    user: $t('common.normalUser'),
  };
  return roleMap[role] || role;
};

const fetchProfile = async () => {
  try {
    userInfo.value = await getUserProfile();
  } catch (error) {
    toast.error((error as Error).message);
  }
};

const handleLogout = () => {
  logoutUser();
  router.push('/');
};

// ===== 编辑资料对话框 =====
const editForm = ref({ nickname: '', email: '', website: '', avatar: '' });
const editLoading = ref(false);
const uploading = ref(false);
const editErrors = ref<Record<string, string>>({});

watch(showEditDialog, val => {
  if (val && userInfo.value) {
    editForm.value = {
      nickname: userInfo.value.nickname || '',
      email: userInfo.value.email || '',
      website: userInfo.value.website || '',
      avatar: userInfo.value.avatar || '',
    };
  }
  editErrors.value = {};
});

const handleAvatarUpload = async () => {
  if (uploading.value) return;
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*';
  input.onchange = async e => {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;
    try {
      uploading.value = true;
      editErrors.value = {};
      const result = await upload(file, 'user_avatar');
      editForm.value.avatar = result.file_url;
    } catch (error: unknown) {
      editErrors.value.avatar = (error as Error).message;
    } finally {
      uploading.value = false;
    }
  };
  input.click();
};

const handleEditSubmit = async () => {
  editErrors.value = {};
  const { nickname, email, website } = editForm.value;

  const nicknameError = validators.nickname(nickname);
  if (nicknameError) return (editErrors.value.nickname = nicknameError);

  const emailError = validators.email(email);
  if (emailError) return (editErrors.value.email = emailError);

  const websiteError = validators.website(website.trim());
  if (websiteError) return (editErrors.value.website = websiteError);

  editLoading.value = true;
  try {
    const data = await updateUserProfile({
      nickname: nickname.trim(),
      email: email.trim(),
      website: website.trim() || undefined,
      avatar: editForm.value.avatar || undefined,
    });
    toast.success($t('common.saved'));
    setTimeout(() => {
      userInfo.value = data;
      showEditDialog.value = false;
    }, 1000);
  } catch (error: unknown) {
    toast.error((error as Error).message);
  } finally {
    editLoading.value = false;
  }
};

// ===== 铭牌设置对话框 =====
const badge = ref('');
const badgeLoading = ref(false);
const badgeError = ref('');

watch(showBadgeDialog, val => {
  if (val) {
    badge.value = userInfo.value?.badge || '';
    badgeError.value = '';
  }
});

const handleBadgeSubmit = async () => {
  badgeError.value = validators.badge(badge.value);
  if (badgeError.value) return;

  badgeLoading.value = true;
  try {
    const data = await updateUserProfile({
      nickname: userInfo.value!.nickname,
      email: userInfo.value!.email,
      badge: badge.value.trim() || undefined,
    });
    toast.success($t('profile.badgeSet'));
    setTimeout(() => {
      userInfo.value = data;
      showBadgeDialog.value = false;
    }, 1000);
  } catch (error: unknown) {
    toast.error((error as Error).message);
  } finally {
    badgeLoading.value = false;
  }
};

// ===== 修改密码对话框 =====
const passwordForm = ref({ old_password: '', new_password: '', confirm_password: '' });
const passwordLoading = ref(false);
const passwordErrors = ref<Record<string, string>>({});

watch(showPasswordDialog, val => {
  if (val) passwordForm.value = { old_password: '', new_password: '', confirm_password: '' };
  passwordErrors.value = {};
});

const handlePasswordSubmit = async () => {
  passwordErrors.value = {};
  const { old_password, new_password, confirm_password } = passwordForm.value;

  if (!old_password) return (passwordErrors.value.old_password = $t('form.enterOldPassword'));

  const pwdError = validators.password(new_password, true);
  if (pwdError) return (passwordErrors.value.new_password = pwdError);

  if (!confirm_password)
    return (passwordErrors.value.confirm_password = $t('profile.confirmNewPassword'));
  if (new_password !== confirm_password)
    return (passwordErrors.value.confirm_password = $t('profile.passwordMismatch'));
  if (old_password === new_password)
    return (passwordErrors.value.new_password = $t('profile.newPasswordSame'));

  passwordLoading.value = true;
  try {
    await changePassword({ old_password, new_password });
    toast.success($t('profile.passwordChanged'));
    showPasswordDialog.value = false;
    setTimeout(() => {
      logoutUser();
      router.push('/');
    }, 1500);
  } catch (error: unknown) {
    const errorKey = (error as { data?: { message_key?: string } }).data?.message_key;
    if (errorKey === 'error.oldPasswordIncorrect') {
      passwordErrors.value.old_password = $t('profile.wrongOldPassword');
    } else {
      toast.error((error as Error).message);
    }
  } finally {
    passwordLoading.value = false;
  }
};

// ===== 设置密码对话框（OAuth 用户首次设置密码）=====
const setPasswordForm = ref({ password: '', confirm_password: '' });
const setPasswordLoading = ref(false);
const setPasswordErrors = ref<Record<string, string>>({});

watch(showSetPasswordDialog, val => {
  if (val) setPasswordForm.value = { password: '', confirm_password: '' };
  setPasswordErrors.value = {};
});

const handleSetPasswordSubmit = async () => {
  setPasswordErrors.value = {};
  const { password, confirm_password } = setPasswordForm.value;

  const pwdError = validators.password(password, true);
  if (pwdError) return (setPasswordErrors.value.password = pwdError);

  if (!confirm_password)
    return (setPasswordErrors.value.confirm_password = $t('profile.confirmPassword'));
  if (password !== confirm_password)
    return (setPasswordErrors.value.confirm_password = $t('profile.passwordMismatch'));

  setPasswordLoading.value = true;
  try {
    await setPassword({ password, confirm_password });
    toast.success($t('profile.passwordSet'));
    showSetPasswordDialog.value = false;
    await fetchProfile(); // 刷新用户信息
  } catch (error: unknown) {
    toast.error((error as Error).message);
  } finally {
    setPasswordLoading.value = false;
  }
};

// ===== 注销账户对话框 =====
const deactivatePassword = ref('');
const deactivateConfirmed = ref(false);
const deactivateLoading = ref(false);
const deactivateErrors = ref<Record<string, string>>({});

watch(showDeactivateDialog, val => {
  if (val) {
    deactivatePassword.value = '';
    deactivateConfirmed.value = false;
  }
  deactivateErrors.value = {};
});

const { oauthConfig } = useSysConfig();

// 处理登录方式点击
const handleLoginMethodClick = (provider: string, enabled: boolean) => {
  // 密码登录方式特殊处理
  if (provider === 'password') {
    if (!enabled) {
      // 未设置密码，打开设置密码对话框
      showSetPasswordDialog.value = true;
    }
    // 已设置密码时不做任何操作（密码一旦设置不可撤销）
    return;
  }

  // OAuth 方式处理
  if (enabled) {
    // 已绑定，检查是否可以解绑
    const loginCount = getLoginMethodCount();
    if (loginCount <= 1) {
      toast.warning($t('auth.atLeastOneMethod'));
      return;
    }
    // 显示解绑对话框
    unbindProvider.value = provider;
    showUnbindDialog.value = true;
  } else {
    // 未绑定，跳转绑定
    bindOAuth(provider);
  }
};

// 计算当前登录方式数量
const getLoginMethodCount = () => {
  if (!userInfo.value) return 0;
  let count = 0;
  if (userInfo.value.has_password) count++;
  if (userInfo.value.linked_oauths?.includes('github')) count++;
  if (userInfo.value.linked_oauths?.includes('google')) count++;
  if (userInfo.value.linked_oauths?.includes('qq')) count++;
  if (userInfo.value.linked_oauths?.includes('microsoft')) count++;
  if (userInfo.value.linked_oauths?.includes('oidc')) count++;
  return count;
};

// OAuth 绑定 loading 状态
const oauthBindLoading = ref<string | null>(null);

const { bindOAuthUrl } = useAuthActions();

// 绑定 OAuth
const bindOAuth = (provider: string) => {
  oauthBindLoading.value = provider;
  window.location.href = bindOAuthUrl(provider, route.fullPath);
};

// 解绑 OAuth 相关
const unbindLoading = ref(false);

const getProviderName = (provider: string) => {
  const names: Record<string, string> = {
    github: 'GitHub',
    google: 'Google',
    qq: 'QQ',
    microsoft: 'Microsoft',
    oidc: 'OIDC',
  };
  return names[provider] || provider;
};

const handleUnbindSubmit = async () => {
  unbindLoading.value = true;
  try {
    await unbindOAuth(unbindProvider.value);
    toast.success(
      $t('profile.unbindProvider', { provider: getProviderName(unbindProvider.value) })
    );
    showUnbindDialog.value = false;
    await fetchProfile();
  } catch (error: unknown) {
    toast.error((error as Error).message);
  } finally {
    unbindLoading.value = false;
  }
};

const handleDeactivateSubmit = async () => {
  deactivateErrors.value = {};
  if (!deactivateConfirmed.value)
    return (deactivateErrors.value.confirmed = $t('profile.deactivateConfirm'));
  if (!deactivatePassword.value)
    return (deactivateErrors.value.password = $t('profile.confirmIdentity'));

  deactivateLoading.value = true;
  try {
    await deactivateAccount({ password: deactivatePassword.value });
    toast.success($t('profile.deactivated'));
    showDeactivateDialog.value = false;
    setTimeout(() => {
      logoutUser();
      router.push('/');
    }, 1500);
  } catch (error: unknown) {
    const errorKey = (error as { data?: { message_key?: string } }).data?.message_key;
    if (errorKey === 'error.passwordIncorrect') {
      deactivateErrors.value.password = $t('profile.wrongPassword');
    } else {
      toast.error((error as Error).message);
    }
  } finally {
    deactivateLoading.value = false;
  }
};

onMounted(async () => {
  if (!accessToken.value) {
    router.push('/');
    return;
  }

  // 只在客户端获取需要认证的数据
  if (import.meta.client) {
    await fetchProfile();

    // 处理 OAuth 绑定回调消息
    const bindStatus = route.query.bind as string;
    const provider = route.query.provider as string;

    if (bindStatus === 'success' && provider) {
      toast.success($t('profile.bindProvider', { provider: getProviderName(provider) }));
      // 清除 URL 参数
      router.replace({ path: '/profile' });
    } else if (bindStatus === 'error') {
      const message = route.query.message as string;
      toast.error(message || $t('profile.bindFailed'));
      router.replace({ path: '/profile' });
    }
  }
});
</script>

<template>
  <div id="page">
    <h1 class="page-title">{{ title }}</h1>

    <div v-if="userInfo" class="profile-content">
      <!-- 基础信息 -->
      <div class="info-card">
        <div class="card-header">
          <h3 class="card-title">{{ $t('profile.basicInfo') }}</h3>
          <button class="btn-primary" @click="showEditDialog = true">
            <i class="ri-edit-line" /> {{ $t('profile.editProfile') }}
          </button>
        </div>
        <div class="info-list">
          <div class="info-item">
            <span class="label">{{ $t('common.avatar') }}</span>
            <span class="value">
              <NuxtImg
                :src="getAvatarUrl(userInfo)"
                :alt="$t('common.avatar')"
                class="avatar-preview"
                loading="lazy"
              />
            </span>
          </div>
          <div class="info-item">
            <span class="label">{{ $t('auth.nickname') }}</span>
            <span class="value">{{ userInfo.nickname || $t('common.unset') }}</span>
          </div>
          <div class="info-item">
            <span class="label">{{ $t('auth.email') }}</span>
            <span class="value">{{ userInfo.email }}</span>
          </div>
          <div class="info-item">
            <span class="label">{{ $t('profile.personalSite') }}</span>
            <span class="value">
              <span v-if="userInfo.website">{{ userInfo.website }}</span>
              <span v-else class="empty">{{ $t('common.unset') }}</span>
            </span>
          </div>
        </div>
      </div>

      <!-- 账户信息 -->
      <div class="info-card">
        <h3 class="card-title">{{ $t('profile.accountInfo') }}</h3>
        <div class="info-list">
          <div class="info-item">
            <span class="label">{{ $t('profile.badgeLabel') }}</span>
            <span class="value">
              <span v-if="userInfo.badge" class="badge-text">{{ userInfo.badge }}</span>
              <span v-else class="empty">{{ $t('common.unset') }}</span>
              <button
                class="btn-icon"
                :title="$t('profile.setBadge')"
                @click="showBadgeDialog = true"
              >
                <i class="ri-settings-4-line" />
              </button>
            </span>
          </div>
          <div class="info-item">
            <span class="label">{{ $t('auth.loginMethods') }}</span>
            <span class="value">
              <div class="login-methods">
                <!-- 密码登录方式 -->
                <div
                  class="method-icon"
                  :class="{
                    enabled: userInfo?.has_password,
                    disabled: !userInfo?.has_password,
                    clickable: !userInfo?.has_password,
                  }"
                  :title="
                    userInfo?.has_password
                      ? $t('profile.passwordLogin')
                      : $t('profile.setPasswordAction')
                  "
                  @click="handleLoginMethodClick('password', userInfo?.has_password ?? false)"
                >
                  <i class="ri-lock-password-line" />
                </div>

                <!-- GitHub登录方式 -->
                <div
                  v-if="oauthConfig['github.enabled'] === 'true'"
                  class="method-icon clickable"
                  :class="{
                    enabled: userInfo?.linked_oauths?.includes('github'),
                    disabled: !userInfo?.linked_oauths?.includes('github'),
                    loading: oauthBindLoading === 'github',
                  }"
                  :title="
                    oauthBindLoading === 'github'
                      ? $t('common.binding')
                      : userInfo?.linked_oauths?.includes('github')
                        ? 'GitHub'
                        : $t('profile.bindGitHub')
                  "
                  @click="
                    oauthBindLoading
                      ? null
                      : handleLoginMethodClick(
                          'github',
                          userInfo?.linked_oauths?.includes('github') ?? false
                        )
                  "
                >
                  <i v-if="oauthBindLoading === 'github'" class="ri-loader-4-line spin" />
                  <i v-else class="ri-github-fill" />
                </div>

                <!-- Google登录方式 -->
                <div
                  v-if="oauthConfig['google.enabled'] === 'true'"
                  class="method-icon clickable"
                  :class="{
                    enabled: userInfo?.linked_oauths?.includes('google'),
                    disabled: !userInfo?.linked_oauths?.includes('google'),
                    loading: oauthBindLoading === 'google',
                  }"
                  :title="
                    oauthBindLoading === 'google'
                      ? $t('common.binding')
                      : userInfo?.linked_oauths?.includes('google')
                        ? 'Google'
                        : $t('profile.bindGoogle')
                  "
                  @click="
                    oauthBindLoading
                      ? null
                      : handleLoginMethodClick(
                          'google',
                          userInfo?.linked_oauths?.includes('google') ?? false
                        )
                  "
                >
                  <i v-if="oauthBindLoading === 'google'" class="ri-loader-4-line spin" />
                  <i v-else class="ri-google-fill" />
                </div>

                <!-- QQ登录方式 -->
                <div
                  v-if="oauthConfig['qq.enabled'] === 'true'"
                  class="method-icon clickable"
                  :class="{
                    enabled: userInfo?.linked_oauths?.includes('qq'),
                    disabled: !userInfo?.linked_oauths?.includes('qq'),
                    loading: oauthBindLoading === 'qq',
                  }"
                  :title="
                    oauthBindLoading === 'qq'
                      ? $t('common.binding')
                      : userInfo?.linked_oauths?.includes('qq')
                        ? 'QQ'
                        : $t('profile.bindQQ')
                  "
                  @click="
                    oauthBindLoading
                      ? null
                      : handleLoginMethodClick(
                          'qq',
                          userInfo?.linked_oauths?.includes('qq') ?? false
                        )
                  "
                >
                  <i v-if="oauthBindLoading === 'qq'" class="ri-loader-4-line spin" />
                  <i v-else class="ri-qq-fill" />
                </div>

                <!-- Microsoft登录方式 -->
                <div
                  v-if="oauthConfig['microsoft.enabled'] === 'true'"
                  class="method-icon clickable"
                  :class="{
                    enabled: userInfo?.linked_oauths?.includes('microsoft'),
                    disabled: !userInfo?.linked_oauths?.includes('microsoft'),
                    loading: oauthBindLoading === 'microsoft',
                  }"
                  :title="
                    oauthBindLoading === 'microsoft'
                      ? $t('common.binding')
                      : userInfo?.linked_oauths?.includes('microsoft')
                        ? 'Microsoft'
                        : $t('profile.bindMicrosoft')
                  "
                  @click="
                    oauthBindLoading
                      ? null
                      : handleLoginMethodClick(
                          'microsoft',
                          userInfo?.linked_oauths?.includes('microsoft') ?? false
                        )
                  "
                >
                  <i v-if="oauthBindLoading === 'microsoft'" class="ri-loader-4-line spin" />
                  <i v-else class="ri-microsoft-fill" />
                </div>

                <!-- OIDC登录方式 -->
                <div
                  v-if="oauthConfig['oidc.enabled'] === 'true'"
                  class="method-icon clickable"
                  :class="{
                    enabled: userInfo?.linked_oauths?.includes('oidc'),
                    disabled: !userInfo?.linked_oauths?.includes('oidc'),
                    loading: oauthBindLoading === 'oidc',
                  }"
                  :title="
                    oauthBindLoading === 'oidc'
                      ? $t('common.binding')
                      : userInfo?.linked_oauths?.includes('oidc')
                        ? 'OIDC'
                        : $t('profile.bindOIDC')
                  "
                  @click="
                    oauthBindLoading
                      ? null
                      : handleLoginMethodClick(
                          'oidc',
                          userInfo?.linked_oauths?.includes('oidc') ?? false
                        )
                  "
                >
                  <i v-if="oauthBindLoading === 'oidc'" class="ri-loader-4-line spin" />
                  <i v-else class="ri-door-open-fill" />
                </div>
              </div>
            </span>
          </div>
          <div class="info-item">
            <span class="label">{{ $t('profile.rolePermissions') }}</span>
            <span class="value">{{ getRoleName(userInfo.role) }}</span>
          </div>
          <div class="info-item">
            <span class="label">{{ $t('profile.registeredAt') }}</span>
            <span class="value">{{ formatFriendly(userInfo.created_at) }}</span>
          </div>
          <div class="info-item">
            <span class="label">{{ $t('profile.lastLogin') }}</span>
            <span class="value">{{ formatFriendly(userInfo.last_login) }}</span>
          </div>
        </div>
      </div>

      <!-- 账户管理 -->
      <div class="info-card danger-zone">
        <h3 class="card-title">{{ $t('profile.accountManagement') }}</h3>
        <div class="info-list">
          <div class="info-item">
            <div class="action-item">
              <div class="action-info">
                <span class="action-title">{{ $t('auth.logout') }}</span>
                <span class="action-desc">{{ $t('profile.logoutDesc') }}</span>
              </div>
              <button class="btn-secondary" @click="handleLogout">
                <i class="ri-logout-box-line" /> {{ $t('profile.logout') }}
              </button>
            </div>
          </div>
          <div class="info-item">
            <div class="action-item">
              <div class="action-info">
                <span class="action-title">{{
                  userInfo?.has_password
                    ? $t('profile.changePassword')
                    : $t('profile.setPasswordAction')
                }}</span>
                <span class="action-desc">{{
                  userInfo?.has_password
                    ? $t('profile.changeAccountPassword')
                    : $t('profile.setAccountPassword')
                }}</span>
              </div>
              <button
                v-if="userInfo?.has_password"
                class="btn-secondary"
                @click="showPasswordDialog = true"
              >
                <i class="ri-lock-password-line" /> {{ $t('profile.changePassword') }}
              </button>
              <button v-else class="btn-secondary" @click="showSetPasswordDialog = true">
                <i class="ri-lock-password-line" /> {{ $t('profile.setPasswordAction') }}
              </button>
            </div>
          </div>
          <div class="info-item">
            <div class="action-item">
              <div class="action-info">
                <span class="action-title">{{ $t('profile.deactivateAccount') }}</span>
                <span class="action-desc">{{ $t('profile.deactivateDesc') }}</span>
              </div>
              <button class="btn-danger" @click="showDeactivateDialog = true">
                <i class="ri-delete-bin-line" /> {{ $t('profile.deactivateAccount') }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 编辑资料对话框 -->
    <UiBaseDialog
      v-model="showEditDialog"
      :title="$t('profile.editPersonalInfo')"
      style="--dialog-width: 500px"
      :loading="editLoading"
      :confirm-text="$t('common.save')"
      @confirm="handleEditSubmit"
    >
      <form
        style="display: flex; flex-direction: column; gap: 20px"
        @submit.prevent="handleEditSubmit"
      >
        <div class="form-group">
          <label>{{ $t('common.avatar') }}</label>
          <div class="avatar-section">
            <NuxtImg
              :src="editForm.avatar || (userInfo ? getAvatarUrl(userInfo) : '')"
              :alt="$t('common.avatar')"
              loading="lazy"
            />
            <button type="button" :disabled="uploading || editLoading" @click="handleAvatarUpload">
              {{ uploading ? $t('common.uploading') : $t('profile.changeAvatar') }}
            </button>
          </div>
          <p v-if="editErrors.avatar" class="error-message">{{ editErrors.avatar }}</p>
        </div>

        <div class="form-group">
          <label class="form-label">{{ $t('auth.nickname') }}</label>
          <input
            v-model="editForm.nickname"
            type="text"
            class="form-input"
            :class="{ error: editErrors.nickname }"
            :placeholder="$t('profile.nicknamePlaceholder')"
            :disabled="editLoading"
          />
          <p v-if="editErrors.nickname" class="error-message">{{ editErrors.nickname }}</p>
        </div>

        <div class="form-group">
          <label class="form-label">{{ $t('auth.email') }}</label>
          <input
            v-model="editForm.email"
            type="email"
            class="form-input"
            :class="{ error: editErrors.email }"
            :placeholder="$t('form.enterEmail')"
            :disabled="editLoading"
          />
          <p v-if="editErrors.email" class="error-message">{{ editErrors.email }}</p>
        </div>

        <div class="form-group">
          <label class="form-label">{{ $t('profile.websiteLabel') }}</label>
          <input
            v-model="editForm.website"
            type="url"
            class="form-input"
            :class="{ error: editErrors.website }"
            :placeholder="$t('profile.websitePlaceholder')"
            :disabled="editLoading"
          />
          <p v-if="editErrors.website" class="error-message">{{ editErrors.website }}</p>
        </div>
      </form>
    </UiBaseDialog>

    <!-- 铭牌设置对话框 -->
    <UiBaseDialog
      v-model="showBadgeDialog"
      :title="$t('profile.badgeTitle')"
      :loading="badgeLoading"
      :confirm-text="$t('common.save')"
      style="--dialog-width: 400px"
      @confirm="handleBadgeSubmit"
    >
      <form
        style="display: flex; flex-direction: column; gap: 20px"
        @submit.prevent="handleBadgeSubmit"
      >
        <div class="form-group">
          <input
            v-model="badge"
            type="text"
            class="form-input"
            :class="{ error: badgeError }"
            :placeholder="$t('profile.badgePlaceholder')"
            :disabled="badgeLoading"
          />
          <p v-if="badgeError" class="error-message">{{ badgeError }}</p>
        </div>
      </form>
    </UiBaseDialog>

    <!-- 修改密码对话框 -->
    <UiBaseDialog
      v-model="showPasswordDialog"
      :title="$t('profile.changePassword')"
      :loading="passwordLoading"
      :confirm-text="$t('profile.confirmEdit')"
      @confirm="handlePasswordSubmit"
    >
      <form
        style="display: flex; flex-direction: column; gap: 20px"
        @submit.prevent="handlePasswordSubmit"
      >
        <div class="form-group">
          <label class="form-label">{{ $t('auth.oldPassword') }}</label>
          <input
            v-model="passwordForm.old_password"
            type="password"
            class="form-input"
            :class="{ error: passwordErrors.old_password }"
            :placeholder="$t('form.enterOldPassword')"
            :disabled="passwordLoading"
            autocomplete="current-password"
          />
          <p v-if="passwordErrors.old_password" class="error-message">
            {{ passwordErrors.old_password }}
          </p>
        </div>

        <div class="form-group">
          <label class="form-label">{{ $t('auth.newPassword') }}</label>
          <input
            v-model="passwordForm.new_password"
            type="password"
            class="form-input"
            :class="{ error: passwordErrors.new_password }"
            :placeholder="$t('profile.newPasswordPlaceholder')"
            :disabled="passwordLoading"
            autocomplete="new-password"
          />
          <p v-if="passwordErrors.new_password" class="error-message">
            {{ passwordErrors.new_password }}
          </p>
        </div>

        <div class="form-group">
          <label class="form-label">{{ $t('profile.confirmNewPasswordLabel') }}</label>
          <input
            v-model="passwordForm.confirm_password"
            type="password"
            class="form-input"
            :class="{ error: passwordErrors.confirm_password }"
            :placeholder="$t('profile.confirmPasswordPlaceholder')"
            :disabled="passwordLoading"
            autocomplete="new-password"
          />
          <p v-if="passwordErrors.confirm_password" class="error-message">
            {{ passwordErrors.confirm_password }}
          </p>
        </div>

        <div class="tip">
          <i class="ri-information-line" />
          <span>{{ $t('profile.logoutNotice') }}</span>
        </div>
      </form>
    </UiBaseDialog>

    <!-- 注销账户对话框 -->
    <UiBaseDialog
      v-model="showDeactivateDialog"
      :title="$t('profile.deactivateAccount')"
      style="--dialog-width: 520px"
      :loading="deactivateLoading"
      :confirm-text="$t('profile.confirmDeleteAccount')"
      @confirm="handleDeactivateSubmit"
    >
      <div style="display: flex; flex-direction: column; gap: 24px">
        <div class="warning">
          <p class="warning-title">{{ $t('profile.warningTitle') }}</p>
          <p>{{ $t('profile.deactivateNotice') }}</p>
        </div>

        <form
          style="display: flex; flex-direction: column; gap: 20px"
          @submit.prevent="handleDeactivateSubmit"
        >
          <div class="form-group">
            <label class="checkbox-label">
              <input v-model="deactivateConfirmed" type="checkbox" :disabled="deactivateLoading" />
              <span>{{ $t('profile.deactivateAgree') }}</span>
            </label>
            <p v-if="deactivateErrors.confirmed" class="error-message">
              {{ deactivateErrors.confirmed }}
            </p>
          </div>

          <div class="form-group">
            <label class="form-label">{{ $t('profile.confirmInputPassword') }}</label>
            <input
              v-model="deactivatePassword"
              type="password"
              class="form-input"
              :class="{ error: deactivateErrors.password }"
              :placeholder="$t('profile.accountPasswordPlaceholder')"
              :disabled="deactivateLoading"
              autocomplete="current-password"
            />
            <p v-if="deactivateErrors.password" class="error-message">
              {{ deactivateErrors.password }}
            </p>
          </div>
        </form>
      </div>
    </UiBaseDialog>

    <!-- 解绑 OAuth 对话框 -->
    <UiBaseDialog
      v-model="showUnbindDialog"
      :title="$t('profile.unbindProvider', { provider: getProviderName(unbindProvider) })"
      style="--dialog-width: 400px"
      :loading="unbindLoading"
      :confirm-text="$t('auth.confirmUnbind')"
      @confirm="handleUnbindSubmit"
    >
      <div style="display: flex; flex-direction: column; gap: 16px">
        <p>{{ $t('profile.unbindConfirm', { provider: getProviderName(unbindProvider) }) }}</p>
        <p class="dialog-hint">{{ $t('profile.unbindHint') }}</p>
      </div>
    </UiBaseDialog>

    <!-- 设置密码对话框（OAuth 用户首次设置密码）-->
    <UiBaseDialog
      v-model="showSetPasswordDialog"
      :title="$t('profile.setPasswordAction')"
      :loading="setPasswordLoading"
      :confirm-text="$t('profile.confirmSetup')"
      @confirm="handleSetPasswordSubmit"
    >
      <form
        style="display: flex; flex-direction: column; gap: 20px"
        @submit.prevent="handleSetPasswordSubmit"
      >
        <div class="tip">
          <i class="ri-information-line" />
          <span>{{ $t('profile.setPasswordHint') }}</span>
        </div>

        <div class="form-group">
          <label class="form-label">{{ $t('profile.setPasswordAction') }}</label>
          <input
            v-model="setPasswordForm.password"
            type="password"
            class="form-input"
            :class="{ error: setPasswordErrors.password }"
            :placeholder="$t('form.enterPasswordRange')"
            :disabled="setPasswordLoading"
            autocomplete="new-password"
          />
          <p v-if="setPasswordErrors.password" class="error-message">
            {{ setPasswordErrors.password }}
          </p>
        </div>

        <div class="form-group">
          <label class="form-label">{{ $t('auth.confirmPassword') }}</label>
          <input
            v-model="setPasswordForm.confirm_password"
            type="password"
            class="form-input"
            :class="{ error: setPasswordErrors.confirm_password }"
            :placeholder="$t('form.reEnterPassword')"
            :disabled="setPasswordLoading"
            autocomplete="new-password"
          />
          <p v-if="setPasswordErrors.confirm_password" class="error-message">
            {{ setPasswordErrors.confirm_password }}
          </p>
        </div>
      </form>
    </UiBaseDialog>
  </div>
</template>

<style lang="scss" scoped>
@use '@/assets/css/mixins' as *;

// 按钮基础样式
@mixin btn-base {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
}

// 页面容器
#page {
  @extend .cardHover;
  align-self: flex-start;
  padding: 40px;

  .page-title {
    margin: 0 0 30px;
    font-weight: bold;
    font-size: 2rem;
  }
}

.profile-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

// 信息卡片
.info-card {
  padding: 25px;
  background: var(--flec-card-bg);
  border-radius: 8px;

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    padding-bottom: 10px;
    border-bottom: 2px solid var(--flec-border);

    .card-title {
      margin: 0;
      padding-bottom: 0;
      border-bottom: none;
    }
  }

  .card-title {
    margin: 0 0 20px;
    padding-bottom: 10px;
    border-bottom: 2px solid var(--flec-border);
    font-weight: 600;
    color: var(--font-color);
  }

  .info-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .info-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    min-height: 48px;
    padding: 8px 0;
    border-bottom: 1px solid #8080800d;

    &:last-child {
      border-bottom: none;
    }

    .label {
      font-weight: 500;
      color: var(--theme-meta-color);
    }

    .value {
      display: flex;
      align-items: center;
      gap: 10px;
      color: var(--font-color);
      text-align: right;

      .avatar-preview {
        width: 50px;
        height: 50px;
        border-radius: 50%;
        object-fit: cover;
        border: 2px solid var(--flec-border);
      }

      .badge-text {
        background: var(--flec-card-bg);
        border: 1px solid var(--theme-color);
        color: var(--theme-color);
        padding: 2px 8px;
        border-radius: 4px;
        font-size: 0.9em;
      }

      .btn-icon {
        padding: 6px;
        border-radius: 6px;
        color: var(--theme-meta-color);
        background: transparent;
        border: none;
        cursor: pointer;
        transition: all 0.2s;
        display: flex;
        align-items: center;

        &:hover {
          background: var(--flec-border);
          color: var(--theme-color);
        }
      }

      .empty {
        color: var(--theme-meta-color);
        font-size: 0.9rem;
      }
    }

    .action-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      width: 100%;
      gap: 20px;

      .action-info {
        display: flex;
        flex-direction: column;
        gap: 4px;

        .action-title {
          font-weight: 500;
          color: var(--font-color);
          font-size: 0.95rem;
        }

        .action-desc {
          color: var(--theme-meta-color);
          font-size: 0.85rem;
          line-height: 1.4;
        }
      }
    }
  }

  .login-methods {
    display: flex;
    gap: 12px;
    flex-wrap: wrap;

    .method-icon {
      width: 36px;
      height: 36px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 8px;
      background: #8080800a;
      cursor: default;
      transition: all 0.2s;

      i {
        font-size: 20px;
        color: var(--theme-meta-color);
      }

      &.enabled i {
        color: var(--theme-color);
      }

      &.loading {
        cursor: wait;
        pointer-events: none;

        i {
          color: var(--theme-color);
        }
      }

      &.clickable {
        cursor: pointer;

        &:hover {
          background: #80808014;
        }
      }

      &.enabled.clickable:hover {
        i {
          color: var(--theme-color);
        }
      }
    }

    .spin {
      animation: spin 1s linear infinite;
    }

    @keyframes spin {
      from {
        transform: rotate(0deg);
      }

      to {
        transform: rotate(360deg);
      }
    }
  }
}

// 按钮
.btn-primary {
  @include btn-base;
  border: none;
  background: var(--theme-color);
  color: white;

  &:hover {
    opacity: 0.9;
  }
}

.btn-secondary {
  @include btn-base;
  border: 1px solid var(--flec-border);
  background: var(--flec-card-bg);
  color: var(--font-color);

  &:hover {
    background: #80808014;
  }
}

.btn-danger {
  @include btn-base;
  border: 1px solid #e57373;
  background: transparent;
  color: #e57373;

  &:hover {
    background: #e57373;
    color: white;
  }
}

.btn-link {
  color: var(--theme-color);
  font-size: 1rem;
  transition: opacity 0.2s;

  &:hover {
    opacity: 0.8;
    text-decoration: underline;
  }
}

// ===== 对话框表单样式 =====
.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-label {
  font-size: 0.95rem;
  font-weight: 500;
  color: var(--font-color);
}

.form-input {
  width: 100%;
  padding: 10px 14px;
  border: 1px solid var(--flec-border);
  border-radius: 8px;
  background: var(--flec-card-bg);
  color: var(--font-color);
  font-size: 0.95rem;
  transition: all 0.2s;

  &:focus {
    outline: none;
    border-color: var(--theme-color);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--theme-color) 15%, transparent);
  }

  &.error {
    border-color: #e57373;

    &:focus {
      box-shadow: 0 0 0 3px #e5737326;
    }
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  &::placeholder {
    color: var(--theme-meta-color);
  }
}

.error-message {
  margin: 0;
  font-size: 0.85rem;
  color: #e57373;
}

.avatar-section {
  display: flex;
  align-items: center;
  gap: 15px;

  img {
    width: 70px;
    height: 70px;
    border-radius: 50%;
    object-fit: cover;
    border: 2px solid var(--flec-border);
  }

  button {
    padding: 8px 16px;
    border: 1px solid var(--flec-border);
    border-radius: 8px;
    background: var(--flec-card-bg);
    color: var(--font-color);
    cursor: pointer;
    transition: all 0.2s;

    &:hover:not(:disabled) {
      border-color: var(--theme-color);
      color: var(--theme-color);
    }

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  }
}

.tip {
  display: flex;
  gap: 8px;
  padding: 12px;
  background: color-mix(in srgb, var(--theme-color) 5%, transparent);
  border-radius: 8px;
  font-size: 0.9rem;
  color: var(--theme-meta-color);
  line-height: 1.5;

  i {
    font-size: 16px;
    color: var(--theme-color);
    flex-shrink: 0;
    margin-top: 2px;
  }
}

.warning {
  padding: 16px;
  background: #8080800d;
  border: 1px solid var(--flec-border);
  border-radius: 8px;

  .warning-title {
    margin: 0 0 12px;
    font-size: 1rem;
    font-weight: 600;
    color: var(--font-color);
  }

  p {
    margin: 0 0 8px;
    font-size: 0.9rem;
    color: var(--font-color);
  }

  ul {
    margin: 8px 0 0;
    padding-left: 20px;
    font-size: 0.9rem;
    color: var(--theme-meta-color);
    line-height: 1.8;

    li {
      margin: 4px 0;
    }
  }
}

.checkbox-label {
  display: flex;
  gap: 10px;
  cursor: pointer;
  padding: 12px;
  border-radius: 8px;
  transition: background 0.2s;

  &:hover {
    background: #8080800d;
  }

  input[type='checkbox'] {
    margin-top: 2px;
    width: 18px;
    height: 18px;
    cursor: pointer;
    flex-shrink: 0;
    accent-color: var(--theme-color);
  }

  span {
    font-size: 0.95rem;
    color: var(--font-color);
    line-height: 1.5;
  }
}

.dialog-hint {
  margin: 0;
  font-size: 0.9rem;
  color: var(--theme-meta-color);
  line-height: 1.5;
}

// 响应式
@media (max-width: 768px) {
  #page {
    padding: 20px;

    .page-title {
      font-size: 1.5rem;
      margin-bottom: 20px;
    }
  }

  .info-card {
    padding: 20px;

    .card-header {
      flex-direction: column;
      align-items: stretch;
      gap: 12px;

      .card-title {
        padding-bottom: 0;
        border-bottom: none;
      }
    }

    .info-item {
      flex-direction: column;
      gap: 8px;
      align-items: flex-start;
      min-height: auto;

      .value {
        width: 100%;
        text-align: left;
        flex-wrap: wrap;
      }

      .action-item {
        flex-direction: column;
        align-items: stretch;
        gap: 12px;

        .action-info .action-title {
          font-size: 1rem;
        }

        .action-info .action-desc {
          font-size: 0.8rem;
        }

        button {
          width: 100%;
          justify-content: center;
        }
      }
    }

    .login-methods {
      justify-content: flex-start;
      gap: 10px;

      .method-icon {
        width: 32px;
        height: 32px;

        i {
          font-size: 18px;
        }
      }
    }
  }

  .btn-primary,
  .btn-secondary {
    width: 100%;
    justify-content: center;
  }

  .btn-link {
    padding: 6px 12px;
  }
}
</style>
