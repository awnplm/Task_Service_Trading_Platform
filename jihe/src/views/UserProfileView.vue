<template>
  <div class="user-profile-container">
    <div class="page-header">
      <el-button icon="ArrowLeft" @click="$router.back()">返回</el-button>
      <h2>用户资料</h2>
    </div>
    
    <el-row :gutter="20" v-loading="loading">
      <el-col :span="8">
        <el-card class="user-card">
          <div class="user-avatar">
            <el-avatar :size="100" :src="userInfo.avatar || 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'"></el-avatar>
          </div>
          <div class="user-info">
            <h2>{{ userInfo.username }}</h2>
            <p class="nickname">
              <span v-if="!isEditingNickname">昵称: {{ userInfo.nickname || 'orange' }}</span>
              <el-input v-else v-model="newNickname" size="small" placeholder="请输入昵称">
                <template #append>
                  <el-button @click="saveNickname">保存</el-button>
                </template>
              </el-input>
              <el-button v-if="!isEditingNickname && isCurrentUser" type="text" @click="startEditNickname">
                <el-icon><Edit /></el-icon>
              </el-button>
            </p>
            <p>
              <el-tag v-if="userInfo.userType === 1" type="danger">管理员</el-tag>
              <el-tag v-else type="primary">普通用户</el-tag>
            </p>
            <p>信用分：<span class="credit-score">{{ userInfo.creditScore }}</span></p>
            <div class="user-actions">
              <el-button type="primary" @click="sendMessage" v-if="!isCurrentUser">
                <el-icon><ChatDotRound /></el-icon> 发送消息
              </el-button>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="16">
        <el-card class="user-stats-card">
          <template #header>
            <div class="card-header">
              <span>用户统计</span>
            </div>
          </template>
          <div class="user-stats">
            <div class="stat-item">
              <div class="stat-value">{{ userTasks.length }}</div>
              <div class="stat-label">已发布任务</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">{{ userServices.length }}</div>
              <div class="stat-label">已提供服务</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">{{ completedTasks }}</div>
              <div class="stat-label">完成任务</div>
            </div>
          </div>
        </el-card>
        
        <el-card class="recent-activities-card" style="margin-top: 20px;">
          <template #header>
            <div class="card-header">
              <span>最近活动</span>
            </div>
          </template>
          <div v-if="userTasks.length === 0 && userServices.length === 0" class="empty-data">
            <el-empty description="暂无活动记录"></el-empty>
          </div>
          <div v-else>
            <el-tabs>
              <el-tab-pane label="任务" name="tasks">
                <div v-if="userTasks.length === 0" class="empty-data">
                  <el-empty description="暂无任务记录"></el-empty>
                </div>
                <div v-else class="task-list">
                  <div v-for="task in userTasks.slice(0, 3)" :key="'task-' + task.id" class="activity-item">
                    <div class="activity-title" @click="viewTask(task.id)">{{ task.title }}</div>
                    <div class="activity-description">{{ task.description }}</div>
                    <div class="activity-footer">
                      <el-tag size="small" :type="getTaskStatusType(task.status)">{{ getTaskStatusText(task.status) }}</el-tag>
                      <span class="activity-time">{{ formatDate(task.publishTime) }}</span>
                    </div>
                  </div>
                </div>
              </el-tab-pane>
              <el-tab-pane label="服务" name="services">
                <div v-if="userServices.length === 0" class="empty-data">
                  <el-empty description="暂无服务记录"></el-empty>
                </div>
                <div v-else class="service-list">
                  <div v-for="service in userServices.slice(0, 3)" :key="'service-' + service.id" class="activity-item">
                    <div class="activity-title" @click="viewService(service.id)">{{ service.title }}</div>
                    <div class="activity-description">{{ service.description }}</div>
                    <div class="activity-footer">
                      <el-tag size="small" :type="getServiceStatusType(service.status)">{{ getServiceStatusText(service.status) }}</el-tag>
                      <span class="activity-time">{{ formatDate(service.createTime) }}</span>
                    </div>
                  </div>
                </div>
              </el-tab-pane>
            </el-tabs>
          </div>
        </el-card>
        
        <!-- 用户评价卡片 -->
        <el-card class="user-reviews-card" style="margin-top: 20px;">
          <template #header>
            <div class="card-header">
              <span>用户评价</span>
              <div class="average-score" v-if="averageScore != null">
                <el-rate v-model="averageScore" disabled show-score text-color="#ff9900" />
              </div>
            </div>
          </template>
          <review-list 
            :reviews="userReviews" 
            :loading="reviewsLoading" 
            title=""
            :show-pagination="userReviews.length > 5"
            :total="userReviews.length"
            :page-size="5"
            @page-change="handleReviewPageChange"
          />
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getUserInfoById, getUserInfo, updateNickname, getUserTasks, getUserServices } from '@/api/user'
import { getUserReceivedReviews, getUserAverageScore } from '@/api/review'
import { ChatDotRound, Edit } from '@element-plus/icons-vue'
import ReviewList from '@/components/ReviewList.vue'

