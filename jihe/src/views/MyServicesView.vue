<template>
  <div class="my-services-container">
    <div class="page-header">
      <h2>我的服务</h2>
      <el-button type="primary" @click="$router.push('/service/create')">发布新服务</el-button>
    </div>
    
    <el-tabs v-model="activeTab">
      <el-tab-pane label="我提供的服务" name="provided">
        <div v-if="providedServices.length === 0" class="empty-tip">
          您还没有发布任何服务
        </div>
        <el-card v-for="service in providedServices" :key="service.id" class="service-card">
          <div class="service-header">
            <h3>{{ service.title }}</h3>
            <el-tag :type="getStatusType(service.status)">{{ getStatusText(service.status) }}</el-tag>
          </div>
          <div class="service-content">
            <p class="description">{{ service.description }}</p>
            <div class="service-info">
              <span>价格: ¥{{ service.price || 0 }}</span>
              <span>类型: {{ getServiceType(service.serviceType || 0) }}</span>
              <span>创建时间: {{ formatDate(service.createTime) }}</span>
            </div>
          </div>
          <div class="service-actions">
            <el-button type="primary" @click="viewService(service.id || 0)">查看详情</el-button>
            <el-button type="warning" @click="editService(service.id || 0)" :disabled="service.status !== 1">编辑</el-button>
            <el-button type="danger" @click="handleRemoveService(service.id || 0)" :disabled="service.status !== 1">下架</el-button>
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
import { getMyProvidedServices, removeService } from '@/api/service'

export default {
  name: 'MyServicesView',
  setup() {
    const router = useRouter()
    const activeTab = ref('provided')
    const providedServices = ref([])

    const loadProvidedServices = async () => {
      try {
        const res = await getMyProvidedServices()
        if (res.code === 200) {
          providedServices.value = res.data || []
        }
      } catch (error) {
        console.error('获取服务列表失败:', error)
        ElMessage.error('获取服务列表失败')
      }
    }

    const getStatusType = (status) => {
      const types = {
        0: 'info',    // 待审核
        1: 'success', // 已上架
        2: 'danger',  // 已下架
        3: 'warning'  // 审核未通过
      }
      return types[status] || 'info'
    }

    const getStatusText = (status) => {
      const texts = {
        0: '待审核',
        1: '已上架',
        2: '已下架',
        3: '审核未通过'
      }
      return texts[status] || '未知状态'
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

    const formatDate = (timestamp) => {
      if (!timestamp) return '未知时间'
      const date = new Date(timestamp)
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
    }

    const viewService = (serviceId) => {
      if (serviceId) {
        router.push(`/service/${serviceId}`)
      }
    }

    const editService = (serviceId) => {
      if (serviceId) {
        router.push(`/service/edit/${serviceId}`)
      }
    }

    const handleRemoveService = async (serviceId) => {
      if (!serviceId) return
      
      try {
        await ElMessageBox.confirm('确定要下架该服务吗？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        
        const res = await removeService(serviceId)
        if (res.code === 200) {
          ElMessage.success('服务下架成功')
          await loadProvidedServices()
        } else {
          ElMessage.error(res.message || '服务下架失败')
        }
      } catch (error) {
        if (error !== 'cancel') {
          console.error('下架服务失败:', error)
          ElMessage.error('操作失败')
        }
      }
    }

    onMounted(() => {
      loadProvidedServices()
    })

    return {
      activeTab,
      providedServices,
      getStatusType,
      getStatusText,
      getServiceType,
      formatDate,
      viewService,
      editService,
      handleRemoveService
    }
  }
}
</script>

<style scoped>
.my-services-container {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-header h2 {
  margin: 0;
}

.empty-tip {
  text-align: center;
  color: #909399;
  padding: 30px 0;
}

.service-card {
  margin-bottom: 20px;
}

.service-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.service-header h3 {
  margin: 0;
  color: #303133;
}

.service-content {
  margin-bottom: 15px;
}

.description {
  color: #606266;
  margin-bottom: 10px;
}

.service-info {
  display: flex;
  gap: 20px;
  color: #606266;
}

.service-actions {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}
</style> 