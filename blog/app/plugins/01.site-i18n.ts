/** 在 SSR 渲染前确定站点语言与时区，供 $t() 与日期格式化使用 */
export default defineNuxtPlugin(async () => {
  const { data } = await useAsyncData('sysconfig-fetch', fetchAllGroups, { dedupe: 'defer' });
  const meta = setLanguage(data.value?.basic?.site_language);
  setTimezone(data.value?.basic?.site_timezone);
  updateSiteConfig({ currentLocale: meta.language });
});
