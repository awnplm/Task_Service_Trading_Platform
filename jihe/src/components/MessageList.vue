<template>
  <div class="message-list">
    <el-empty v-if="messages.length === 0" description="暂无消息" />
    
    <el-card v-for="message in messages" :key="message.id" class="message-item">
      <div class="message-header">
        <div class="sender-info">
          <span class="sender">{{ message.senderName || '系统' }}</span>
          <el-tag
            :type="getMessageTypeTag(message.messageType)"
            size="small"
            class="message-type"
          >
            {{ getMessageTypeText(message.messageType) }}
          </el-tag>
        </div>
        <span class="time">{{ formatTime(message.createTime) }}</span>
      </div>
      
      <div class="message-content">{{ message.content }}</div>
      
      <div class="message-footer">
        <div class="status">
          <el-tag
            v-if="message.status === 0"
            type="warning"
            size="small"
            effect="plain"
          >
            未读
          </el-tag>
          <el-tag
            v-else
            type="info"
            size="small"
            effect="plain"
          >
            已读
          </el-tag>
        </div>
        
        <div class="actions">
          <el-button
            v-if="message.status === 0"
            type="primary"
            link
            @click="$emit('read', message.id)"
          >
            标记已读
          </el-button>
          <el-button
            v-if="message.relatedId"
            type="primary"
            link
            @click="handleViewRelated(message)"
          >
            查看详情
          </el-button>
          <el-button
            v-if="message.messageType === 0"
            type="primary"
            link
            @click="handleReply(message)"
          >
            回复
          </el-button>
        </div>
      </div>
    </el-card>

    <!-- 回复消息对话框 -->
    <el-dialog
      title="回复消息"
      v-model="replyDialogVisible"
      width="500px"
    >
      <el-form :model="replyForm" :rules="rules" ref="replyFormRef" label-width="0">
        <el-form-item prop="content">
          <el-input
            type="textarea"
            v-model="replyForm.content"
            :rows="4"
            placeholder="请输入回复内容"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="replyDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSendReply" :loading="replying">
          发送
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { ref, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { sendMessage } from '@/api/message'

export default {
  name: 'MessageList',
  props: {
    messages: {
      type: Array,
      default: () => []
    }
  },
  emits: ['read'],
  setup(props) {
    console.log('MessageList组件初始化, 收到消息数量:', props.messages.length)
    
    const router = useRouter()
    const replyDialogVisible = ref(false)
    const replying = ref(false)
    const replyFormRef = ref(null)
    const currentMessage = ref(null)

    const replyForm = ref({
      content: ''
    })

    const rules = {
      content: [
        { required: true, message: '请输入回复内容', trigger: 'blur' },
        { min: 1, max: 500, message: '内容长度在1-500个字符之间', trigger: 'blur' }
      ]
    }
    
    // 监听消息变化
    watch(() => props.messages, (newMessages) => {
      console.log('MessageList组件接收到新消息, 数量:', newMessages.length)
    }, { deep: true })

    const getMessageTypeText = (type) => {
      const types = {
        0: '普通消息',
        1: '系统通知',
        2: '任务消息',
        3: '服务消息'
      }
      return types[type] || '其他'
    }

    const getMessageTypeTag = (type) => {
      const tags = {
        0: '',
        1: 'warning',
        2: 'success',
        3: 'info'
      }
      return tags[type] || 'info'
    }

    const formatTime = (time) => {
      if (!time) return ''
      const date = new Date(time)
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
    }

    const handleViewRelated = (message) => {
      if (!message.relatedId) return
      
      switch (message.messageType) {
        case 2: // 任务消息
          router.push(`/task/${message.relatedId}`)
          break
        case 3: // 服务消息
          router.push(`/service/${message.relatedId}`)
          break
      }
    }

    const handleReply = (message) => {
      currentMessage.value = message
      replyDialogVisible.value = true
      replyForm.value.content = ''
    }

    const handleSendReply = async () => {
      if (!replyFormRef.value || !currentMessage.value) return
      
      await replyFormRef.value.validate(async (valid) => {
        if (valid) {
          replying.value = true
          try {
            const res = await sendMessage({
              receiverId: currentMessage.value.senderId,
              content: replyForm.value.content,
              messageType: 0
            })
            if (res.code === 200) {
              ElMessage.success('回复发送成功')
              replyDialogVisible.value = false
            }
          } catch (error) {
            console.error('回复发送失败:', error)
            ElMessage.error(error.message || '回复发送失败')
          } finally {
            replying.value = false
          }
        }
      })
    }
    
    onMounted(() => {
      console.log('MessageList组件挂载完成, 消息数量:', props.messages.length)
    })

    return {
      replyDialogVisible,
      replying,
      replyFormRef,
      replyForm,
      rules,
      getMessageTypeText,
      getMessageTypeTag,
      formatTime,
      handleViewRelated,
      handleReply,
      handleSendReply
    }
  }
}
</script>

<style scoped>
.message-list {
  width: 100%;
}

.message-item {
  margin-bottom: 16px;
  transition: all 0.3s;
}

.message-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.message-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.sender-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.sender {
  font-weight: 500;
  color: #303133;
}

.message-type {
  font-size: 12px;
}

.time {
  color: #909399;
  font-size: 13px;
}

.message-content {
  color: #606266;
  line-height: 1.6;
  margin: 12px 0;
  white-space: pre-wrap;
  word-break: break-all;
}

.message-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #ebeef5;
}

.actions {
  display: flex;
  gap: 12px;
}

:deep(.el-card__body) {
  padding: 16px;
}

:deep(.el-empty) {
  padding: 40px 0;
}
</style> 