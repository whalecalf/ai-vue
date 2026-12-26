<template>
    <el-form :model="formData" ref="formRef">
        <el-row :gutter="20">
            <template v-for="item in formItemAttrs" :key="item.prop">
                <el-col v-bind="item.col">
                    <el-form-item :label="item.label" :prop="item.prop">
                        <component :is="isComp(item.comp)" v-model="formData[item.prop]"
                            :placeholder="item.placeholder">
                            <template v-if="item.comp === 'el-select'">
                                <el-option label="全部" value="" />
                                <el-option v-for="opt in item.options" :key="opt.value" :label="opt.label"
                                    :value="opt.value" />
                            </template>
                        </component>
                    </el-form-item>
                </el-col>

            </template>
        </el-row>
        <el-space wrap :size="16">
            <el-button type="primary" @click="submitForm">查询</el-button>
            <el-button type="primary" @click="resetForm">重置</el-button>
        </el-space>
    </el-form>
</template>
<script setup lang="ts">
import { ref, reactive, computed } from 'vue'

const formData = reactive({})
const formRef = ref(null)

const props = defineProps<{
    formItem: any[]
}>()

const emit = defineEmits(['search'])

const formItemAttrs = computed(() => {
    const { formItem } = props
    formItem.forEach(item => {
        item.col = { xs: 24, sm: 12, md: 8, lg: 6, xl: 6 }
    })
    return formItem
})

const isComp = (comp) => {
    return comp
}
const submitForm = () => {
    console.log(formData)
    emit('search', formData)
}
const resetForm = () => {
    formRef.value?.resetFields()
}
</script>