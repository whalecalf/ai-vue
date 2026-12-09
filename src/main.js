import { createApp } from 'vue'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import './style.css'
import App from './App.vue'
import backendRouter from './router'

const app = createApp(App)
app.use(ElementPlus)
app.use(backendRouter)
app.mount('#app')