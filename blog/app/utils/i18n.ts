import zh from '../locales/zh.json';
import zhTW from '../locales/zh-TW.json';
import ja from '../locales/ja.json';
import en from '../locales/en.json';

/** 站点支持的语言 */
export const LANGUAGES = [
  { code: 'zh', language: 'zh-CN', localeTag: 'zh_CN', deedLocale: 'zh-hans' },
  { code: 'zh-TW', language: 'zh-Hant-TW', localeTag: 'zh_TW', deedLocale: 'zh-hant' },
  { code: 'ja', language: 'ja', localeTag: 'ja_JP', deedLocale: 'ja' },
  { code: 'en', language: 'en', localeTag: 'en_US', deedLocale: 'en' },
] as const;

type LanguageMeta = (typeof LANGUAGES)[number];

/** 站点默认语言 */
const DEFAULT_META = LANGUAGES[0];

type MessageNode = string | { [key: string]: MessageNode };
type Dictionary = Record<string, MessageNode>;

const dictionaries: Record<LanguageMeta['code'], Dictionary> = { zh, 'zh-TW': zhTW, ja, en };

// 站点语言是站点级常量
let currentMeta: LanguageMeta = DEFAULT_META;
const warnedKeys = new Set<string>();

/** 设置站点语言 */
export function setLanguage(raw: string | null | undefined): LanguageMeta {
  currentMeta = LANGUAGES.find(def => def.code === raw) ?? DEFAULT_META;
  return currentMeta;
}

/** 读取当前站点语言 */
export function getLanguage(): LanguageMeta {
  return currentMeta;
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

/** 按站点语言翻译词条，支持 {param} 插值 */
export function $t(key: string, params?: Record<string, string | number>): string {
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
