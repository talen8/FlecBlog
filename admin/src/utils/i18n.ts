import zh from '@/locales/zh.json';
import zhTW from '@/locales/zh-TW.json';
import ja from '@/locales/ja.json';
import en from '@/locales/en.json';
import zhCn from 'element-plus/es/locale/lang/zh-cn';
import zhTw from 'element-plus/es/locale/lang/zh-tw';
import jaJP from 'element-plus/es/locale/lang/ja';
import enLocale from 'element-plus/es/locale/lang/en';

/** 后台支持的语言 */
export const LANGUAGES = [
  {
    code: 'zh',
    language: 'zh-CN',
    labelKey: 'layout.languageZh',
    elementLocale: zhCn,
  },
  {
    code: 'zh-TW',
    language: 'zh-Hant-TW',
    labelKey: 'layout.languageZHTW',
    elementLocale: zhTw,
  },
  {
    code: 'ja',
    language: 'ja',
    labelKey: 'layout.languageJa',
    elementLocale: jaJP,
  },
  {
    code: 'en',
    language: 'en',
    labelKey: 'layout.languageEn',
    elementLocale: enLocale,
  },
] as const;

type LanguageMeta = (typeof LANGUAGES)[number];

/** 后台默认语言 */
const DEFAULT_META = LANGUAGES[0];

const STORAGE_KEY = 'flec_admin_language';

type MessageNode = string | { [key: string]: MessageNode };
type Dictionary = Record<string, MessageNode>;

const dictionaries: Record<LanguageMeta['code'], Dictionary> = { zh, 'zh-TW': zhTW, ja, en };

/** 读取本地保存的后台语言，非法值回退中文 */
export function getLanguage(): LanguageMeta {
  const saved = localStorage.getItem(STORAGE_KEY);
  return LANGUAGES.find(meta => meta.code === saved) ?? DEFAULT_META;
}

let currentMeta: LanguageMeta = getLanguage();
const warnedKeys = new Set<string>();

/** 设置后台语言并刷新页面 */
export function setLanguage(raw: string) {
  if (raw === currentMeta.code) return;
  currentMeta = LANGUAGES.find(meta => meta.code === raw) ?? DEFAULT_META;
  localStorage.setItem(STORAGE_KEY, currentMeta.code);
  location.reload();
}

/** 按点分路径在嵌套词典中查找词条 */
function lookup(dict: Dictionary, key: string): string | undefined {
  let node: MessageNode = dict;
  for (const part of key.split('.')) {
    if (typeof node === 'string' || node[part] === undefined) return undefined;
    node = node[part];
  }
  return typeof node === 'string' ? node : undefined;
}

/** 判断当前语言词典中是否存在该词条 */
export function hasMessage(key: string): boolean {
  return lookup(dictionaries[currentMeta.code], key) !== undefined;
}

/** 按后台语言翻译词条，支持 {param} 插值 */
export function t(key: string, params?: Record<string, string | number>): string {
  const { code } = currentMeta;
  const template = lookup(dictionaries[code], key);

  if (template === undefined) {
    const warnedKey = `${code}.${key}`;
    if (!warnedKeys.has(warnedKey)) {
      warnedKeys.add(warnedKey);
      console.warn(`[i18n] 缺少词条: ${warnedKey}`);
    }
    return key;
  }

  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    params[name] === undefined ? match : String(params[name])
  );
}
