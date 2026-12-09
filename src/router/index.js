import { createRouter, createWebHashHistory } from 'vue-router'
import BackendLayout from '@/components/BackendLayout.vue'

//路由配置
const backendRoutes = [{
    path: '/back',
    component: BackendLayout,
    children: [
        
    ]
}]

 const backendRouter = createRouter({
    history: createWebHashHistory(),
    routes: backendRoutes
})

export default backendRouter
