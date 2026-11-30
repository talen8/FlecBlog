<template>
  <el-dialog
    v-model="visible"
    :title="dialogTitle"
    width="90%"
    style="max-width: 600px"
    :close-on-click-modal="false"
  >
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px">
      <el-form-item :label="t('userForm.email')" prop="email">
        <el-input
          v-model="formData.email"
          :placeholder="t('userForm.emailPlaceholder')"
          clearable
        />
      </el-form-item>

      <el-form-item :label="t('userForm.nickname')" prop="nickname">
        <el-input
          v-model="formData.nickname"
          :placeholder="t('userForm.nicknamePlaceholder')"
          clearable
        />
      </el-form-item>

      <el-form-item :label="t('userForm.website')" prop="website">
        <el-input
          v-model="formData.website"
          :placeholder="t('userForm.websitePlaceholder')"
          clearable
        />
      </el-form-item>

      <el-form-item :label="t('userForm.badge')" prop="badge">
        <el-input
          v-model="formData.badge"
          :placeholder="t('userForm.badgePlaceholder')"
          clearable
        />
      </el-form-item>

      <el-form-item :label="t('userForm.password')" prop="password">
        <el-input
          v-model="formData.password"
          type="password"
          :placeholder="
            isEdit ? t('userForm.passwordEditPlaceholder') : t('userForm.passwordPlaceholder')
          "
          show-password
          clearable
          autocomplete="new-password"
        />
      </el-form-item>

      <el-form-item :label="t('userForm.avatar')" prop="avatar">
        <ImageUploader
          ref="avatarUploaderRef"
          v-model="formData.avatar"
          upload-type="user_avatar"
          width="120px"
          height="120px"
        />
      </el-form-item>

      <el-form-item :label="t('userForm.role')" prop="role">
        <el-select
          v-model="formData.role"
          :placeholder="t('userForm.rolePlaceholder')"
          style="width: 100%"
        >
          <el-option
            v-for="option in roleOptions"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item v-if="isEdit" :label="t('userForm.status')" prop="is_enabled">
        <el-switch
          v-model="formData.is_enabled"
          :active-text="t('userForm.enabled')"
          :inactive-text="t('userForm.disabled')"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleCancel">{{ t('common.cancel') }}</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitLoading">
          {{ t('common.confirm') }}
        </el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { ElMessage, type FormInstance, type FormRules } from 'element-plus';
import type { User, CreateUserRequest, UpdateUserRequest } from '@/types/user';
import { createUser, updateUser } from '@/api/user';
import ImageUploader from '@/components/common/ImageUploader.vue';
import { isSuperAdmin } from '@/utils/auth';
import { t } from '@/utils/i18n';

type UserRoleOption = CreateUserRequest['role'];

interface UserFormData {
  password: string;
  email: string;
  nickname: string;
  avatar?: string;
  badge?: string;
  website?: string;
  role: UserRoleOption;
  is_enabled?: boolean;
}

const props = defineProps<{
  modelValue: boolean;
  editUser?: User | null;
}>();

const emit = defineEmits(['update:modelValue', 'success']);

const visible = computed({
  get: () => props.modelValue,
  set: val => emit('update:modelValue', val),
});

const isEdit = computed(() => !!props.editUser);
const dialogTitle = computed(() =>
  isEdit.value ? t('userForm.editTitle') : t('userForm.createTitle')
);
const canAssignAdminRole = computed(() => isSuperAdmin());
const roleOptions = computed<{ label: string; value: UserRoleOption }[]>(() => {
  const options: { label: string; value: UserRoleOption }[] = [
    { label: t('userForm.roleUser'), value: 'user' },
    { label: t('userForm.roleGuest'), value: 'guest' },
  ];

  if (canAssignAdminRole.value) {
    return [
      { label: t('userForm.roleSuperAdmin'), value: 'super_admin' },
      { label: t('userForm.roleAdmin'), value: 'admin' },
      ...options,
    ];
  }

  return options;
});

