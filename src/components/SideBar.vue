<template>
    <el-aside :width="isCollapse ? '64px' : '264px'">
        <el-menu :collapse="isCollapse" :collapse-transition="false" default-active="2" class="el-menu-vertical-demo" @open="handleOpen" @close="handleClose">
            <div class="brand">
                <el-image style="width: 50px; height: 50px" :src="iconUrl" alt="logo" />
                <div v-show="!isCollapse" class="info-card">
                    <h1 class="brand-title">心理健康AI助手</h1>
                    <p class="brand-subtitle">管理后台</p>
                </div>
            </div>
            <el-menu-item @click="selectMenu" v-for="item in router.options.routes[0].children" :key="item.path" :index="item.path">
                <el-icon>
                    <component :is="item.meta.icon"></component>
                </el-icon>
                <span>{{ item.meta.title }}</span>
            </el-menu-item>
        </el-menu>

    </el-aside>
</template>
<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAdminStore } from '@/stores/admin'
const router = useRouter()
const adminStore = useAdminStore()
const isCollapse = computed(() => adminStore.isCollapsed)

const iconUrl = new URL('@/assets/机器人.png',import.meta.url).href
const handleOpen = () => {

}
const handleClose = () => {

}
const selectMenu = (key) => {
    const currentRoute = router.options.routes[0];
    router.push(`${currentRoute.path}/${key.index}`)
}
</script>
<style lang="scss" scoped>
.el-menu-vertical-demo {
    height: 100%;

    .brand {
        display: flex;
        justify-self: center;
        align-self: center;
        padding: 10px;
        background-color: #fff;
        border-bottom: 1px solid #e5e7eb;

        .info-card {
            margin-left: 10px;

            .brand-title {
                font-family: var(--font-handwrite-cn);
                font-size: 20px;
                font-weight: 400;
                margin-bottom: 5px;
                color: #333;
            }

            .brand-subtitle {
                font-size: 13px;
                color: #9ca3af;
            }
        }
    }
}
</style>