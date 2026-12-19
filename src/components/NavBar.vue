<template>
    <div class="navbar">
        <div class="flex-box">
            <el-button @click="handleCollapse">
                <el-icon>
                    <Expand />
                </el-icon>
            </el-button>
            <p class="page-title">{{"导航栏"}}</p>
        </div>
        <div class="flex-box">
            <el-dropdown @command="handleCommand">
				<div class="flex-box">
					<el-image :src="userImg" fit="cover" class="user-avatar" />
					<p class="user-name">admin</p>
					<el-icon><ArrowDown /></el-icon>
				</div>
				<template #dropdown >
					<el-dropdown-menu>
						<el-dropdown-item command="layout"
							>退出登录</el-dropdown-item
						>
					</el-dropdown-menu>
				</template>
			</el-dropdown>
        </div>
    </div>
</template>

<script setup>
import { useAdminStore } from '@/stores/admin'
const handleCommand = (command) => {
    if (command === 'layout') {
        router.push({ name: 'Login' })
    }
}
const adminStore = useAdminStore()
const handleCollapse = () => {
    useAdminStore().toggleCollapsed()
}
</script>

<style scoped lang="scss">
.navbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 15px;
    height: 100%;
    background-color: #fff;
    border-bottom: 1px solid #e5e7eb;
    box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);

    .flex-box {
        display: flex;
        align-items: center;
        justify-content: center;
    }

    .user-avatar {
        width: 32px;
        height: 32px;
        border-radius: 50%;
        overflow: hidden;
        margin-right: 10px;
    }

    .page-title {
        font-size: 26px;
        font-weight: bold;
        color: #1f2927;
        margin-left: 20px;
    }
}
</style>