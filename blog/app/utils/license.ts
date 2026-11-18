import type { CopyrightLicense, LicenseKey } from '../../types/theme';

/** 协议静态信息 */
const LICENSE_LIBRARY: Record<
  LicenseKey,
  Omit<CopyrightLicense, 'name' | 'url'> & { path: string }
> = {
  'cc-by': {
    short: 'CC BY 4.0',
    path: 'https://creativecommons.org/licenses/by/4.0',
    clauses: ['by'],
  },
  'cc-by-sa': {
    short: 'CC BY-SA 4.0',
    path: 'https://creativecommons.org/licenses/by-sa/4.0',
    clauses: ['by', 'sa'],
  },
  'cc-by-nd': {
    short: 'CC BY-ND 4.0',
    path: 'https://creativecommons.org/licenses/by-nd/4.0',
    clauses: ['by', 'nd'],
  },
  'cc-by-nc': {
    short: 'CC BY-NC 4.0',
    path: 'https://creativecommons.org/licenses/by-nc/4.0',
    clauses: ['by', 'nc'],
  },
  'cc-by-nc-sa': {
    short: 'CC BY-NC-SA 4.0',
    path: 'https://creativecommons.org/licenses/by-nc-sa/4.0',
    clauses: ['by', 'nc', 'sa'],
  },
  'cc-by-nc-nd': {
    short: 'CC BY-NC-ND 4.0',
    path: 'https://creativecommons.org/licenses/by-nc-nd/4.0',
    clauses: ['by', 'nc', 'nd'],
  },
  cc0: {
    short: 'CC0 1.0',
    path: 'https://creativecommons.org/publicdomain/zero/1.0',
    clauses: ['cc0'],
  },
};

/** 协议名称的词条 key */
const LICENSE_NAME_KEYS: Record<LicenseKey, string> = {
  'cc-by': 'license.by',
  'cc-by-sa': 'license.bySa',
  'cc-by-nd': 'license.byNd',
  'cc-by-nc': 'license.byNc',
  'cc-by-nc-sa': 'license.byNcSa',
  'cc-by-nc-nd': 'license.byNcNd',
  cc0: 'license.cc0',
};

/** 协议条款页的 CC 语言代码 */
const DEED_LOCALES: Record<'zh' | 'en', string> = {
  zh: 'zh-hans',
  en: 'en',
};

/**
 * 按主题配置取值获取协议完整信息，未配置或取值非法时回退为 CC BY-NC-SA 4.0
 * @param value - 主题配置 copyright_license 的原始值
 * @returns 协议完整信息（简称、名称、条款页地址、条款标识）
 */
export const getLicense = (value: unknown): CopyrightLicense => {
  const key: LicenseKey =
    typeof value === 'string' && value in LICENSE_LIBRARY ? (value as LicenseKey) : 'cc-by-nc-sa';
  const { path, ...info } = LICENSE_LIBRARY[key];
  const deedLocale = DEED_LOCALES[getLanguage().code];
  return { ...info, url: `${path}/deed.${deedLocale}`, name: $t(LICENSE_NAME_KEYS[key]) };
};
