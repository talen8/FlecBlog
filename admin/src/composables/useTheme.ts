import { computed, ref } from 'vue';

/** 外观模式：浅色 / 深色 / 跟随系统 */
export type ThemeMode = 'light' | 'dark' | 'system';

const STORAGE_KEY = 'admin:appearance';
const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
const NEXT_MODE: Record<ThemeMode, ThemeMode> = { light: 'dark', dark: 'system', system: 'light' };

/** 读取本地外观偏好，非法值回退浅色 */
const readMode = (): ThemeMode => {
  try {
    const { mode } = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    if (mode === 'light' || mode === 'dark' || mode === 'system') return mode;
  } catch {
    // 解析失败时回退默认值
  }
  return 'light';
};

const mode = ref<ThemeMode>(readMode());
const systemDark = ref(mediaQuery.matches);
const isDark = computed(
  () => mode.value === 'dark' || (mode.value === 'system' && systemDark.value)
);

/** 切换 html.dark */
const applyTheme = () => document.documentElement.classList.toggle('dark', isDark.value);

/** 顶栏按钮：按 浅色 → 深色 → 跟随系统 循环切换 */
const cycleMode = () => {
  mode.value = NEXT_MODE[mode.value];
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ mode: mode.value }));
  } catch {
    // 存储不可用时忽略
  }
  applyTheme();
};

/** 初始化主题并监听系统主题变化 */
export const initTheme = () => {
  applyTheme();
  mediaQuery.addEventListener('change', () => {
    systemDark.value = mediaQuery.matches;
    applyTheme();
  });
};

export const useTheme = () => ({ mode, isDark, cycleMode });
