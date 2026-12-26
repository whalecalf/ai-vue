<template>
    <el-dialog :title="isEdit ? '更新文章' : '创建文章'" v-model="dialogVisible" width="50%" @close="handleClose">
        <el-form :model="formData" :rules="rules" ref="formRef" label-width="120px">
            <el-form-item label="文章标题" prop="title">
                <el-input v-model="formData.title" placeholder="请输入文章标题" maxlength="50" show-word-limit clearable />
            </el-form-item>
            <el-form-item label="所属分类" prop="categoryId">
                <el-select v-model="formData.categoryId" placeholder="请选择分类">
                    <el-option v-for="item in categories" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
            </el-form-item>
            <el-form-item label="文章摘要" prop="summary">
                <el-input v-model="formData.summary" placeholder="请输入文章摘要" maxlength="200" show-word-limit clearable />
            </el-form-item>
            <el-form-item label="标签" prop="tags">
                <el-select v-model="formData.tagArray" placeholder="请输入文章标签(多个标签用逗号隔开)" multiple filterable allow-create
                    width="100%">
                    <el-option v-for="tag in commonTags" :key="tag" :label="tag" :value="tag" />
                </el-select>
            </el-form-item>
            <el-form-item label="封面图片">
                <div class="cover-upload">
                    <el-upload class="avatar-uploader" action="#" :before-upload="beforerUpload"
                        :http-request="handleUploadRequest" accept="image/*" :show-file-list="false">
                        <div class="cover-placeholder" v-if="!imgUrl">
                            <p>点击上传封面</p>
                        </div>
                        <img v-else :src="imgUrl" alt="封面图片" class="cover-image">
                    </el-upload>
                    <div v-if="imgUrl" class="cover-remove">
                        <el-button type="danger" size="mini" @click="handleRemove">移除封面</el-button>
                    </div>
                </div>
            </el-form-item>
            <el-form-item label="文章内容" prop="content">
                <RichTextEditor v-model:modelValue="formData.content" placeholder="请输入文章内容，支持富文本格式" maxCharCount="5000"
                    @change="handleContentChange" @created="handleEditorCreated" minHeight="400px" />
            </el-form-item>
        </el-form>
        <div v-if="btnPreview">
            <h3>内容预览</h3>
            <div v-html="formData.content"></div>
        </div>
        <template #footer>
            <el-button @click="btnPreview = !btnPreview">{{ btnPreview ? '关闭预览' : '预览效果' }}</el-button>
            <el-button @click="handleClose">取消</el-button>
            <el-button type="primary" :loading="loading" @click="handleSubmit">{{ isEdit ? '更新文章' : '创建文章'
            }}</el-button>
        </template>
    </el-dialog>
</template>

<script setup>
import { ref, reactive, computed, watch, nextTick } from 'vue'
import RichTextEditor from '@/components/RichTextEditor.vue'
import { ElMessage } from 'element-plus'
import { uploadFile, createArticle, updateArticle } from '@/api/admin'

const emit = defineEmits(['update:dialogVisible', 'success'])

const props = defineProps({
    dialogVisible: {
        type: Boolean,
        default: false
    },
    article: {
        type: Object,
        default: null
    },
    categories: {
        type: Array,
        default: () => []
    }
})

const dialogVisible = computed({
    get: () => props.dialogVisible,
    set: (val) => {
        // 把新值回写给父组件
        emit('update:dialogVisible', val)
    }
})

const formRef = ref()
const loading = ref(false)
const btnPreview = ref(false)

// 表单数据
const formData = reactive({
    title: '',
    content: '',
    coverImage: '',
    categoryId: 1,
    summary: '',
    tags: '',
    tagArray: [],
    id: ''
})

const emptyForm = () => ({
    title: '',
    content: '',
    coverImage: '',
    categoryId: 1,
    summary: '',
    tags: '',
    tagArray: [],
    id: ''
})

// 回填表单：只取需要的字段，并把 tags 字符串转成 tagArray
const fillForm = (article) => {
    Object.assign(formData, emptyForm(), {
        title: article?.title ?? '',
        content: article?.content ?? '',
        coverImage: article?.coverImage ?? '',
        categoryId: article?.categoryId ?? 1,
        summary: article?.summary ?? '',
        tags: article?.tags ?? '',
        tagArray: article?.tags ? String(article.tags).split(',').filter(Boolean) : [],
        id: article?.id ?? ''
    })
}

