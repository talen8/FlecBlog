/** 在 SSR 渲染前确定站点语言，供 $t() 与日期格式化使用 */
export default defineNuxtPlugin(async () => {
  const { data } = await useAsyncData('sysconfig-fetch', fetchAllGroups);
  const meta = setLanguage(data.value?.basic?.site_language);
  updateSiteConfig({ currentLocale: meta.language });
});
