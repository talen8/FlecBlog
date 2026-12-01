import type { UserInfo } from '../../types/user';
import {
  getUserProfile,
  updateUserProfile,
  changePassword,
  setPassword,
  deactivateAccount,
  unbindOAuth,
} from './api/user';

// 用户信息状态
export const userInfo = ref<UserInfo | null>(null);
let userInfoPromise: Promise<void> | null = null;

export const waitUserInfo = async (): Promise<UserInfo | null> => {
  if (userInfoPromise) await userInfoPromise;
  return userInfo.value;
};

/**
 * 用户信息 Composable
 */
export const useUser = () => {
  const isLoggedIn = useAuth();
  const { getAvatarUrl } = useAvatar();

  // 获取用户信息
  const fetchUserInfo = async () => {
    if (!isLoggedIn.value) {
      userInfo.value = null;
      return;
    }

    if (userInfoPromise) return userInfoPromise;

    userInfoPromise = (async () => {
      try {
        userInfo.value = await getUserProfile();
      } catch (error) {
        console.error('获取用户信息失败:', error);
        userInfo.value = null;
      }
    })().finally(() => {
      userInfoPromise = null;
    });

    return userInfoPromise;
  };

  // 清除用户信息
  const clearUserInfo = () => {
    userInfo.value = null;
  };

  return {
    userInfo,
    userAvatar: computed(() => getAvatarUrl(userInfo.value || {})),
    userNickname: computed(() => userInfo.value?.nickname || $t('common.user')),
    userEmail: computed(() => userInfo.value?.email || ''),
    fetchUserInfo,
    clearUserInfo,
    getUserProfile,
    updateUserProfile,
    changePassword,
    setPassword,
    deactivateAccount,
    unbindOAuth,
  };
};
