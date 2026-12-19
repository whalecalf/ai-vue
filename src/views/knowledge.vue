<template>
    <div>
        <PageHead title="知识文章" >
            <template #buttons>
                <el-button type="primary">新增</el-button>
            </template>
        </PageHead>
        <TableSearch :formItem="formItem" @search="handleSearch" />
    </div>
</template>

<script setup >
import PageHead from '@/components/PageHead.vue'
import TableSearch from '@/components/TableSearch.vue'
const formItem = [
	{
		comp: 'el-input',
		prop: 'title',
		label: '文章标题',
		placeholder: '请输入文章标题',
	},
    {
		comp: 'el-select',
		prop: 'categoryId',
		label: '文章分类',
		placeholder: '请选择文章分类',
		options: [
			{
				value: 1,
				label: '分类1',
			},
			{
				value: 2,
				label: '分类2',
			},
		],
	},
]
</script>