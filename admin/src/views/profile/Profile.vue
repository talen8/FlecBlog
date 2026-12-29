<template>
  <div class="profile-page">
    <el-card shadow="never">
      <div class="toolbar">
        <h2>{{ t('profile.title') }}</h2>
      </div>

      <el-skeleton v-if="loading && !profile" :rows="8" animated />

      <div v-else-if="profile" class="profile-content">
        <div class="profile-columns" :class="{ single: !profile.has_password }">
          <section class="profile-section">
            <h3 class="section-title">{{ t('profile.basicInfo') }}</h3>
            <el-form
              ref="profileFormRef"
              :model="profileForm"
              :rules="profileRules"
              label-width="90px"
            >
              <el-form-item :label="t('profile.avatar')">
                <ImageUploader
                  ref="avatarUploaderRef"
                  v-model="profileForm.avatar"
                  upload-type="user_avatar"
                  width="100px"
                  height="100px"
                  :disabled="savingProfile"
                />
              </el-form-item>
              <el-form-item :label="t('profile.nickname')" prop="nickname">
                <el-input
                  v-model="profileForm.nickname"
                  :placeholder="t('profile.nicknamePlaceholder')"
                  maxlength="32"
                />
              </el-form-item>
              <el-form-item :label="t('profile.email')" prop="email">
                <el-input
                  v-model="profileForm.email"
                  :placeholder="t('profile.emailPlaceholder')"
                />
              </el-form-item>
              <el-form-item :label="t('profile.website')" prop="website">
                <el-input
                  v-model="profileForm.website"
                  :placeholder="t('profile.websitePlaceholder')"
                />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" :loading="savingProfile" @click="handleSaveProfile">
                  {{ t('profile.save') }}
                </el-button>
              </el-form-item>
            </el-form>
          </section>

          <section v-if="profile.has_password" class="profile-section password-section">
            <h3 class="section-title">{{ t('profile.changePassword') }}</h3>
            <el-alert
              :title="t('profile.changePasswordDesc')"
              type="info"
              show-icon
              :closable="false"
              class="password-tip"
            />
            <el-form
              ref="passwordFormRef"
              :model="passwordForm"
              :rules="passwordRules"
              label-width="100px"
            >
              <el-form-item :label="t('profile.oldPassword')" prop="old_password">
                <el-input
                  v-model="passwordForm.old_password"
                  type="password"
                  show-password
                  :placeholder="t('profile.oldPasswordPlaceholder')"
                  autocomplete="current-password"
                />
              </el-form-item>
              <el-form-item :label="t('profile.newPassword')" prop="new_password">
                <el-input
                  v-model="passwordForm.new_password"
                  type="password"
                  show-password
                  :placeholder="t('profile.newPasswordPlaceholder')"
                  autocomplete="new-password"
                />
              </el-form-item>
              <el-form-item :label="t('profile.confirmPassword')" prop="confirm_password">
                <el-input
                  v-model="passwordForm.confirm_password"
                  type="password"
                  show-password
                  :placeholder="t('profile.confirmPasswordPlaceholder')"
                  autocomplete="new-password"
                />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" :loading="savingPassword" @click="handleChangePassword">
                  {{ t('profile.changePassword') }}
                </el-button>
              </el-form-item>
            </el-form>
          </section>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, type FormInstance, type FormRules } from 'element-plus';
import ImageUploader from '@/components/common/ImageUploader.vue';
import { changePassword, getProfile, updateProfile } from '@/api/user';
import { clearAuthState, fetchUserInfo, getUserInfo } from '@/utils/auth';
import { t } from '@/utils/i18n';
import type { User } from '@/types/user';

const router = useRouter();

const profile = ref<User | null>(getUserInfo());
const loading = ref(true);
const profileFormRef = ref<FormInstance>();
const avatarUploaderRef = ref<InstanceType<typeof ImageUploader>>();
const savingProfile = ref(false);

const profileForm = ref({
  nickname: '',
  email: '',
  website: '',
  avatar: '',
});

const fillProfileForm = (user: User) => {
  profileForm.value = {
    nickname: user.nickname || '',
    email: user.email || '',
    website: user.website || '',
    avatar: user.avatar || '',
  };
};

const profileRules = computed<FormRules>(() => ({
  nickname: [
    { required: true, message: t('profile.nicknameRequired'), trigger: 'blur' },
    { min: 2, max: 32, message: t('profile.nicknameLength'), trigger: 'blur' },
  ],
  email: [
    { required: true, message: t('profile.emailRequired'), trigger: 'blur' },
    { type: 'email', message: t('profile.emailFormat'), trigger: 'blur' },
  ],
  website: [{ type: 'url', message: t('profile.websiteFormat'), trigger: 'blur' }],
}));

