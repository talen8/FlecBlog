import { createApp } from 'vue'
import App from './App.vue'
import router from './router'

// 1. TDesign 设计变量（必需，且必须在主题覆盖之前）
import 'tdesign-vue-next/es/style/index.css'
// 2. 插件式 API 的样式：按需引入不会自动带入，需手动补充
import 'tdesign-vue-next/es/message/style/index.css'
import 'tdesign-vue-next/es/dialog/style/index.css'
import './styles/global.css'

createApp(App).use(router).mount('#app')
