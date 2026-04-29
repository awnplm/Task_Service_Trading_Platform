<template>
  <div class="service-list-container">
    <div class="service-header">
      <h2>服务中心</h2>
      <el-button type="primary" @click="handlePublishService">发布新服务</el-button>
    </div>

    <el-card class="filter-card">
      <el-form :inline="true" :model="filterForm" class="filter-form">
        <el-form-item>
          <el-input
            v-model="filterForm.searchText"
            placeholder="搜索服务"
            prefix-icon="Search"
            clearable
            @keyup.enter="handleFilter"
          />
        </el-form-item>
        <el-form-item label="服务类型">
          <el-select v-model="filterForm.serviceType" placeholder="选择服务类型" clearable @change="handleFilter">
            <el-option-group label="线上服务">
              <el-option label="PPT美化" :value="1" />
              <el-option label="代码优化" :value="2" />
              <el-option label="在线辅导" :value="3" />
              <el-option label="其他线上服务" :value="4" />
            </el-option-group>
            <el-option-group label="线下服务">
              <el-option label="家政服务" :value="5" />
              <el-option label="健康医疗" :value="6" />
              <el-option label="维修安装" :value="7" />
              <el-option label="其他线下服务" :value="8" />
            </el-option-group>
          </el-select>
        </el-form-item>
        
        <el-form-item label="服务类别">
          <el-select v-model="filterForm.serviceCategory" placeholder="选择服务类别" clearable @change="handleFilter">
            <el-option v-for="item in serviceCategories" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="价格排序">
          <el-select v-model="filterForm.priceSort" placeholder="价格排序" clearable @change="handleFilter">
            <el-option label="价格从低到高" value="asc" />
            <el-option label="价格从高到低" value="desc" />
          </el-select>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleFilter">筛选</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <div v-loading="loading" class="service-list">
      <div v-if="services.length === 0" class="empty-tip">
        <el-empty description="暂无符合条件的服务" />
      </div>
      
      <el-row :gutter="20">
        <el-col :xs="24" :sm="12" :md="8" v-for="service in services" :key="service.id">
          <div @click="navigateToService(service.id)" style="cursor: pointer;">
            <el-card class="service-card" shadow="hover">
            <div class="service-card-header">
              <h3>{{ service.title }}</h3>
              <div class="service-tags">
                  <el-tag size="small" type="primary">{{ getServiceTypeText(Number(service.serviceType) || 0) }}</el-tag>
                  <el-tag size="small" type="success" class="ml-2">{{ getServiceCategoryText(Number(service.serviceCategory) || 0) }}</el-tag>
                <el-tag size="small" type="warning" class="ml-2">{{ service.isOnline ? '线上服务' : '线下服务' }}</el-tag>
              </div>
            </div>
            
              <p class="service-description">{{ service.description || '' }}</p>
            
            <div class="service-footer">
              <div class="service-price">
                <span class="price-label">价格：</span>
                <span class="price-value">¥{{ service.price }}</span>
              </div>
                <el-button type="primary" size="small" @click.stop="navigateToService(service.id)">查看详情</el-button>
            </div>
          </el-card>
          </div>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import { searchServices } from '@/api/service'

