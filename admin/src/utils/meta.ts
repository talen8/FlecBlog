import { ref } from 'vue';
import { getPublicSettingGroup } from '@/api/sysconfig';
import { t } from '@/utils/i18n';

/** 管理端个性化配置 */
export interface AdminMeta {
  title: string;
  favicon: string;
}

const CACHE_KEY = 'flec_admin_meta';

/** 当前生效的个性化配置 */
export const adminMeta = ref<AdminMeta>({ title: '', favicon: '' });

/** 读取本地缓存，仅用于首屏防闪烁 */
export const getCachedMeta = (): AdminMeta => {
  try {
    const parsed = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}') as Partial<AdminMeta>;
    return { title: parsed.title || '', favicon: parsed.favicon || '' };
  } catch {
    return { title: '', favicon: '' };
  }
};

let manifestUrl: string | null = null;

/** 应用个性化配置：标题、图标、PWA manifest，并写入本地缓存 */
export const applyMeta = async (meta: AdminMeta): Promise<void> => {
  adminMeta.value = meta;
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(meta));
  } catch {
    // 存储不可用时忽略
  }
  document.title = meta.title || t('layout.logo');

  let iconLink = document.querySelector<HTMLLinkElement>('link[rel~="icon"]');
  if (!iconLink) {
    iconLink = document.createElement('link');
    iconLink.rel = 'icon';
    document.head.appendChild(iconLink);
  }
  iconLink.href = meta.favicon || '/favicon.ico';

  try {
    const response = await fetch('/manifest.webmanifest');
    if (!response.ok) return;
    const manifest = await response.json();
    manifest.name = meta.title || manifest.name;
    manifest.short_name = meta.title || manifest.short_name;
    if (meta.favicon) manifest.icons = [{ src: meta.favicon, sizes: 'any' }];

    const url = URL.createObjectURL(
      new Blob([JSON.stringify(manifest)], { type: 'application/manifest+json' })
    );
    const link = document.querySelector<HTMLLinkElement>('link[rel="manifest"]');
    if (link) link.href = url;
    if (manifestUrl) URL.revokeObjectURL(manifestUrl);
    manifestUrl = url;
  } catch {
    // 覆盖失败时保留静态 manifest
  }
};

/** 从公开接口加载个性化配置并应用 */
export const loadMeta = async (): Promise<void> => {
  try {
    const data = await getPublicSettingGroup('admin');
    applyMeta({
      title: (data.admin_title || '').trim(),
      favicon: (data.admin_favicon || '').trim(),
    });
  } catch {
    // 加载失败时保留本地缓存与默认值
  }
};
