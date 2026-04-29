<template>
  <div class="task-list-container">
    <div class="page-header">
      <h2>任务大厅</h2>
      <el-button type="primary" @click="$router.push('/task/create')">发布新任务</el-button>
    </div>

    <el-card class="filter-card">
      <el-form :inline="true" :model="filterForm" class="filter-form">
        <el-form-item>
          <el-input
            v-model="filterForm.keyword"
            placeholder="搜索任务"
            prefix-icon="Search"
            clearable
            @keyup.enter="applyFilter"
          />
        </el-form-item>
        <el-form-item label="任务类型">
          <el-select v-model="filterForm.taskType" placeholder="选择任务类型" clearable>
            <el-option label="线上任务" :value="0"></el-option>
            <el-option label="线下任务" :value="1"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="任务类别">
          <el-select v-model="filterForm.taskCategory" placeholder="选择任务类别" clearable>
            <el-option label="PPT美化" :value="1"></el-option>
            <el-option label="代码优化" :value="2"></el-option>
            <el-option label="家电维修" :value="3"></el-option>
            <el-option label="其他" :value="4"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="价格排序">
          <el-select v-model="filterForm.priceSort" placeholder="价格排序" clearable>
            <el-option label="从高到低" value="desc"></el-option>
            <el-option label="从低到高" value="asc"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="applyFilter">筛选</el-button>
          <el-button @click="resetFilter">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <div class="task-list">
      <el-row :gutter="20">
        <el-col :xs="24" :sm="12" :md="8" v-for="task in taskList" :key="task.id">
          <el-card class="task-card" shadow="hover" @click="goToDetail(task.id)">
            <div class="task-card-header">
              <h3>{{ task.title }}</h3>
              <el-tag :type="getTaskTypeTag(task.taskType)">{{ getTaskTypeText(task.taskType) }}</el-tag>
            </div>
            <div class="task-card-content">
              <p class="task-desc">{{ task.description }}</p>
              <div class="task-info">
                <div class="task-price">￥{{ task.price }}</div>
                <div class="task-category">
                  <el-tag size="small" :type="getTaskCategoryTag(task.taskCategory)">
                    {{ getTaskCategoryText(task.taskCategory) }}
                  </el-tag>
                </div>
              </div>
              <div class="task-status-time">
                <div class="task-status">
                  <el-tag size="small" :type="getTaskStatusTag(task.status)">
                    {{ getTaskStatusText(task.status) }}
                  </el-tag>
                </div>
                <div class="task-time">截止日期: {{ formatDate(task.deadline) }}</div>
              </div>
            </div>
            <div class="task-card-footer">
              <el-button size="small" type="primary" @click.stop="goToDetail(task.id)">查看详情</el-button>
              <el-button 
                size="small" 
                type="success" 
                @click.stop="acceptTask(task.id)"
                v-if="task.status === 1">
                接受任务
              </el-button>
            </div>
          </el-card>
        </el-col>
      </el-row>

      <div class="pagination-container">
        <el-pagination
          background
          layout="prev, pager, next"
          :total="total"
          :page-size="pageSize"
          :current-page="currentPage"
          @current-change="handleCurrentChange">
        </el-pagination>
      </div>
      
      <div v-if="taskList.length === 0" class="empty-data">
        <el-empty description="暂无任务数据"></el-empty>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { searchTasks, acceptTask as apiAcceptTask } from '@/api/task'

