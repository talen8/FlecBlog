import { createApp } from 'vue';
import ElementPlus from 'element-plus';
import 'element-plus/dist/index.css';
import 'element-plus/theme-chalk/dark/css-vars.css';
import App from './App.vue';
import router from './router';
import { getLanguage } from './utils/i18n';
import { applyMeta, getCachedMeta, loadMeta } from './utils/meta';
import { initTheme } from './composables/useTheme';
import './assets/css/main.scss';
import 'remixicon/fonts/remixicon.css';

initTheme();

const app = createApp(App);

document.documentElement.lang = getLanguage().language;
applyMeta(getCachedMeta());
loadMeta();
app.use(router);
app.use(ElementPlus, {
  locale: getLanguage().elementLocale,
});
app.mount('#app');
