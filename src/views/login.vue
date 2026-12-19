<template>
    <div class="container">
        <div class="title">
            <div class="back-home">
                <el-icon>
                    <Back />
                </el-icon>
                <span @click="$router.push('/')">返回首页</span>
            </div>
            <div class="title-text">
                <h2>登陆您的账户</h2>
                <p>请输入您的登录信息</p>
            </div>
            <div class="form-container">
                <el-form ref="formRef" :model="formData" :rules="rules" class="login-form" @submit.prevent
                    label-position="top">
                    <el-form-item label="用户名或邮箱" prop="username">
                        <el-input v-model="formData.username" placeholder="请输入用户名或邮箱" size="large" />
                    </el-form-item>
                    <el-form-item label="密码" prop="password">
                        <el-input v-model="formData.password" type="password" placeholder="请输入密码" size="large"
                            show-password />
                    </el-form-item>
                    <el-button class="btn" size="large" type="primary" @click="submitForm(formRef)">登录</el-button>
                </el-form>
                <div class="footer">
                    <el-button type="text" @click="$router.push('/auth/register')">没有账户？立即注册</el-button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import type { FormInstance } from 'element-plus'
import type { LoginForm } from '@/types/admin'
import { login } from '../api/admin'
import { useRouter } from 'vue-router'

const router = useRouter();


const formRef = ref<FormInstance>()

const formData = reactive<LoginForm>({ username: '', password: '' })

const submitForm = async (formEl: FormInstance | undefined) => {
    if (!formEl) return
    await formEl.validate(async (valid, fields) => {
        if (valid) {
            login(formData).then(data => {
                if (!data.token) {
                    return console.error('登录失败')
                }
                //登录成功，将token和userInfo存储到localStorage
                localStorage.setItem('token', data.token)
                localStorage.setItem('userInfo', JSON.stringify(data.userInfo))
                //根据用户角色判断路径
                if (data.userInfo.userType === 2) {
                    router.push('/back/dashboard')
                } else {
                    router.push('/')
                }
            })
        } else {
            console.log('error submit!', fields)
        }
    })
}

</script>

<style scoped lang="scss">
.container {
    width: 384px;

    .title {
        .back-home {
            margin-bottom: 60px;
            font-family: var(--font-handwrite);
            font-size: 15px;
            color: var(--sketch-ink-light);
            cursor: pointer;
            display: flex;
            align-items: center;
            gap: 4px;
        }

        .title-text {
            text-align: center;

            h2 {
                font-family: var(--font-handwrite-cn);
                font-size: 38px;
                font-weight: 400;
                margin-bottom: 10px;
                color: var(--sketch-ink);
            }

            p {
                font-family: var(--font-handwrite);
                font-size: 16px;
                color: #9ca3af;
            }
        }

        .form-container {
            margin-top: 30px;
            background: #fff;
            border-radius: 6px 6px 6px 6px;
            padding: 28px 24px;
            box-shadow: 3px 4px 0 rgba(0, 0, 0, 0.08);

            .btn {
                margin-top: 32px;
                width: 100%;
                font-family: var(--font-handwrite);
                font-size: 18px;
            }

            .footer {
                margin-top: 20px;
                text-align: center;
            }
        }
    }
}
</style>