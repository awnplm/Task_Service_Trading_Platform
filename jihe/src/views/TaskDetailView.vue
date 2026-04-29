<template>
  <div class="task-detail-container" v-loading="loading">
    <div class="page-header">
      <el-button icon="ArrowLeft" @click="$router.back()">返回</el-button>
      <h2>任务详情</h2>
    </div>
    
    <el-row :gutter="20" v-if="task.id">
      <el-col :span="16">
        <el-card shadow="never" class="detail-card">
          <template #header>
            <div class="card-header">
              <h3>{{ task.title }}</h3>
              <div class="task-tags">
                <el-tag :type="getTaskTypeTag(task.taskType)" size="large">
                  {{ getTaskTypeText(task.taskType) }}
                </el-tag>
                <el-tag :type="getTaskStatusTag(task.status)" size="large" class="ml-10">
                  {{ getTaskStatusText(task.status) }}
                </el-tag>
              </div>
            </div>
          </template>
          
          <div class="task-description">
            <h4>任务描述</h4>
            <div class="description-content">
              {{ task.description }}
            </div>
          </div>
          
          <div class="task-info">
            <el-descriptions border>
              <el-descriptions-item label="任务类别">
                {{ getTaskCategoryText(task.taskCategory) }}
              </el-descriptions-item>
              <el-descriptions-item label="任务报酬">
                <span class="price">￥{{ task.price }}</span>
              </el-descriptions-item>
              <el-descriptions-item label="发布时间">
                {{ formatDate(task.publishTime) }}
              </el-descriptions-item>
              <el-descriptions-item label="截止日期">
                {{ formatDate(task.deadline) }}
              </el-descriptions-item>
              <el-descriptions-item :span="2" label="任务地址" v-if="task.taskType === 1">
                {{ task.address }}
              </el-descriptions-item>
            </el-descriptions>
          </div>
          
          <div class="task-actions" v-if="!isPublisher && task.status === 1">
            <el-button type="primary" @click="handleApplyTask">申请任务</el-button>
          </div>
          
          <div class="task-actions" v-if="isPublisher && task.status === 1">
            <el-button type="danger" @click="handleCancelTask">取消任务</el-button>
            <el-button type="primary" @click="handleViewApplications">查看申请</el-button>
          </div>
          
          <div class="task-actions" v-if="isPublisher && task.status === 2">
            <el-button type="success" @click="handleConfirmComplete">确认完成</el-button>
          </div>
          
          <div class="task-actions" v-if="isAccepter && task.status === 2">
            <el-button type="success" @click="handleSubmitTask">提交任务</el-button>
            <el-button type="danger" @click="handleGiveUpTask">放弃任务</el-button>
          </div>
        </el-card>
        
        <el-card v-if="task.status === 3" shadow="never" class="reviews-card">
          <template #header>
            <div class="card-header">
              <h4>任务评价</h4>
            </div>
          </template>
          
          <div class="empty-reviews" v-if="reviews.length === 0">
            暂无评价
          </div>
          
          <div class="review-item" v-for="(review, index) in reviews" :key="index">
            <div class="review-header">
              <el-avatar :size="40" :src="review.avatar || 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'"></el-avatar>
              <div class="review-info">
                <div class="review-username">{{ review.username }}</div>
                <div class="review-time">{{ formatDate(review.createTime) }}</div>
              </div>
              <div class="review-score">
                <el-rate v-model="review.score" disabled :max="5"></el-rate>
              </div>
            </div>
            <div class="review-content">
              {{ review.content }}
            </div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="8">
        <el-card shadow="never" class="publisher-card">
          <template #header>
            <div class="card-header">
              <h4>{{ task.status === 2 ? '任务双方' : '发布者信息' }}</h4>
            </div>
          </template>
          <div class="publisher-info" v-if="publisher.id">
            <div class="user-title">发布者</div>
            <div class="user-avatar" @click="viewUserProfile(publisher.id)" style="cursor: pointer;">
              <el-avatar :size="60" :src="publisher.avatar || 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'"></el-avatar>
            </div>
            <div class="user-name" @click="viewUserProfile(publisher.id)" style="cursor: pointer;">{{ publisher.nickname || 'orange' }}</div>
            <div class="user-credit">信用分: {{ publisher.creditScore }}</div>
            <div class="user-actions" v-if="currentUser && currentUser.id !== publisher.id">
              <el-button type="primary" size="small" @click="sendMessage(publisher.id, publisher.username)">
                <el-icon><ChatDotRound /></el-icon> 发送消息
              </el-button>
            </div>
          </div>
          
          <div class="accepter-info" v-if="task.status >= 2 && accepter.id">
            <el-divider></el-divider>
            <div class="user-title">接受者</div>
            <div class="user-avatar" @click="viewUserProfile(accepter.id)" style="cursor: pointer;">
              <el-avatar :size="60" :src="accepter.avatar || 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'"></el-avatar>
            </div>
            <div class="user-name" @click="viewUserProfile(accepter.id)" style="cursor: pointer;">{{ accepter.nickname || 'orange' }}</div>
            <div class="user-credit">信用分: {{ accepter.creditScore }}</div>
            <div class="user-actions" v-if="currentUser && currentUser.id !== accepter.id">
              <el-button type="primary" size="small" @click="sendMessage(accepter.id, accepter.username)">
                <el-icon><ChatDotRound /></el-icon> 发送消息
              </el-button>
            </div>
          </div>
          
          <div v-if="!publisher.id" class="empty-user">
            正在加载发布者信息...
          </div>
        </el-card>
      </el-col>
    </el-row>
    
    <div class="empty-task" v-if="!loading && !task.id">
      <el-empty description="任务不存在或已被删除"></el-empty>
    </div>
    
    <!-- 申请任务对话框 -->
    <el-dialog v-model="applyDialogVisible" title="申请任务" width="50%">
      <el-form :model="applyForm" :rules="applyRules" ref="applyFormRef" label-width="80px">
        <el-form-item label="申请留言" prop="message">
          <el-input 
            v-model="applyForm.message" 
            type="textarea" 
            :rows="4" 
            placeholder="请简要说明您的相关技能、经验或为什么适合完成此任务"></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="applyDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitTaskApply" :loading="submitting">提交申请</el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 申请列表对话框 -->
    <el-dialog
      v-model="applicationsDialogVisible"
      title="任务申请列表"
      width="60%">
      <div v-loading="applicationsLoading">
        <el-table :data="taskApplications" style="width: 100%">
          <el-table-column prop="username" label="申请人"></el-table-column>
          <el-table-column prop="creditScore" label="信用分"></el-table-column>
          <el-table-column prop="applyTime" label="申请时间">
            <template #default="scope">
              {{ formatDate(scope.row.applyTime) }}
            </template>
          </el-table-column>
          <el-table-column prop="message" label="申请留言"></el-table-column>
          <el-table-column label="操作">
            <template #default="scope">
              <el-button 
                type="primary"
                size="small"
                @click="handleAcceptApplication(scope.row)">
                选择该申请人
              </el-button>
            </template>
          </el-table-column>
        </el-table>
        
        <div class="empty-data" v-if="taskApplications.length === 0 && !applicationsLoading">
          <el-empty description="暂无申请记录"></el-empty>
        </div>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="applicationsDialogVisible = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { ref, reactive, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  getTaskDetail, 
  applyTask, 
  cancelTask, 
  getTaskApplications, 
  acceptTaskApplication, 
  confirmTaskComplete, 
  submitTask, 
  giveUpTask 
} from '@/api/task'
import { getUserInfo, getUserInfoById } from '@/api/user'
import { sendMessage as apiSendMessage } from '@/api/message'
import { ChatDotRound } from '@element-plus/icons-vue'