const loadProfile = async () => {
  try {
    const data = await getProfile();
    profile.value = data;
    fillProfileForm(data);
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : t('profile.loadFailed'));
  } finally {
    loading.value = false;
  }
};

const handleSaveProfile = async () => {
  if (!profileFormRef.value) return;

  try {
    await profileFormRef.value.validate();
  } catch {
    return;
  }

  savingProfile.value = true;
  try {
    let avatar = profileForm.value.avatar;
    if (avatarUploaderRef.value?.getPendingCount()) {
      const uploadedUrl = await avatarUploaderRef.value.uploadPendingFile();
      if (uploadedUrl) avatar = uploadedUrl;
    }

    const data = await updateProfile({
      nickname: profileForm.value.nickname.trim(),
      email: profileForm.value.email.trim(),
      website: profileForm.value.website.trim(),
      avatar: avatar.trim(),
    });

    profile.value = data;
    fillProfileForm(data);
    await fetchUserInfo().catch(() => {});
    ElMessage.success(t('profile.saveSuccess'));
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : t('common.operationFailed'));
  } finally {
    savingProfile.value = false;
  }
};

const passwordFormRef = ref<FormInstance>();
const savingPassword = ref(false);
const passwordForm = ref({
  old_password: '',
  new_password: '',
  confirm_password: '',
});

const passwordRules = computed<FormRules>(() => ({
  old_password: [{ required: true, message: t('profile.oldPasswordRequired'), trigger: 'blur' }],
  new_password: [
    { required: true, message: t('profile.newPasswordRequired'), trigger: 'blur' },
    { min: 6, max: 32, message: t('profile.newPasswordLength'), trigger: 'blur' },
    {
      validator: (_rule, value, callback) => {
        if (value && value === passwordForm.value.old_password) {
          callback(new Error(t('profile.passwordSameAsOld')));
          return;
        }
        callback();
      },
      trigger: 'blur',
    },
  ],
  confirm_password: [
    { required: true, message: t('profile.confirmPasswordRequired'), trigger: 'blur' },
    {
      validator: (_rule, value, callback) => {
        if (value !== passwordForm.value.new_password) {
          callback(new Error(t('profile.passwordMismatch')));
          return;
        }
        callback();
      },
      trigger: 'blur',
    },
  ],
}));

const handleChangePassword = async () => {
  if (!passwordFormRef.value) return;

  try {
    await passwordFormRef.value.validate();
  } catch {
    return;
  }

  savingPassword.value = true;
  try {
    await changePassword({
      old_password: passwordForm.value.old_password,
      new_password: passwordForm.value.new_password,
    });
    ElMessage.success(t('profile.passwordChanged'));
    clearAuthState();
    router.push('/login');
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : t('common.operationFailed'));
  } finally {
    savingPassword.value = false;
  }
};

onMounted(() => {
  if (profile.value) fillProfileForm(profile.value);
  loadProfile();
});
</script>

<style lang="scss" scoped>
.profile-page {
  height: 100%;

  :deep(.el-card) {
    height: 100%;
    display: flex;
    flex-direction: column;

    .el-card__body {
      flex: 1;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
  }
}

.toolbar {
  margin-bottom: 12px;

  h2 {
    margin: 0;
    font-size: 20px;
    font-weight: 500;
  }
}

.profile-content {
  flex: 1;
  overflow-y: auto;
  padding: 12px 16px 4px;
}

.profile-columns {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 32px;
  max-width: 1120px;
  margin: 0 auto;
  padding: 8px 8px 16px;

  &.single {
    grid-template-columns: minmax(0, 560px);
    justify-content: center;
  }
}

.password-section {
  border-left: 1px solid var(--el-border-color-lighter);
  padding-left: 32px;
}

.section-title {
  margin: 0 0 20px;
  font-size: 16px;
  font-weight: 500;
  color: var(--el-text-color-primary);
}

.password-tip {
  margin-bottom: 20px;
}

@media (max-width: 991px) {
  .profile-columns {
    grid-template-columns: 1fr;
    gap: 32px;

    &.single {
      grid-template-columns: 1fr;
    }
  }

  .password-section {
    border-left: none;
    border-top: 1px solid var(--el-border-color-lighter);
    padding-left: 0;
    padding-top: 32px;
  }
}

@media (max-width: 768px) {
  .toolbar h2 {
    font-size: 18px;
  }

  .profile-content {
    padding: 12px 4px 4px;
  }

  .profile-section :deep(.el-form-item__label) {
    width: 100px !important;
    font-size: 13px;
  }
}
</style>
