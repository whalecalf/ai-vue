<template>
    <div>
        <PageHead title="咨询记录" />
        <el-table :data="tableData" style="width: 100%">
            <el-table-column label="会话ID" prop="createTime" width="100">
                <template #default="scope">
                    <el-avatar>{{ scope.row.userNickname }}</el-avatar>
                </template>
            </el-table-column>
            <el-table-column label="情绪日志">
                <template #default="scope">
                    <div class="session-title">{{ scope.row.sessionTitle }}</div>
                    <div class="session-preview">{{ scope.row.lastMessageContent }}</div>
                </template>
            </el-table-column>
            <el-table-column prop="messageCount" label="消息数" width="100" />
            <el-table-column prop="lastMessageAt" label="时间" width="160">
                <template #default="scope">
                    {{ dayjs(scope.row.lastMessageAt).format('YYYY-MM-DD HH:mm:ss') }}
                </template>
            </el-table-column>
            <el-table-column label="操作" width="100">
                <template #default="scope">
                    <el-button type="primary" text @click="viewSessionDetail(scope.row)">详情</el-button>
                </template>
            </el-table-column>
        </el-table>
        <el-pagination style="margin-top: 25px;" :page-size="pagination.size" layout="prev, pager, next"
            :total="pagination.total" @change="handleChange">
        </el-pagination>
    </div>
    <el-dialog v-model="showDetailDialog" title="咨询会话详情" width="min(960px, 74vw)" top="4vh"
        class="session-detail-dialog" body-class="session-detail-body" :close-on-click-modal="false">
        <div class="session-detail">
            <div class="detail-header">
                <div class="detail-row">
                    <div class="detail-label">用户：</div>
                    <div class="detail-value">{{ sessionDetail.userNickname }}</div>
                </div>
                <div class="detail-row">
                    <div class="detail-label">开始时间：</div>
                    <div class="detail-value">{{ dayjs(sessionDetail.startedAt).format('YYYY-MM-DD HH:mm:ss') }}</div>
                </div>
                <div class="detail-row">
                    <div class="detail-label">消息数：</div>
                    <div class="detail-value">{{ sessionDetail.messageCount }}</div>
                </div>
            </div>
            <div class="messages-container">
                <div class="messages-header">
                    <h4>对话记录</h4>
                </div>
                <div class="messages-list" v-loading="loadingMessages">
                    <div class="message-item" v-for="item in sessionMessages" :key="item.id"
                        :class="item.senderType === 1 ? 'user-message' : 'ai-message'">
                        <div class="message-header">
                            <span class="sender">{{ item.senderType === 1 ? '用户' : 'AI助手' }}</span>
                            <span class="time">{{ dayjs(item.createdAt).format('YYYY-MM-DD HH:mm:ss') }}</span>
                        </div>
                        <div class="message-content">
                            {{ item.content }}
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <template #footer>
            <el-button @click="showDetailDialog = false">关闭</el-button>
        </template>
    </el-dialog>
</template>
<script setup>
import { ref, reactive, onMounted } from 'vue'
import { dayjs } from 'element-plus'
import PageHead from '../components/PageHead.vue'
import { getConsultationPage, getSessionDetail } from '../api/admin'

const tableData = ref([])

const pagination = ref({
    total: 0,
    Size: 10,
    currentPage: 1
})

const sessionDetail = ref({})
const sessionMessages = ref([])
const loadingMessages = ref(false)
const viewSessionDetail = (row) => {
    loadingMessages.value = true
    showDetailDialog.value = true
    getSessionDetail(row.id).then(res => {
        loadingMessages.value = false
        sessionMessages.value = res
        sessionDetail.value = row

    })

}

const handleChange = (page) => {
    pagination.currentPage = page
    handleSearch()
}

const handleSearch = () => {
    getConsultationPage(pagination).then(res => {
        const { records, total } = res
        tableData.value = records
        pagination.total = total
    })
}

//详情
const showDetailDialog = ref(false)

onMounted(() => {
    handleSearch()
})


</script>
<style lang="scss" scoped>
.session-title {
    font-weight: 500;
    color: #333;
    margin-bottom: 4px;
}

.session-preview {
    font-size: 13px;
    color: #666;
    margin-bottom: 4px;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
}

.session-detail {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;

    .detail-header {
        flex-shrink: 0;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px 32px;
        margin-bottom: 16px;
        padding: 12px 16px;
        background: #f8f9fa;
        border-radius: 8px;
        border: 1px solid #e9ecef;
    }

    .detail-row {
        display: flex;
        align-items: center;
        min-width: 0;

        .detail-label {
            font-weight: 500;
            color: #495057;
            flex-shrink: 0;
        }

        .detail-value {
            color: #333;
            min-width: 0;
            word-break: break-all;
        }
    }
}

.messages-container {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    margin-top: 0;

    .messages-header {
        flex-shrink: 0;
        margin-bottom: 12px;

        h4 {
            margin: 0;
            color: #333;
            font-size: 16px;
            font-weight: 500;
        }
    }

    .messages-list {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        border: 1px solid #e9ecef;
        border-radius: 8px;
        padding: 16px;
        background: #fff;
        scrollbar-width: thin;
        scrollbar-color: #d4d7de transparent;

        &::-webkit-scrollbar {
            width: 6px;
        }

        &::-webkit-scrollbar-thumb {
            background: #d4d7de;
            border-radius: 3px;

            &:hover {
                background: #b8bcc4;
            }
        }

        &::-webkit-scrollbar-track {
            background: transparent;
        }

        .message-item {
            margin-bottom: 12px;
            padding: 12px;
            border-radius: 8px;
            background: #f8f9fa;
            border: 1px solid #e9ecef;

            &:last-child {
                margin-bottom: 0;
            }

            &.user-message {
                background: #e8f4fd;
            }

            &.ai-message {
                background: #f0f9f0;
            }
        }

        .message-header {
            display: flex;
            justify-content: space-between;
            align-items: center;

            .sender {
                font-weight: 500;
                color: #333;
                display: flex;
                align-items: center;
                gap: 4px;
            }

            .time {
                font-size: 12px;
                color: #999;
            }
        }

        .message-content {
            color: #333;
            line-height: 1.6;
            white-space: pre-wrap;
            word-break: break-word;
            margin-top: 8px;
            font-size: 14px;
        }
    }
}
</style>

<style lang="scss">
.session-detail-dialog {
    display: flex;
    flex-direction: column;
    max-height: 92vh;
    margin-bottom: 0 !important;

    .el-dialog__header {
        flex-shrink: 0;
    }

    .el-dialog__footer {
        flex-shrink: 0;
    }

    .session-detail-body {
        flex: 1;
        min-height: 0;
        display: flex;
        flex-direction: column;
        overflow: hidden;
    }
}
</style>