export default {
  name: 'TaskListView',
  setup() {
    const router = useRouter()
    const taskList = ref([])
    const loading = ref(false)
    const currentPage = ref(1)
    const pageSize = ref(9)
    const total = ref(0)
    
    const filterForm = reactive({
      keyword: '',
      taskType: '',
      taskCategory: '',
      priceSort: ''
    })
    
    // 获取任务列表
    const fetchTasks = async () => {
      loading.value = true
      try {
        // 构建请求参数，过滤掉空值
        const params = {}
        if (filterForm.keyword && filterForm.keyword.trim() !== '') {
          params.keyword = filterForm.keyword.trim()
        }
        if (filterForm.taskType !== '') {
          params.taskType = filterForm.taskType
        }
        if (filterForm.taskCategory !== '') {
          params.taskCategory = filterForm.taskCategory
        }
        if (filterForm.priceSort !== '') {
          params.priceSort = filterForm.priceSort
        }
        
        const res = await searchTasks(params)
        
        if (res && res.code === 200) {
          taskList.value = res.data || []
          total.value = taskList.value.length
        }
      } catch (error) {
        ElMessage.error('获取任务列表失败')
      } finally {
        loading.value = false
      }
    }
    
    // 前往详情页
    const goToDetail = (taskId) => {
      router.push(`/task/${taskId}`)
    }
    
    // 接受任务
    const acceptTask = (taskId) => {
      ElMessageBox.confirm('确定要接受此任务吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'info'
      }).then(async () => {
        try {
          const res = await apiAcceptTask(taskId)
          if (res && res.code === 200) {
            ElMessage.success('任务接受成功')
            // 刷新任务列表
            fetchTasks()
          }
        } catch (error) {
          ElMessage.error(error && error.message ? error.message : '接受任务失败')
        }
      }).catch(() => {})
    }
    
    // 应用筛选
    const applyFilter = () => {
      fetchTasks()
    }
    
    // 重置筛选
    const resetFilter = () => {
      filterForm.keyword = ''
      filterForm.taskType = ''
      filterForm.taskCategory = ''
      filterForm.priceSort = ''
      fetchTasks()
    }
    
    // 分页处理
    const handleCurrentChange = (page) => {
      currentPage.value = page
      // 在实际情况下应该传递分页参数到API
      fetchTasks()
    }
    
    // 任务类型标签
    const getTaskTypeText = (type) => {
      switch(type) {
        case 0: return '线上任务'
        case 1: return '线下任务'
        default: return '未知'
      }
    }
    
    const getTaskTypeTag = (type) => {
      switch(type) {
        case 0: return 'primary'
        case 1: return 'success'
        default: return 'info'
      }
    }
    
    // 任务类别标签
    const getTaskCategoryText = (category) => {
      switch(category) {
        case 1: return 'PPT美化'
        case 2: return '代码优化'
        case 3: return '家电维修'
        case 4: return '其他'
        default: return '未知'
      }
    }
    
    const getTaskCategoryTag = (category) => {
      switch(category) {
        case 1: return ''
        case 2: return 'success'
        case 3: return 'warning'
        case 4: return 'info'
        default: return 'info'
      }
    }
    
    // 任务状态标签
    const getTaskStatusText = (status) => {
      switch(status) {
        case 0: return '待审核'
        case 1: return '已发布'
        case 2: return '已接受'
        case 3: return '进行中'
        case 4: return '已完成'
        case 5: return '已取消'
        case 6: return '审核未通过'
        default: return '未知'
      }
    }
    
    const getTaskStatusTag = (status) => {
      switch(status) {
        case 0: return 'info'
        case 1: return 'success'
        case 2: return 'primary'
        case 3: return 'warning'
        case 4: return ''
        case 5: return 'danger'
        case 6: return 'danger'
        default: return 'info'
      }
    }
    
    // 格式化日期
    const formatDate = (date) => {
      if (!date) return '未设置'
      return new Date(date).toLocaleDateString()
    }
    
    onMounted(() => {
      // 页面加载时先重置所有筛选条件
      resetFilter()
    })
    
    return {
      taskList,
      loading,
      currentPage,
      pageSize,
      total,
      filterForm,
      goToDetail,
      acceptTask,
      applyFilter,
      resetFilter,
      handleCurrentChange,
      getTaskTypeText,
      getTaskTypeTag,
      getTaskCategoryText,
      getTaskCategoryTag,
      getTaskStatusText,
      getTaskStatusTag,
      formatDate
    }
  }
}
</script>

<style scoped>
.task-list-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-header h2 {
  color: #303133;
  font-size: 24px;
  font-weight: bold;
  margin: 0;
}

.filter-card {
  margin-bottom: 20px;
}

.filter-form {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.filter-form .el-form-item {
  margin-bottom: 0;
  margin-right: 0;
}

.task-card {
  height: 100%;
  margin-bottom: 20px;
  cursor: pointer;
  transition: all 0.3s;
}

.task-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.task-card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 15px;
}

.task-card-header h3 {
  margin: 0;
  font-size: 18px;
  flex: 1;
}

.task-desc {
  margin: 10px 0;
  color: #606266;
  height: 60px;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
}

.task-info {
  display: flex;
  justify-content: space-between;
  margin: 10px 0;
}

.task-price {
  font-size: 18px;
  color: #F56C6C;
  font-weight: bold;
}

.task-status-time {
  display: flex;
  justify-content: space-between;
  margin: 10px 0;
  color: #909399;
  font-size: 14px;
}

.task-card-footer {
  display: flex;
  justify-content: space-between;
  margin-top: 20px;
}

.pagination-container {
  display: flex;
  justify-content: center;
  margin-top: 30px;
}

.empty-data {
  margin-top: 50px;
}
</style> 