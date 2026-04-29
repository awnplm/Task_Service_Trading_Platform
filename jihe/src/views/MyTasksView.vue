<template>
  <div class="my-tasks-container">
    <div class="page-header">
      <h2>我的任务</h2>
    </div>

    <el-tabs v-model="activeTab" type="card" @tab-change="handleTabChange">
      <el-tab-pane label="我发布的任务" name="published">
        <div class="tasks-list" v-loading="loading">
          <el-table :data="publishedTasks" style="width: 100%">
            <el-table-column prop="title" label="任务标题">
              <template #default="scope">
                <router-link :to="`/task/${scope.row.id}`" class="task-link">
                  {{ scope.row.title }}
                </router-link>
              </template>
            </el-table-column>
            <el-table-column label="任务类型">
              <template #default="scope">
                <el-tag :type="getTaskTypeTag(scope.row.taskType)">
                  {{ getTaskTypeText(scope.row.taskType) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="price" label="报酬">
              <template #default="scope">
                <span class="price">￥{{ scope.row.price }}</span>
              </template>
            </el-table-column>
            <el-table-column label="状态">
              <template #default="scope">
                <el-tag :type="getTaskStatusTag(scope.row.status)">
                  {{ getTaskStatusText(scope.row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="publishTime" label="发布时间">
              <template #default="scope">
                {{ formatDate(scope.row.publishTime) }}
              </template>
            </el-table-column>
            <el-table-column label="操作">
              <template #default="scope">
                <div class="operation-buttons">
                  <el-button 
                    v-if="scope.row.status === 0"
                    size="small" 
                    type="danger" 
                    @click="handleCancel(scope.row)">
                    取消发布
                  </el-button>
                  <el-button 
                    v-if="scope.row.status === 1"
                    size="small" 
                    type="primary" 
                    @click="handleViewApplications(scope.row)">
                    查看申请
                  </el-button>
                  <el-button 
                    v-if="scope.row.status === 2"
                    size="small" 
                    type="success" 
                    @click="handleConfirmComplete(scope.row)">
                    确认完成
                  </el-button>
                </div>
              </template>
            </el-table-column>
          </el-table>
          
          <div class="empty-data" v-if="publishedTasks.length === 0 && !loading">
            <el-empty description="暂无发布任务数据"></el-empty>
          </div>
        </div>
      </el-tab-pane>
      
      <el-tab-pane label="我接受的任务" name="accepted">
        <div class="tasks-list" v-loading="loading">
          <el-table :data="acceptedTasks" style="width: 100%">
            <el-table-column prop="title" label="任务标题">
              <template #default="scope">
                <router-link :to="`/task/${scope.row.id}`" class="task-link">
                  {{ scope.row.title }}
                </router-link>
              </template>
            </el-table-column>
            <el-table-column label="任务类型">
              <template #default="scope">
                <el-tag :type="getTaskTypeTag(scope.row.taskType)">
                  {{ getTaskTypeText(scope.row.taskType) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="price" label="报酬">
              <template #default="scope">
                <span class="price">￥{{ scope.row.price }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="publisherName" label="发布者"></el-table-column>
            <el-table-column prop="acceptTime" label="接受时间">
              <template #default="scope">
                {{ formatDate(scope.row.acceptTime) }}
              </template>
            </el-table-column>
            <el-table-column label="状态">
              <template #default="scope">
                <el-tag :type="getTaskStatusTag(scope.row.status)">
                  {{ getTaskStatusText(scope.row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作">
              <template #default="scope">
                <div class="operation-buttons">
                  <el-button 
                    v-if="scope.row.status === 2"
                    size="small" 
                    type="success" 
                    @click="handleSubmitTask(scope.row)">
                    提交任务
                  </el-button>
                  <el-button 
                    v-if="scope.row.status === 2"
                    size="small" 
                    type="danger" 
                    @click="handleGiveUpTask(scope.row)">
                    放弃任务
                  </el-button>
                </div>
              </template>
            </el-table-column>
          </el-table>
          
          <div class="empty-data" v-if="acceptedTasks.length === 0 && !loading">
            <el-empty description="暂无接受任务数据"></el-empty>
          </div>
        </div>
      </el-tab-pane>
      
      <el-tab-pane label="已完成任务" name="completed">
        <el-tabs v-model="completedSubTab" @tab-change="handleCompletedSubTabChange">
          <el-tab-pane label="我发布的已完成任务" name="publishedCompleted">
            <div class="tasks-list" v-loading="loading">
              <el-table :data="publishedCompletedTasks" style="width: 100%">
                <el-table-column prop="title" label="任务标题">
                  <template #default="scope">
                    <router-link :to="`/task/${scope.row.id}`" class="task-link">
                      {{ scope.row.title }}
                    </router-link>
                  </template>
                </el-table-column>
                <el-table-column label="任务类型">
                  <template #default="scope">
                    <el-tag :type="getTaskTypeTag(scope.row.taskType)">
                      {{ getTaskTypeText(scope.row.taskType) }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column prop="price" label="报酬">
                  <template #default="scope">
                    <span class="price">￥{{ scope.row.price }}</span>
                  </template>
                </el-table-column>
                <el-table-column prop="accepterName" label="接受者"></el-table-column>
                <el-table-column prop="completeTime" label="完成时间">
                  <template #default="scope">
                    {{ formatDate(scope.row.completeTime) }}
                  </template>
                </el-table-column>
                <el-table-column label="操作">
                  <template #default="scope">
                    <div class="operation-buttons">
                      <el-button 
                        v-if="!scope.row.hasReview"
                        size="small" 
                        type="primary" 
                        @click="handleReview(scope.row)">
                        评价
                      </el-button>
                    </div>
                  </template>
                </el-table-column>
              </el-table>
              
              <div class="empty-data" v-if="publishedCompletedTasks.length === 0 && !loading">
                <el-empty description="暂无已完成发布任务"></el-empty>
              </div>
            </div>
          </el-tab-pane>
          
          <el-tab-pane label="我接受的已完成任务" name="acceptedCompleted">
            <div class="tasks-list" v-loading="loading">
              <el-table :data="acceptedCompletedTasks" style="width: 100%">
                <el-table-column prop="title" label="任务标题">
                  <template #default="scope">
                    <router-link :to="`/task/${scope.row.id}`" class="task-link">
                      {{ scope.row.title }}
                    </router-link>
                  </template>
                </el-table-column>
                <el-table-column label="任务类型">
                  <template #default="scope">
                    <el-tag :type="getTaskTypeTag(scope.row.taskType)">
                      {{ getTaskTypeText(scope.row.taskType) }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column prop="price" label="报酬">
                  <template #default="scope">
                    <span class="price">￥{{ scope.row.price }}</span>
                  </template>
                </el-table-column>
                <el-table-column prop="publisherName" label="发布者"></el-table-column>
                <el-table-column prop="completeTime" label="完成时间">
                  <template #default="scope">
                    {{ formatDate(scope.row.completeTime) }}
                  </template>
                </el-table-column>
                <el-table-column label="操作">
                  <template #default="scope">
                    <div class="operation-buttons">
                      <el-button 
                        v-if="!scope.row.hasReview"
                        size="small" 
                        type="primary" 
                        @click="handleReview(scope.row)">
                        评价
                      </el-button>
                    </div>
                  </template>
                </el-table-column>
              </el-table>
              
              <div class="empty-data" v-if="acceptedCompletedTasks.length === 0 && !loading">
                <el-empty description="暂无已完成接受任务"></el-empty>
              </div>
            </div>
          </el-tab-pane>
        </el-tabs>
      </el-tab-pane>
    </el-tabs>
    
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
    
    <!-- 评价对话框 -->
    <el-dialog
      v-model="reviewDialogVisible"
      title="评价"
      width="50%">
      <el-form :model="reviewForm" label-width="80px">
        <el-form-item label="评分">
          <el-rate v-model="reviewForm.score" :max="5"></el-rate>
        </el-form-item>
        <el-form-item label="评价内容">
          <el-input v-model="reviewForm.content" type="textarea" :rows="4" placeholder="请输入您的评价内容"></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="reviewDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitReview">提交评价</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  getPublishedTasks, 
  getAcceptedTasks, 
  cancelTask,
  getTaskApplications,
  acceptTaskApplication,
  confirmTaskComplete,
  submitTask,
  giveUpTask,
  submitTaskReview
} from '@/api/task'

export default {
  name: 'MyTasksView',
  setup() {
    const activeTab = ref('published')
    const completedSubTab = ref('publishedCompleted')
    const publishedTasks = ref([])
    const acceptedTasks = ref([])
    const publishedCompletedTasks = ref([])
    const acceptedCompletedTasks = ref([])
    const loading = ref(false)
    
    // 任务申请相关
    const applicationsDialogVisible = ref(false)
    const applicationsLoading = ref(false)
    const taskApplications = ref([])
    const currentTaskId = ref(null)
    
    // 评价相关
    const reviewDialogVisible = ref(false)
    const reviewForm = reactive({
      orderId: null,
      targetId: null,
      score: 5,
      content: ''
    })
    
    // 获取我发布的任务
    const fetchPublishedTasks = async () => {
      loading.value = true
      try {
        const res = await getPublishedTasks()
        if (res && res.code === 200) {
          publishedTasks.value = res.data || []
          // 过滤出已完成的任务
          publishedCompletedTasks.value = (res.data || []).filter(task => task.status === 3)
        }
      } catch (error) {
        ElMessage.error('获取发布任务数据失败')
      } finally {
        loading.value = false
      }
    }
    
    // 获取我接受的任务
    const fetchAcceptedTasks = async () => {
      loading.value = true
      try {
        const res = await getAcceptedTasks()
        if (res && res.code === 200) {
          acceptedTasks.value = res.data || []
          // 过滤出已完成的任务
          acceptedCompletedTasks.value = (res.data || []).filter(task => task.status === 3)
        }
      } catch (error) {
        ElMessage.error('获取接受任务数据失败')
      } finally {
        loading.value = false
      }
    }
    
    // 标签切换处理
    const handleTabChange = (tab) => {
      if (tab === 'published') {
        fetchPublishedTasks()
      } else if (tab === 'accepted') {
        fetchAcceptedTasks()
      } else if (tab === 'completed') {
        // 根据子标签加载不同的已完成任务
        handleCompletedSubTabChange(completedSubTab.value)
      }
    }
    
    // 已完成任务子标签切换处理
    const handleCompletedSubTabChange = (tab) => {
      if (tab === 'publishedCompleted') {
        fetchPublishedTasks()
      } else if (tab === 'acceptedCompleted') {
        fetchAcceptedTasks()
      }
    }
    
    // 取消发布任务
    const handleCancel = (task) => {
      ElMessageBox.confirm('确认要取消该任务吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        try {
          const res = await cancelTask(task.id)
          if (res && res.code === 200) {
            ElMessage.success('任务已取消')
            fetchPublishedTasks() // 刷新列表
          }
        } catch (error) {
          ElMessage.error(error.message || '取消任务失败')
        }
      }).catch(() => {})
    }
    
    // 查看申请列表
    const handleViewApplications = async (task) => {
      if (task && task.id) {
      currentTaskId.value = task.id
      applicationsDialogVisible.value = true
        applicationsLoading.value = true
      
      try {
        const res = await getTaskApplications(task.id)
        if (res && res.code === 200) {
          taskApplications.value = res.data || []
        }
      } catch (error) {
          ElMessage.error('获取申请列表失败')
      } finally {
        applicationsLoading.value = false
        }
      }
    }
    
    // 接受申请
    const handleAcceptApplication = async (application) => {
      if (currentTaskId.value && application && application.userId) {
        try {
          const res = await acceptTaskApplication(currentTaskId.value, application.userId)
          if (res && res.code === 200) {
            ElMessage.success('已接受该申请')
            applicationsDialogVisible.value = false
            fetchPublishedTasks() // 刷新列表
          }
        } catch (error) {
          ElMessage.error(error.message || '接受申请失败')
        }
      }
    }
    
    // 确认任务完成
    const handleConfirmComplete = (task) => {
      ElMessageBox.confirm('确认该任务已经完成吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        try {
          const res = await confirmTaskComplete(task.id)
          if (res && res.code === 200) {
            ElMessage.success('任务已确认完成')
            fetchPublishedTasks() // 刷新列表
          }
        } catch (error) {
          ElMessage.error(error.message || '确认任务完成失败')
        }
      }).catch(() => {})
    }
    
    // 提交任务
    const handleSubmitTask = (task) => {
      ElMessageBox.confirm('确认要提交该任务吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        try {
          const res = await submitTask(task.id)
          if (res && res.code === 200) {
            ElMessage.success('任务已提交，等待发布者确认')
            fetchAcceptedTasks() // 刷新列表
          }
        } catch (error) {
          ElMessage.error(error.message || '提交任务失败')
        }
      }).catch(() => {})
    }
    
    // 放弃任务
    const handleGiveUpTask = (task) => {
      ElMessageBox.confirm('确认要放弃该任务吗? 这将影响您的信用分!', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        try {
          const res = await giveUpTask(task.id)
          if (res && res.code === 200) {
            ElMessage.success('已放弃任务')
            fetchAcceptedTasks() // 刷新列表
          }
        } catch (error) {
          ElMessage.error(error.message || '放弃任务失败')
        }
      }).catch(() => {})
    }
    
    // 评价任务
    const handleReview = (task) => {
      reviewForm.orderId = task.id
      reviewForm.targetId = task.isPublisher ? task.accepterId : task.publisherId
      reviewForm.score = 5
      reviewForm.content = ''
      
      reviewDialogVisible.value = true
    }
    
    // 提交评价
    const submitReview = async () => {
      try {
        const res = await submitTaskReview(reviewForm)
        if (res && res.code === 200) {
          ElMessage.success('评价提交成功')
          reviewDialogVisible.value = false
          fetchAcceptedTasks() // 刷新列表
        }
      } catch (error) {
        ElMessage.error(error.message || '评价提交失败')
      }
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
    
    onMounted(() => {
      fetchPublishedTasks()
    })
    
    return {
      activeTab,
      completedSubTab,
      publishedTasks,
      acceptedTasks,
      publishedCompletedTasks,
      acceptedCompletedTasks,
      loading,
      applicationsDialogVisible,
      applicationsLoading,
      taskApplications,
      reviewDialogVisible,
      reviewForm,
      handleTabChange,
      handleCompletedSubTabChange,
      handleCancel,
      handleViewApplications,
      handleAcceptApplication,
      handleConfirmComplete,
      handleSubmitTask,
      handleGiveUpTask,
      handleReview,
      submitReview,
      getTaskTypeText,
      getTaskTypeTag,
      getTaskStatusText,
      getTaskStatusTag,
      formatDate
    }
  }
}
</script>

<style scoped>
.my-tasks-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.tasks-list {
  margin-top: 20px;
}

.task-link {
  color: #409EFF;
  text-decoration: none;
}

.task-link:hover {
  text-decoration: underline;
}

.price {
  color: #F56C6C;
  font-weight: bold;
}

.operation-buttons {
  display: flex;
  gap: 10px;
}

.empty-data {
  margin-top: 50px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
}
</style> 