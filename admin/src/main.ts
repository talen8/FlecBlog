import { createApp } from 'vue';
import ElementPlus from 'element-plus';
import en from 'element-plus/es/locale/lang/en';
import zhCn from 'element-plus/es/locale/lang/zh-cn';
import 'element-plus/dist/index.css';
import App from './App.vue';
import router from './router';
import { getLanguage, t } from './utils/i18n';
import './assets/css/main.scss';
import 'remixicon/fonts/remixicon.css';

const app = createApp(App);

document.documentElement.lang = getLanguage().language;
document.title = t('layout.logo');
app.use(router);
app.use(ElementPlus, {
  locale: getLanguage().code === 'en' ? en : zhCn,
});
app.mount('#app');