export default {
  name: 'UserProfileView',
  components: {
    ChatDotRound,
    Edit,
    ReviewList
  },
  setup() {
    const route = useRoute()
    const router = useRouter()
    const loading = ref(false)
    const userInfo = ref({})
    const userTasks = ref([])
    const userServices = ref([])
    const isEditingNickname = ref(false)
    const newNickname = ref('')
    const currentUserId = ref(null)
    const userReviews = ref([])
    const reviewsLoading = ref(false)
    const averageScore = ref(null)
    
    // 判断是否为当前登录用户
    const isCurrentUser = computed(() => {
      return currentUserId.value && userInfo.value.id === currentUserId.value
    })
    
    // 计算完成的任务数量
    const completedTasks = computed(() => {
      return userTasks.value.filter(task => task.status === 3).length
    })
    
    // 获取当前登录用户信息
    const fetchCurrentUserInfo = async () => {
      try {
        const token = localStorage.getItem('token')
        if (token) {
          const res = await getUserInfo()
          if (res.code === 200) {
            currentUserId.value = res.data.id
          }
        }
      } catch (error) {
        console.error('获取当前用户信息失败', error)
      }
    }
    
    // 获取用户信息
    const fetchUserInfo = async () => {
      loading.value = true
      try {
        const userId = route.params.id
        if (!userId) {
          ElMessage.error('用户ID不存在')
          router.push('/')
          return
        }
        
        const res = await getUserInfoById(userId)
        if (res.code === 200) {
          userInfo.value = res.data
          
          // 获取用户任务和服务
          fetchUserTasks(userId)
          fetchUserServices(userId)
          // 获取用户评价
          fetchUserReviews(userId)
          // 获取用户平均评分
          fetchUserAverageScore(userId)
        } else {
          ElMessage.error(res.message || '获取用户信息失败')
        }
      } catch (error) {
        console.error('获取用户信息失败', error)
        ElMessage.error('获取用户信息失败')
      } finally {
        loading.value = false
      }
    }
    
    // 获取用户发布的任务
    const fetchUserTasks = async (userId) => {
      try {
        const res = await getUserTasks(userId)
        if (res.code === 200) {
          userTasks.value = res.data || []
        } else {
          console.error('获取用户任务失败', res.message)
          userTasks.value = []
        }
      } catch (error) {
        console.error('获取用户任务失败', error)
        userTasks.value = []
      }
    }
    
    // 获取用户提供的服务
    const fetchUserServices = async (userId) => {
      try {
        const res = await getUserServices(userId)
        if (res.code === 200) {
          userServices.value = res.data || []
        } else {
          console.error('获取用户服务失败', res.message)
          userServices.value = []
        }
      } catch (error) {
        console.error('获取用户服务失败', error)
        userServices.value = []
      }
    }
    
    // 获取用户收到的评价
    const fetchUserReviews = async (userId) => {
      reviewsLoading.value = true
      try {
        const res = await getUserReceivedReviews(userId)
        if (res.code === 200) {
          userReviews.value = res.data || []
        } else {
          console.error('获取用户评价失败', res.message)
          userReviews.value = []
        }
      } catch (error) {
        console.error('获取用户评价失败', error)
        userReviews.value = []
      } finally {
        reviewsLoading.value = false
      }
    }
    
    // 获取用户平均评分
    const fetchUserAverageScore = async (userId) => {
      try {
        const res = await getUserAverageScore(userId)
        if (res.code === 200) {
          averageScore.value = res.data || 0
        } else {
          console.error('获取用户平均评分失败', res.message)
          averageScore.value = 0
        }
      } catch (error) {
        console.error('获取用户平均评分失败', error)
        averageScore.value = 0
      }
    }
    
    // 处理评价分页变化
    const handleReviewPageChange = (page) => {
      // 这里可以实现分页逻辑，如果评价数量较多的话
      console.log('切换到评价页:', page)
    }
    
    // 开始编辑昵称
    const startEditNickname = () => {
      isEditingNickname.value = true
      newNickname.value = userInfo.value.nickname || 'orange'
    }
    
    // 保存昵称
    const saveNickname = async () => {
      if (!newNickname.value.trim()) {
        ElMessage.warning('昵称不能为空')
        return
      }
      
      try {
        const res = await updateNickname(newNickname.value)
        if (res.code === 200) {
          ElMessage.success('昵称更新成功')
          userInfo.value.nickname = newNickname.value
          isEditingNickname.value = false
        } else {
          ElMessage.error(res.message || '昵称更新失败')
        }
      } catch (error) {
        console.error('更新昵称失败', error)
        ElMessage.error('更新昵称失败')
      }
    }
    
    // 格式化日期
    const formatDate = (dateStr) => {
      if (!dateStr) return '未知'
      const date = new Date(dateStr)
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
    }
    
    // 获取任务状态文本
    const getTaskStatusText = (status) => {
      const statusMap = {
        0: '待审核',
        1: '进行中',
        2: '已接受',
        3: '已完成',
        4: '已取消'
      }
      return statusMap[status] || '未知'
    }
    
    // 获取任务状态类型
    const getTaskStatusType = (status) => {
      const typeMap = {
        0: 'info',
        1: 'primary',
        2: 'success',
        3: 'success',
        4: 'danger'
      }
      return typeMap[status] || 'info'
    }
    
    // 获取服务状态文本
    const getServiceStatusText = (status) => {
      const statusMap = {
        0: '待审核',
        1: '已上架',
        2: '已下架',
        3: '审核未通过'
      }
      return statusMap[status] || '未知'
    }
    
    // 获取服务状态类型
    const getServiceStatusType = (status) => {
      const typeMap = {
        0: 'info',
        1: 'success',
        2: 'warning',
        3: 'danger'
      }
      return typeMap[status] || 'info'
    }
    
    // 查看任务详情
    const viewTask = (taskId) => {
      router.push(`/task/${taskId}`)
    }
    
    // 查看服务详情
    const viewService = (serviceId) => {
      router.push(`/service/${serviceId}`)
    }
    
    // 发送消息
    const sendMessage = () => {
      // 先创建一个新的联系人对象
      const contact = {
        id: userInfo.value.id,
        username: userInfo.value.username
      }
      
      // 将联系人信息保存到localStorage，方便消息页面获取
      localStorage.setItem('messageTarget', JSON.stringify(contact))
      
      // 跳转到消息中心
      router.push('/message')
    }
    
    onMounted(() => {
      fetchCurrentUserInfo()
      fetchUserInfo()
    })
    
    return {
      userInfo,
      userTasks,
      userServices,
      loading,
      completedTasks,
      isEditingNickname,
      newNickname,
      isCurrentUser,
      userReviews,
      reviewsLoading,
      averageScore,
      formatDate,
      getTaskStatusText,
      getTaskStatusType,
      getServiceStatusText,
      getServiceStatusType,
      viewTask,
      viewService,
      sendMessage,
      startEditNickname,
      saveNickname,
      handleReviewPageChange
    }
  }
}
</script>

