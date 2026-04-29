<template>
  <div class="admin-container">
    <h2>管理员控制台</h2>
    <el-tabs v-model="activeTab">
      <el-tab-pane label="服务审核" name="service-review">
        <div v-if="pendingServices.length === 0" class="empty-tip">
          暂无待审核的服务
        </div>
        <el-card v-for="service in pendingServices" :key="service.id" class="service-card">
          <div class="service-header">
            <h3>{{ service.title }}</h3>
            <el-tag type="warning">待审核</el-tag>
          </div>
          <div class="service-content">
            <p>{{ service.description }}</p>
            <div class="service-info">
              <span>价格: ¥{{ service.price || 0 }}</span>
              <span>类型: {{ getServiceType(service.serviceType || 0) }}</span>
              <span>发布者: {{ service.providerName || '未知用户' }}</span>
            </div>
          </div>
          <div class="service-actions">
            <el-button type="success" @click="handleReview(service.id || 0, 1)">通过</el-button>
            <el-button type="danger" @click="handleReview(service.id || 0, 3)">拒绝</el-button>
            <el-button type="primary" @click="viewService(service.id || 0)">查看详情</el-button>
    </div>
        </el-card>
      </el-tab-pane>

      <el-tab-pane label="任务审核" name="task-review">
        <div v-if="pendingTasks.length === 0" class="empty-tip">
          暂无待审核的任务
        </div>
        <el-card v-for="task in pendingTasks" :key="task.id" class="task-card">
          <div class="task-header">
            <h3>{{ task.title }}</h3>
            <el-tag type="warning">待审核</el-tag>
          </div>
          <div class="task-content">
            <p>{{ task.description }}</p>
            <div class="task-info">
              <span>报酬: ¥{{ task.reward || 0 }}</span>
              <span>类型: {{ getTaskType(task.taskType || 0) }}</span>
              <span>发布者: {{ task.publisherName || '未知用户' }}</span>
              <span>截止时间: {{ formatDate(task.deadline) }}</span>
            </div>
          </div>
          <div class="task-actions">
            <el-button type="success" @click="handleReviewTask(task.id ? task.id : 0, 1)">通过</el-button>
            <el-button type="danger" @click="handleReviewTask(task.id ? task.id : 0, 6)">拒绝</el-button>
            <el-button type="primary" @click="viewTask(task.id ? task.id : 0)">查看详情</el-button>
      </div>
    </el-card>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getPendingReviewServices, adminReviewService } from '@/api/service'
import { getPendingReviewTasks, reviewTask } from '@/api/task'

export default {
  name: 'AdminView',
  setup() {
    const router = useRouter()
    const activeTab = ref('service-review')
    const pendingServices = ref([])
    const pendingTasks = ref([])

    const loadPendingServices = async () => {
      try {
        const res = await getPendingReviewServices()
        if (res.code === 200) {
          pendingServices.value = res.data || []
        }
      } catch (error) {
        console.error('获取待审核服务列表失败:', error)
        ElMessage.error('获取待审核服务列表失败')
      }
    }

    const loadPendingTasks = async () => {
      try {
        const res = await getPendingReviewTasks()
        if (res.code === 200) {
          pendingTasks.value = res.data || []
        }
      } catch (error) {
        console.error('获取待审核任务列表失败:', error)
        ElMessage.error('获取待审核任务列表失败')
      }
    }

    const getServiceType = (type) => {
      const types = {
        1: '家政服务',
        2: '教育培训',
        3: '健康医疗',
        4: '维修安装',
        5: '其他服务'
      }
      return types[type] || '未知类型'
    }

    const getTaskType = (type) => {
      const types = {
        1: '学习辅导',
        2: '技术支持',
        3: '生活服务',
        4: '其他任务'
      }
      return types[type] || '未知类型'
    }

    const formatDate = (timestamp) => {
      if (!timestamp) return '未设置'
      const date = new Date(timestamp)
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
    }

    const viewService = (serviceId) => {
      if (serviceId) {
        router.push(`/service/${serviceId}`)
      }
    }

    const viewTask = (taskId) => {
      if (taskId) {
        router.push(`/task/${taskId}`)
      }
    }

    const handleReview = async (serviceId, status) => {
      if (!serviceId) return
      
      const action = status === 1 ? '通过' : '拒绝'
      try {
        await ElMessageBox.confirm(`确定要${action}这个服务吗？`, '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: status === 1 ? 'success' : 'warning'
        })
        
        const res = await adminReviewService(serviceId, status)
        if (res.code === 200) {
          ElMessage.success(`服务${action}成功`)
          await loadPendingServices()
        } else {
          ElMessage.error(res.message || `服务${action}失败`)
        }
      } catch (error) {
        if (error !== 'cancel') {
          console.error('审核服务失败:', error)
          ElMessage.error('操作失败')
        }
      }
    }

    const handleReviewTask = async (taskId, status) => {
      if (!taskId) return
      
      const action = status === 1 ? '通过' : '拒绝'
      try {
        await ElMessageBox.confirm(`确定要${action}这个任务吗？`, '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: status === 1 ? 'success' : 'warning'
        })
        
        const res = await reviewTask(taskId, status)
        if (res.code === 200) {
          ElMessage.success(`任务${action}成功`)
          await loadPendingTasks()
      } else {
          ElMessage.error(res.message || `任务${action}失败`)
        }
      } catch (error) {
        if (error !== 'cancel') {
          console.error('审核任务失败:', error)
          ElMessage.error('操作失败')
      }
      }
    }

    onMounted(() => {
      loadPendingServices()
      loadPendingTasks()
    })
    
    return {
      activeTab,
      pendingServices,
      pendingTasks,
      getServiceType,
      getTaskType,
      formatDate,
      viewService,
      viewTask,
      handleReview,
      handleReviewTask
    }
  }
}
</script>

<style scoped>
.admin-container {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.empty-tip {
  text-align: center;
  color: #909399;
  padding: 30px 0;
}

.service-card,
.task-card {
  margin-bottom: 20px;
}

.service-header,
.task-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.service-header h3,
.task-header h3 {
  margin: 0;
  color: #303133;
}

.service-content,
.task-content {
  margin-bottom: 15px;
}

.service-info,
.task-info {
  display: flex;
  gap: 20px;
  color: #606266;
  margin-top: 10px;
}

.service-actions,
.task-actions {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}
</style> 