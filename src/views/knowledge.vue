<template>
	<div>
		<PageHead title="知识文章">
			<template #buttons>
				<el-button type="primary" @click="handleEdit({})">新增</el-button>
			</template>
		</PageHead>
		<TableSearch :formItem="formItem" @search="handleSearch" />
		<el-table :data="tableData">
			<el-table-column prop="title" label="文章标题" width="300" fixed="left">
				<template #default="{ row }">
					<span>{{ row.title }}</span>
				</template>
			</el-table-column>

			<el-table-column prop="categoryName" label="分类">
				<template #default="{ row }">
					<span>{{ categoryMap[row.categoryId] ?? row.categoryName }}</span>
				</template>
			</el-table-column>

			<el-table-column prop="authorName" label="作者" width="150" />

			<el-table-column prop="readCount" label="阅读量" width="150" />

			<el-table-column prop="updatedAt" label="发布时间" width="150">
				<template #default="{ row }">
					{{ dayjs(row.publishedAt).format('YYYY-MM-DD HH:mm:ss') }}
				</template>
			</el-table-column>

			<el-table-column label="操作" width="240" fixed="right">
				<template #default="{ row }">
					<el-button @click="handleEdit(row)" text type="primary">
						编辑
					</el-button>

					<el-button v-if="row.status === 0 || row.status === 2" @click="handlePublish(row)" text
						type="success">
						发布
					</el-button>

					<el-button v-if="row.status === 1" @click="handleUnpublish(row)" text type="warning">
						下架
					</el-button>

					<el-button @click="handleDelete(row)" text type="danger">
						删除
					</el-button>
				</template>
			</el-table-column>
		</el-table>
		<el-pagination v-model:current-page="pagination.currentPage" v-model:page-size="pagination.size"
			:total="pagination.total" :page-sizes="[5, 10, 20, 50]" layout="total, sizes, prev, pager, next, jumper"
			background style="margin-top: 16px; justify-content: flex-end" @size-change="handleSizeChange"
			@current-change="handleCurrentChange" />

		<ArticleDialog v-model:dialogVisible="dialogVisible" :article="currentArticle" :categories="categories"
			@success="handleSuccess" />
	</div>
</template>

<script setup>
import PageHead from '@/components/PageHead.vue'
import TableSearch from '@/components/TableSearch.vue'
import { getCategoryTree, getArticlePage, getArticleDetail, deleteArticle, changeArticleStatus } from '../api/admin'
import { ref, reactive, onMounted } from 'vue'
import { dayjs } from 'element-plus'
import ArticleDialog from '@/components/ArticleDialog.vue'
import { ElMessage, ElMessageBox } from 'element-plus'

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
	},
	{
		comp: 'el-select',
		prop: 'status',
		label: '文章状态',
		placeholder: '请选择文章状态',
		options: [
			{ label: '草稿', value: 0 },
			{ label: '已发布', value: 1 },
			{ label: '已下架', value: 2 },
		],
	},
]

// 分类映射
const categoryMap = reactive({})

// 分类列表
const categories = ref([])


// 获取分类
onMounted(async () => {
	const data = await getCategoryTree()
	categories.value = data.map((item) => {
		categoryMap[item.id] = item.categoryName
		return { label: item.categoryName, value: item.id }
	})
	formItem[1].options = categories.value
	handleSearch()
})

// 文章数据
const tableData = ref([])

const lastQuery = ref({})

const pagination = reactive({ currentPage: 1, size: 10, total: 0 })

const handleSearch = async (formData) => {
	if (formData) {
		pagination.currentPage = 1
		// 记录查询条件，刷新列表/翻页时继续带上
		lastQuery.value = { ...formData }
	}
	const params = { ...lastQuery.value, ...pagination }
	const { records, total } = await getArticlePage(params)
	tableData.value = records
	pagination.total = total
}

const handleSizeChange = (size) => {
	pagination.size = size
	pagination.currentPage = 1
	handleSearch()
}
const handleCurrentChange = (page) => {
	pagination.currentPage = page
	handleSearch()
}

//新增和编辑文章
const dialogVisible = ref(false)
const currentArticle = ref(null)

const handleEdit = (row) => {
	if (!row.id) {
		currentArticle.value = {}
		dialogVisible.value = true
	} else {
		getArticleDetail(row.id).then(res => {
			currentArticle.value = res
			dialogVisible.value = true
		})
	}

}
const handlePublish = (row) => {
	ElMessageBox.confirm(
		`确认发布文章${row.title}吗？`,
		'确认',
		{
			confirmButtonText: '确认发布',
			cancelButtonText: '取消',
			type: 'info'
		}
	).then(() => {
		changeArticleStatus(row.id, {
			status: 1
		}).then(res => {
			ElMessage.success('发布成功')
			handleSearch()
		})
	})
}

// 新增/编辑成功后的回调：关闭弹窗并刷新列表
const handleSuccess = () => {
	dialogVisible.value = false
	handleSearch()
}
//下线
const handleUnpublish = (row) => {
	ElMessageBox.confirm(
		`确认下线文章${row.title}吗？`,
		'确认',
		{
			confirmButtonText: '确认下线',
			cancelButtonText: '取消',
			type: 'warning'
		}
	).then(() => {
		changeArticleStatus(row.id, {
			status: 2
		}).then(res => {
			ElMessage.success('下线成功')
			handleSearch()
		})
	})
}
//删除
const handleDelete = (row) => {
	ElMessageBox.confirm(
		`确认删除文章${row.title}吗？`,
		'确认',
		{
			confirmButtonText: '确认删除',
			cancelButtonText: '取消',
			type: 'danger'
		}
	).then(() => {
		deleteArticle(row.id).then(res => {
			ElMessage.success('删除成功')
			handleSearch()
		})
	})
}

</script>