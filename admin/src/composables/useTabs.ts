import { computed, ref, watch } from 'vue';
import router from '@/router';

/** 页签持久化状态 */
export interface TabsState {
  activePath: string;
  tabs: string[];
  pinned: string[];
}

const STORAGE_KEY = 'admin:tabs';
const HOME_PATH = '/';
const DEFAULT_STATE: TabsState = { activePath: HOME_PATH, tabs: [HOME_PATH], pinned: [HOME_PATH] };

/** 判断路径是否为布局内路由 */
export const isLayoutPath = (path: string): boolean => {
  const resolved = router.resolve(path);
  return resolved.matched[0]?.path === '/';
};

/** 去重 */
const unique = (list: string[]): string[] => [...new Set(list)];

/** 读取本地页签状态，解析失败或字段类型非法时回退默认值 */
const readState = (): TabsState => {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (
      !parsed ||
      typeof parsed.activePath !== 'string' ||
      !Array.isArray(parsed.tabs) ||
      !Array.isArray(parsed.pinned) ||
      !parsed.tabs.every((path: unknown) => typeof path === 'string') ||
      !parsed.pinned.every((path: unknown) => typeof path === 'string')
    ) {
      return { ...DEFAULT_STATE, tabs: [...DEFAULT_STATE.tabs], pinned: [...DEFAULT_STATE.pinned] };
    }

    const tabs = unique((parsed.tabs as string[]).filter(isLayoutPath));
    if (tabs.length === 0) tabs.push(HOME_PATH);
    const pinned = unique((parsed.pinned as string[]).filter(path => tabs.includes(path)));
    const activePath = tabs.includes(parsed.activePath)
      ? parsed.activePath
      : (tabs[0] ?? HOME_PATH);
    return { activePath, tabs, pinned };
  } catch {
    return { ...DEFAULT_STATE, tabs: [...DEFAULT_STATE.tabs], pinned: [...DEFAULT_STATE.pinned] };
  }
};

const initial = readState();
const tabs = ref<string[]>(initial.tabs);
const pinned = ref<string[]>(initial.pinned);
const activePath = ref<string>(initial.activePath);
const dirtyPaths = ref<string[]>([]);

/** 写入本地存储 */
const persist = () => {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        activePath: activePath.value,
        tabs: tabs.value,
        pinned: pinned.value,
      })
    );
  } catch {
    // 存储不可用时忽略
  }
};

watch([tabs, pinned, activePath], persist, { deep: true });

/** 已打开且需要缓存的页面组件 name 列表 */
const cachedNames = computed(() =>
  tabs.value
    .map(path => {
      const resolved = router.resolve(path);
      const record = resolved.matched[resolved.matched.length - 1];
      return record?.meta?.keepAlive && typeof record.name === 'string' ? record.name : '';
    })
    .filter(Boolean)
);

/** 打开或激活页签 */
const openTab = (path: string) => {
  if (!tabs.value.includes(path)) tabs.value.push(path);
  activePath.value = path;
};

/** 设置页签未保存状态 */
const setTabDirty = (path: string, dirty: boolean) => {
  if (dirty) {
    if (!dirtyPaths.value.includes(path)) dirtyPaths.value.push(path);
  } else {
    dirtyPaths.value = dirtyPaths.value.filter(item => item !== path);
  }
};

/** 页签是否存在未保存内容 */
const isTabDirty = (path: string): boolean => dirtyPaths.value.includes(path);

/** 关闭页签 */
const closeTab = (path: string): string | null => {
  if (pinned.value.includes(path)) return null;
  const index = tabs.value.indexOf(path);
  if (index === -1) return null;

  setTabDirty(path, false);
  const nextTabs = tabs.value.filter(item => item !== path);
  tabs.value = nextTabs.length > 0 ? nextTabs : [HOME_PATH];
  if (activePath.value !== path) return null;

  const nextPath = tabs.value[index] ?? tabs.value[index - 1] ?? HOME_PATH;
  activePath.value = nextPath;
  return nextPath;
};

/** 关闭所有非固定页签，保留当前激活页签 */
const closeAllTabs = () => {
  const keep = (path: string) => pinned.value.includes(path) || path === activePath.value;
  tabs.value.filter(path => !keep(path)).forEach(path => setTabDirty(path, false));
  tabs.value = tabs.value.filter(keep);
};

/** 切换固定状态 */
const togglePin = (path: string) => {
  if (pinned.value.includes(path)) {
    pinned.value = pinned.value.filter(item => item !== path);
  } else {
    pinned.value = [...pinned.value, path];
  }
};

export const useTabs = () => ({
  tabs,
  pinned,
  activePath,
  cachedNames,
  openTab,
  closeTab,
  closeAllTabs,
  togglePin,
  setTabDirty,
  isTabDirty,
});