export default {
  name: 'TaskDetailView',
  components: {
    ChatDotRound
  },
  setup() {
    const route = useRoute()
    const router = useRouter()
    const task = ref({})
    const publisher = ref({})
    const accepter = ref({})
    const reviews = ref([])
    const loading = ref(false)
    const currentUser = ref(null)
    
    // 申请任务相关
    const applyDialogVisible = ref(false)
    const applyFormRef = ref(null)
    const submitting = ref(false)
    const applyForm = reactive({
      message: ''
    })
    const applyRules = {
      message: [
        { required: true, message: '请输入申请留言', trigger: 'blur' },
        { min: 10, max: 500, message: '留言长度应在10到500个字符之间', trigger: 'blur' }
      ]
    }
    
    // 任务申请列表相关
    const applicationsDialogVisible = ref(false)
    const applicationsLoading = ref(false)
    const taskApplications = ref([])
    
    // 判断当前用户是否为任务发布者
    const isPublisher = computed(() => {
      return currentUser.value && task.value && currentUser.value.id === task.value.publisherId
    })
    
    // 判断当前用户是否为任务接受者
    const isAccepter = computed(() => {
      return currentUser.value && task.value && task.value.accepterId && currentUser.value.id === task.value.accepterId
    })
    
    // 获取当前用户信息
    const fetchCurrentUser = async () => {
      try {
        // 如果localStorage中已经有用户信息，直接使用
        const userStr = localStorage.getItem('user')
        if (userStr) {
          currentUser.value = JSON.parse(userStr)
        } else {
          // 否则调用API获取
          const res = await getUserInfo()
          if (res && res.code === 200) {
            currentUser.value = res.data
            localStorage.setItem('user', JSON.stringify(res.data))
          }
        }
      } catch (error) {
        console.error('获取当前用户信息失败', error)
      }
    }
    
    // 获取任务详情
    const fetchTaskDetail = async () => {
      loading.value = true
      const taskId = route.params.id
      
      try {
        const res = await getTaskDetail(taskId)
        if (res && res.code === 200) {
          task.value = res.data
          
          // 获取发布者信息
          fetchPublisherInfo()
          
          // 如果任务已有接受者，获取接受者信息
          if (task.value.accepterId) {
            fetchAccepterInfo()
          }
          
          // 如果任务已完成，获取评价信息
          if (task.value.status === 3) {
            fetchReviews()
          }
        }
      } catch (error) {
        ElMessage.error('获取任务详情失败')
      } finally {
        loading.value = false
      }
    }
    
    // 获取发布者信息
    const fetchPublisherInfo = async () => {
      try {
        // 调用API获取发布者信息
        const res = await getUserInfoById(task.value.publisherId)
        if (res && res.code === 200) {
          publisher.value = res.data
        } else {
          // 如果API不可用，使用默认数据
          publisher.value = {
            id: task.value.publisherId,
            username: task.value.publisherName || '任务发布者',
            creditScore: 95,
            avatar: ''
          }
        }
      } catch (error) {
        console.error('获取发布者信息失败', error)
        // 出错时使用默认数据
        publisher.value = {
          id: task.value.publisherId,
          username: task.value.publisherName || '任务发布者',
          creditScore: 95,
          avatar: ''
        }
      }
    }
    
    // 获取接受者信息
    const fetchAccepterInfo = async () => {
      try {
        // 调用API获取接受者信息
        const res = await getUserInfoById(task.value.accepterId)
        if (res && res.code === 200) {
          accepter.value = res.data
        } else {
          // 如果API不可用，使用默认数据
          accepter.value = {
            id: task.value.accepterId,
            username: task.value.accepterName || '任务接受者',
            creditScore: 90,
            avatar: ''
          }
        }
      } catch (error) {
        console.error('获取接受者信息失败', error)
        // 出错时使用默认数据
        accepter.value = {
          id: task.value.accepterId,
          username: task.value.accepterName || '任务接受者',
          creditScore: 90,
          avatar: ''
        }
      }
    }
    
    // 获取评价信息
    const fetchReviews = () => {
      // 实际项目中应该调用评价API获取评价信息
      // 暂时模拟数据
      reviews.value = [
        {
          id: 1,
          username: '发布者',
          avatar: '',
          score: 5,
          content: '任务完成得很好，非常满意！',
          createTime: new Date()
        },
        {
          id: 2,
          username: '接受者',
          avatar: '',
          score: 5,
          content: '合作愉快，任务描述清晰，报酬及时。',
          createTime: new Date()
        }
      ]
    }
    
    // 申请任务
    const handleApplyTask = () => {
      if (!currentUser.value) {
        ElMessage.warning('请先登录')
        router.push({
          path: '/login',
          query: { redirect: route.fullPath }
        })
        return
      }
      
      applyForm.message = ''
      applyDialogVisible.value = true
    }
    
    // 提交任务申请
    const submitTaskApply = () => {
      if (!applyFormRef.value) return
      
      applyFormRef.value.validate(async (valid) => {
        if (valid) {
          submitting.value = true
          try {
            const res = await applyTask(task.value.id, applyForm.message)
            if (res && res.code === 200) {
              ElMessage.success('申请已提交，请等待发布者审核')
              applyDialogVisible.value = false
              
              // 向任务发布者发送系统消息
              if (publisher.value && publisher.value.id) {
                const messageContent = `用户 ${currentUser.value.nickname || currentUser.value.username || 'orange'} 申请了您发布的任务 "${task.value.title}"，请查看申请列表！`
                
                try {
                  await apiSendMessage({
                    receiverId: publisher.value.id,
                    content: messageContent,
                    type: 1 // 修改为1，表示用户消息类型
                  })
                  console.log('已向任务发布者发送申请通知')
                } catch (err) {
                  console.error('发送申请通知失败', err)
                  // 不要向用户显示错误，仅在控制台记录
                }
              }
            }
          } catch (error) {
            ElMessage.error(error.message || '申请提交失败')
          } finally {
            submitting.value = false
          }
        }
      })
    }
    
    // 取消任务
    const handleCancelTask = () => {
      ElMessageBox.confirm('确认要取消此任务吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        try {
          const res = await cancelTask(task.value.id)
          if (res && res.code === 200) {
            ElMessage.success('任务已取消')
            fetchTaskDetail() // 刷新任务详情
          }
        } catch (error) {
          ElMessage.error(error.message || '取消任务失败')
        }
      }).catch(() => {})
    }
    
    // 查看申请列表
    const handleViewApplications = async () => {
      applicationsDialogVisible.value = true
      applicationsLoading.value = true
      
      try {
        const res = await getTaskApplications(task.value.id)
        if (res && res.code === 200) {
          taskApplications.value = res.data || []
        }
      } catch (error) {
        ElMessage.error('获取申请列表失败')
      } finally {
        applicationsLoading.value = false
      }
    }
    
    // 接受申请
    const handleAcceptApplication = (application) => {
      ElMessageBox.confirm(`确认选择该申请人接受任务吗?`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        try {
          const res = await acceptTaskApplication(task.value.id, application.userId)
          if (res && res.code === 200) {
            ElMessage.success('已选择申请人')
            applicationsDialogVisible.value = false
            
            // 向申请者发送系统消息
            try {
              const messageContent = `恭喜！您申请的任务 "${task.value.title}" 已被接受，请及时完成任务！`
              
              await apiSendMessage({
                receiverId: application.userId,
                content: messageContent,
                type: 1 // 修改为1，表示用户消息类型
              })
              console.log('已向申请者发送接受通知')
            } catch (err) {
              console.error('发送接受通知失败', err)
              // 不要向用户显示错误，仅在控制台记录
            }
            
            fetchTaskDetail() // 刷新任务详情
          }
        } catch (error) {
          ElMessage.error(error.message || '选择申请人失败')
        }
      }).catch(() => {})
    }
    
    // 确认任务完成
    const handleConfirmComplete = () => {
      ElMessageBox.confirm('确认该任务已经完成吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        try {
          const res = await confirmTaskComplete(task.value.id)
          if (res && res.code === 200) {
            ElMessage.success('任务已确认完成')
            fetchTaskDetail() // 刷新任务详情
          }
        } catch (error) {
          ElMessage.error(error.message || '确认任务完成失败')
        }
      }).catch(() => {})
    }
    
    // 提交任务
    const handleSubmitTask = () => {
      ElMessageBox.confirm('确认要提交该任务吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        try {
          const res = await submitTask(task.value.id)
          if (res && res.code === 200) {
            ElMessage.success('任务已提交，等待发布者确认')
            fetchTaskDetail() // 刷新任务详情
          }
        } catch (error) {
          ElMessage.error(error.message || '提交任务失败')
        }
      }).catch(() => {})
    }
    
    // 放弃任务
    const handleGiveUpTask = () => {
      ElMessageBox.confirm('确认要放弃该任务吗? 这将影响您的信用分!', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        try {
          const res = await giveUpTask(task.value.id)
          if (res && res.code === 200) {
            ElMessage.success('已放弃任务')
            fetchTaskDetail() // 刷新任务详情
          }
        } catch (error) {
          ElMessage.error(error.message || '放弃任务失败')
        }
      }).catch(() => {})
    }
    
    // 任务类型标签
    const getTaskTypeText = (type) => {
      switch(Number(type)) {
        case 0: return '线上任务'
        case 1: return '线下任务'
        default: return '未知'
      }
    }
    
    const getTaskTypeTag = (type) => {
      switch(Number(type)) {
        case 0: return 'primary'
        case 1: return 'success'
        default: return 'info'
      }
    }
    
    // 任务类别标签
    const getTaskCategoryText = (category) => {
      switch(Number(category)) {
        case 1: return 'PPT美化'
        case 2: return '代码优化'
        case 3: return '家电维修'
        case 4: return '其他'
        default: return '未知'
      }
    }
    
    // 任务状态标签
    const getTaskStatusText = (status) => {
      switch(Number(status)) {
        case 0: return '待接受'
        case 1: return '已发布'
        case 2: return '进行中'
        case 3: return '已完成'
        case 4: return '已取消'
        default: return '未知'
      }
    }
    
    const getTaskStatusTag = (status) => {
      switch(Number(status)) {
        case 0: return 'info'
        case 1: return 'primary'
        case 2: return 'warning'
        case 3: return 'success'
        case 4: return 'danger'
        default: return 'info'
      }
    }
    
    // 格式化日期
    const formatDate = (date) => {
      if (!date) return '未设置'
      return new Date(date).toLocaleDateString()
    }
    
    // 查看用户个人主页
    const viewUserProfile = (userId) => {
      if (userId) {
        router.push(`/user/${userId}`)
      }
    }
    
    // 发送消息
    const sendMessage = (userId, username) => {
      // 先创建一个新的联系人对象
      const contact = {
        id: userId,
        username: username
      }
      
      // 将联系人信息保存到localStorage，方便消息页面获取
      localStorage.setItem('messageTarget', JSON.stringify(contact))
      
      // 跳转到消息中心
      router.push('/message')
    }
    
    onMounted(() => {
      fetchCurrentUser()
      fetchTaskDetail()
    })
    
    return {
      task,
      publisher,
      accepter,
      reviews,
      loading,
      isPublisher,
      isAccepter,
      applyDialogVisible,
      applyForm,
      applyRules,
      applyFormRef,
      submitting,
      applicationsDialogVisible,
      applicationsLoading,
      taskApplications,
      currentUser,
      handleApplyTask,
      submitTaskApply,
      handleCancelTask,
      handleViewApplications,
      handleAcceptApplication,
      handleConfirmComplete,
      handleSubmitTask,
      handleGiveUpTask,
      getTaskTypeText,
      getTaskTypeTag,
      getTaskCategoryText,
      getTaskStatusText,
      getTaskStatusTag,
      formatDate,
      viewUserProfile,
      sendMessage
    }
  }
}
</script>