<style scoped>
.user-profile-container {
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
  margin-left: 15px;
  margin-bottom: 0;
}

.user-card {
  text-align: center;
  padding: 20px;
}

.user-avatar {
  margin-bottom: 20px;
}

.user-info h2 {
  margin-bottom: 10px;
}

.user-info p {
  margin-bottom: 10px;
}

.nickname {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
}

.credit-score {
  color: #F56C6C;
  font-weight: bold;
  font-size: 18px;
}

.user-actions {
  margin-top: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.user-stats {
  display: flex;
  justify-content: space-around;
  padding: 20px 0;
}

.stat-item {
  text-align: center;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #409EFF;
  margin-bottom: 5px;
}

.stat-label {
  color: #606266;
}

.activity-item {
  padding: 15px;
  border-bottom: 1px solid #EBEEF5;
}

.activity-item:last-child {
  border-bottom: none;
}

.activity-title {
  font-weight: bold;
  margin-bottom: 5px;
  cursor: pointer;
  color: #409EFF;
}

.activity-title:hover {
  text-decoration: underline;
}

.activity-description {
  color: #606266;
  margin-bottom: 10px;
  font-size: 14px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.activity-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
}

.activity-time {
  color: #909399;
}

.empty-data {
  padding: 30px 0;
}

.user-reviews-card {
  margin-top: 20px;
}

.average-score {
  display: flex;
  align-items: center;
}
</style> 