const submitLoading = ref(false);
const formRef = ref<FormInstance>();
const avatarUploaderRef = ref<InstanceType<typeof ImageUploader>>();

const getDefaultRole = (): UserRoleOption => roleOptions.value[0]?.value || 'user';

// 表单数据
const formData = ref<UserFormData>({
  password: '',
  email: '',
  nickname: '',
  avatar: '',
  badge: '',
  website: '',
  role: getDefaultRole(),
  is_enabled: true,
});

// 表单验证规则
const formRules = computed<FormRules>(() => ({
  password: [
    {
      required: !isEdit.value,
      message: t('userForm.passwordRequired'),
      trigger: 'blur',
    },
    {
      min: 6,
      max: 32,
      message: t('userForm.passwordLength'),
      trigger: 'blur',
    },
  ],
  email: [
    { required: true, message: t('userForm.emailRequired'), trigger: 'blur' },
    { type: 'email', message: t('userForm.emailFormat'), trigger: 'blur' },
  ],
  website: [{ type: 'url', message: t('userForm.websiteFormat'), trigger: 'blur' }],
  nickname: [
    { required: true, message: t('userForm.nicknameRequired'), trigger: 'blur' },
    { min: 2, max: 32, message: t('userForm.nicknameLength'), trigger: 'blur' },
  ],
  role: [{ required: true, message: t('userForm.roleRequired'), trigger: 'change' }],
}));

// 重置表单数据
const resetFormData = () => {
  formData.value = {
    password: '',
    email: '',
    nickname: '',
    avatar: '',
    badge: '',
    website: '',
    role: getDefaultRole(),
    is_enabled: true,
  };
};

// 监听编辑用户变化
watch(
  () => props.editUser,
  user => {
    if (user) {
      formData.value = {
        password: '',
        email: user.email || '',
        nickname: user.nickname || '',
        avatar: user.avatar || '',
        badge: user.badge || '',
        website: user.website || '',
        role: user.role as UserRoleOption,
        is_enabled: user.is_enabled,
      };
    } else {
      resetFormData();
    }

    // 清除表单验证
    setTimeout(() => {
      formRef.value?.clearValidate();
    }, 0);
  },
  { immediate: true }
);

watch(roleOptions, options => {
  if (!options.some(option => option.value === formData.value.role)) {
    formData.value.role = getDefaultRole();
  }
});

// 取消
const handleCancel = () => {
  visible.value = false;
};

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return;

  try {
    await formRef.value.validate();
    submitLoading.value = true;

    // 如果有新选择的头像文件，先上传
    if (avatarUploaderRef.value?.getPendingCount()) {
      try {
        const uploadedUrl = await avatarUploaderRef.value.uploadPendingFile();
        if (uploadedUrl) {
          formData.value.avatar = uploadedUrl;
        }
      } catch (error: unknown) {
        submitLoading.value = false;
        ElMessage.error((error as Error)?.message || t('userForm.avatarUploadFailed'));
        return;
      }
    }

    if (isEdit.value && props.editUser) {
      // 编辑用户
      const updateData: UpdateUserRequest = {
        email: formData.value.email,
        nickname: formData.value.nickname,
        avatar: formData.value.avatar,
        badge: formData.value.badge,
        website: formData.value.website,
        role: formData.value.role,
        is_enabled: formData.value.is_enabled,
      };

      // 如果填写了新密码，则包含密码字段
      if (formData.value.password) {
        updateData.password = formData.value.password;
      }

      await updateUser(props.editUser.id, updateData);
    } else {
      // 新增用户
      const createData: CreateUserRequest = {
        password: formData.value.password,
        email: formData.value.email,
        nickname: formData.value.nickname,
        avatar: formData.value.avatar,
        badge: formData.value.badge,
        website: formData.value.website,
        role: formData.value.role,
      };
      await createUser(createData);
    }

    visible.value = false;
    emit('success');
  } catch (error) {
    if (error instanceof Error) {
      ElMessage.error(error.message);
    }
  } finally {
    submitLoading.value = false;
  }
};
</script>
