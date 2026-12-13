import { createApp } from 'vue'
import App from './App.vue'
import router from './router'

// TDesign 设计变量
import 'tdesign-vue-next/es/style/index.css'
// 插件式 API 样式
import 'tdesign-vue-next/es/message/style/index.css'
import 'tdesign-vue-next/es/dialog/style/index.css'
import './styles/global.css'

createApp(App).use(router).mount('#app')