export default {
  name: 'ServiceListView',
  components: {
    Search
  },
  setup() {
    const router = useRouter()
    const loading = ref(false)
    const services = ref([])
    
    const filterForm = ref({
      searchText: '',
      serviceType: '',
      serviceCategory: '',
      priceSort: ''
    })

    // 服务类型选项
    const serviceTypes = [
      { value: 1, label: 'PPT美化', isOnline: true },
      { value: 2, label: '代码优化', isOnline: true },
      { value: 3, label: '在线辅导', isOnline: true },
      { value: 4, label: '其他线上服务', isOnline: true },
      { value: 5, label: '家政服务', isOnline: false },
      { value: 6, label: '健康医疗', isOnline: false },
      { value: 7, label: '维修安装', isOnline: false },
      { value: 8, label: '其他线下服务', isOnline: false }
    ]

    // 服务类别选项
    const serviceCategories = [
      { value: 1, label: 'PPT美化' },
      { value: 2, label: '代码优化' },
      { value: 3, label: '家电维修' },
      { value: 4, label: '其他' }
    ]

    // 处理搜索
    const handleSearch = async () => {
      loading.value = true
      try {
        // 构建请求参数，过滤掉空值
        const params = {}
        if (filterForm.value.searchText && filterForm.value.searchText.trim() !== '') {
          params.keyword = filterForm.value.searchText.trim()
        }
        if (filterForm.value.serviceType) {
          params.serviceType = filterForm.value.serviceType
        }
        if (filterForm.value.serviceCategory) {
          params.serviceCategory = filterForm.value.serviceCategory
        }
        if (filterForm.value.priceSort) {
          params.priceSort = filterForm.value.priceSort
        }
        
        // 如果没有任何筛选条件，则获取所有可用服务
        const res = await searchServices(params)
        
        if (res.code === 200) {
          services.value = res.data || []
          
          // 如果有搜索关键词，进一步过滤结果
          if (filterForm.value.searchText.trim() !== '') {
            // 获取搜索关键词
            const keyword = filterForm.value.searchText.trim().toLowerCase()
            
            // 过滤服务列表，只保留标题、描述或类型中包含关键词的服务
            services.value = services.value.filter(service => {
              const title = (service.title || '').toLowerCase()
              const description = (service.description || '').toLowerCase()
              const type = getServiceTypeText(Number(service.serviceType) || 0).toLowerCase()
              const category = getServiceCategoryText(Number(service.serviceCategory) || 0).toLowerCase()
              
              return title.includes(keyword) || 
                     description.includes(keyword) || 
                     type.includes(keyword) ||
                     category.includes(keyword)
            })
          }
          
          // 处理价格排序
          if (filterForm.value.priceSort) {
            services.value.sort((a, b) => {
              return filterForm.value.priceSort === 'asc' 
                ? a.price - b.price 
                : b.price - a.price
            })
          }
        }
      } catch (error) {
        console.error('搜索服务失败:', error)
        ElMessage.error('搜索失败，请稍后重试')
      } finally {
        loading.value = false
      }
    }

    // 处理筛选
    const handleFilter = () => {
      handleSearch()
    }

    // 重置筛选条件
    const handleReset = () => {
      filterForm.value = {
        searchText: '',
        serviceType: '',
        serviceCategory: '',
        priceSort: ''
      }
      handleSearch()
    }

    // 发布新服务
    const handlePublishService = () => {
      if (!localStorage.getItem('token')) {
        ElMessage.warning('请先登录')
        router.push('/login')
        return
      }
      router.push('/service/create')
    }

    // 获取服务类型文本
    const getServiceTypeText = (type) => {
      const typeMap = {
        1: 'PPT美化',
        2: '代码优化',
        3: '在线辅导',
        4: '其他线上服务',
        5: '家政服务',
        6: '健康医疗',
        7: '维修安装',
        8: '其他线下服务'
      }
      return typeMap[type] || '未知类型'
    }

    // 获取服务类别文本
    const getServiceCategoryText = (category) => {
      const categoryMap = {
        1: 'PPT美化',
        2: '代码优化',
        3: '家电维修',
        4: '其他'
      }
      return categoryMap[category] || '其他'
    }

    // 导航到服务详情
    const navigateToService = (serviceId) => {
      console.log('跳转到服务详情页，ID:', serviceId);
      router.push(`/service/${serviceId}`);
    }

    onMounted(() => {
      // 页面加载时先重置所有筛选条件
      handleReset()
    })

    return {
      loading,
      services,
      filterForm,
      serviceTypes,
      serviceCategories,
      handleFilter,
      handleReset,
      handlePublishService,
      getServiceTypeText,
      getServiceCategoryText,
      navigateToService
    }
  }
}
</script>

<style scoped>
.service-list-container {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.service-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.service-header h2 {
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

.service-list {
  min-height: 200px;
}

.service-card {
  height: 100%;
  margin-bottom: 20px;
  cursor: pointer;
  transition: all 0.3s;
}

.service-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.service-card-header {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 15px;
}

.service-card-header h3 {
  margin: 0;
  color: #303133;
  font-size: 18px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.service-tags {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.service-description {
  color: #606266;
  margin-bottom: 15px;
  line-height: 1.5;
  height: 60px;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
}

.service-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: auto;
}

.service-price {
  display: flex;
  align-items: baseline;
}

.price-label {
  color: #909399;
  margin-right: 5px;
}

.price-value {
  color: #F56C6C;
  font-size: 20px;
  font-weight: bold;
}

.empty-tip {
  text-align: center;
  padding: 40px 0;
}

.ml-2 {
  margin-left: 8px;
}

@media (max-width: 768px) {
  .filter-form {
    flex-direction: column;
  }
  
  .service-card-header {
    flex-direction: column;
  }
  
  .service-tags {
    margin-top: 10px;
  }
}
</style> 