const commonTags = [
    '情绪管理', '焦虑', '抑郁', '压力', '睡眠',
    '冥想', '正念', '放松', '心理健康', '自我成长',
    '人际关系', '工作压力', '学习方法', '生活技巧'
]

const rules = reactive({
    title: [
        { required: true, message: '请输入文章标题', trigger: 'blur' },
        { min: 1, max: 200, message: '长度在 1 到 200 个字符', trigger: 'blur' }
    ],
    categoryId: [
        { required: true, message: '请选择所属分类', trigger: 'change' }
    ],
    content: [
        { required: true, message: '请输入文章内容', trigger: 'blur' },
        { min: 1, max: 5000, message: '长度最多5000个字符', trigger: 'blur' }
    ],
})


// 上传封面图片
const imgUrl = ref('')
// 图片访问地址前缀（后端文件服务器地址）
const fileBaseUrl = 'http://tqgc7f7kn.hn-bkt.clouddn.com/'
const beforerUpload = (file) => {
    const isLt5M = file.size / 1024 / 1024 < 5
    const isImage = file.type.startsWith('image/')
    if (!isImage) {
        ElMessage.error('请上传图片文件')
        return false
    }
    if (!isLt5M) {
        ElMessage.error('图片大小不能超过5M')
        return false
    }
    return true
}

// 打开时回填文章数据 / 重置表单
watch(() => props.dialogVisible, (visible) => {
    if (!visible) return
    btnPreview.value = false
    const article = props.article
    fillForm(article && article.id ? article : null)
    imgUrl.value = formData.coverImage ? fileBaseUrl + formData.coverImage : ''
    nextTick(() => {
        formRef.value?.clearValidate()
        // 编辑时把内容同步给富文本编辑器
        if (formData.content && editorInstance.value) {
            editorInstance.value.setHtml(formData.content)
        }
    })
})

const handleClose = () => {
    btnPreview.value = false
    loading.value = false
    emit('update:dialogVisible', false)
}

const businessId = ref(null)
const handleUploadRequest = async ({ file }) => {
    businessId.value = crypto.randomUUID()
    const fileRes = await uploadFile(file, {
        businessId: businessId.value,
    })
    // 打印返回结构，确认字段名
    console.log('上传返回:', fileRes)
    // 兼容多种字段名
    const filePath = fileRes?.filePath || fileRes?.url || fileRes?.fileUrl || fileRes?.path || ''
    // 拼接图片地址（图片前缀需按后端实际地址调整）
    imgUrl.value = fileBaseUrl + filePath
    formData.coverImage = filePath
}

const handleRemove = () => {
    imgUrl.value = ''
    formData.coverImage = ''
}

// 文章内容改变时，更新摘要
const handleContentChange = (data) => {
    formData.content = data.html;
}

const editorInstance = ref(null)
// 富文本编辑器创建时，设置默认值
const handleEditorCreated = (editor) => {
    editorInstance.value = editor
    //编辑 确保 formData.content 是最新值
    if (formData.content && editor) {
        nextTick(() => {
            editor.setHtml(formData.content)
        })
    }
}

const isEdit = computed(() => !!props.article?.id)

const handleSubmit = async () => {
    if (!formRef.value) return
    try {
        await formRef.value.validate()
    } catch {
        return
    }

    loading.value = true
    const { tagArray, ...rest } = formData
    const submitData = {
        ...rest,
        tags: (tagArray || []).join(',')
    }

    try {
        if (isEdit.value) {
            await updateArticle(props.article.id, submitData)
        } else {
            await createArticle(submitData)
        }
        ElMessage.success(isEdit.value ? '文章更新成功' : '文章创建成功')
        emit('success')
        dialogVisible.value = false
    } catch (err) {
        // 错误提示已由响应拦截器统一处理，这里只结束 loading
        console.error('提交文章失败:', err)
    } finally {
        loading.value = false
    }
}

</script>

<style lang="scss" scoped>
.cover-placeholder {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 200px;
    height: 120px;
    color: #999;
    background-color: #f5f5f5;
    flex-direction: column;
}

.cover-image {
    width: 200px;
    height: 120px;
    display: block;
}
</style>