<style scoped>
.task-detail-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.page-header {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
}

.page-header h2 {
  margin-left: 20px;
  margin-bottom: 0;
}

.detail-card, .publisher-card, .reviews-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header h3 {
  margin: 0;
  font-size: 20px;
}

.task-tags {
  display: flex;
}

.ml-10 {
  margin-left: 10px;
}

.task-description {
  margin-bottom: 30px;
}

.description-content {
  padding: 15px;
  background-color: #f5f7fa;
  border-radius: 4px;
  white-space: pre-wrap;
  line-height: 1.6;
}

.price {
  color: #F56C6C;
  font-weight: bold;
  font-size: 18px;
}

.task-actions {
  margin-top: 20px;
  display: flex;
  justify-content: center;
  gap: 20px;
}

.user-title {
  font-size: 16px;
  color: #909399;
  margin-bottom: 10px;
  text-align: center;
}

.publisher-info, .accepter-info {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 10px 0;
}

.user-avatar {
  margin-bottom: 15px;
}

.user-name {
  font-size: 16px;
  font-weight: bold;
  margin-bottom: 5px;
}

.user-credit {
  color: #F56C6C;
  font-weight: bold;
}

.empty-task, .empty-user {
  padding: 30px 0;
  text-align: center;
  color: #909399;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
}

.review-item {
  padding: 15px 0;
  border-bottom: 1px solid #EBEEF5;
}

.review-item:last-child {
  border-bottom: none;
}

.review-header {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
}

.review-info {
  margin-left: 15px;
  flex: 1;
}

.review-username {
  font-weight: bold;
}

.review-time {
  font-size: 12px;
  color: #909399;
}

.review-content {
  padding-left: 55px;
  color: #606266;
  line-height: 1.6;
}

.empty-reviews, .empty-data {
  padding: 20px 0;
  text-align: center;
  color: #909399;
}
</style> 