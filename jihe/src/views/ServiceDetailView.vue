<template>
  <div class="service-detail-container" v-loading="loading">
    <div class="page-header">
      <el-button icon="ArrowLeft" @click="$router.back()">返回</el-button>
      <h2>服务详情</h2>
    </div>
    
    <el-row :gutter="20" v-if="service.id">
      <el-col :span="16">
        <el-card shadow="never" class="detail-card">
          <template #header>
            <div class="card-header">
              <h3>{{ service.title }}</h3>
              <div class="service-tags">
                <el-tag :type="getServiceTypeTag(service.serviceType)" size="large">
                  {{ getServiceTypeText(service.serviceType) }}
                </el-tag>
                <el-tag :type="getServiceStatusTag(service.status)" size="large" class="ml-10">
                  {{ getServiceStatusText(service.status) }}
                </el-tag>
              </div>
            </div>
          </template>
          
          <div class="service-description">
            <h4>服务描述</h4>
            <div class="description-content">
              {{ service.description }}
            </div>
          </div>
          
          <div class="service-info">
            <el-descriptions border>
              <el-descriptions-item label="服务类别">
                {{ getServiceCategoryText(service.serviceCategory) }}
              </el-descriptions-item>
              <el-descriptions-item label="服务价格">
                <span class="price">￥{{ service.price }}</span>
              </el-descriptions-item>
              <el-descriptions-item label="发布时间">
                {{ formatDate(service.createTime) }}
              </el-descriptions-item>
              <el-descriptions-item :span="2" label="服务地址" v-if="service.serviceType === 1">
                {{ service.address }}
              </el-descriptions-item>
            </el-descriptions>
          </div>
          
          <div class="service-actions" v-if="service.status === 1 && !isProvider">
            <el-button type="primary" @click="orderService">预约服务</el-button>
          </div>
          
          <div class="service-actions" v-if="isProvider && service.status === 1">
            <el-button type="danger" @click="takeDownService">下架服务</el-button>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="8">
        <el-card shadow="never" class="provider-card">
          <template #header>
            <div class="card-header">
              <h4>服务提供者</h4>
            </div>
          </template>
          <div class="provider-info" v-if="provider.id">
            <div class="provider-avatar">
              <el-avatar :size="60" @click="viewUserProfile(provider.id)" style="cursor: pointer;" :src="provider.avatar || 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'"></el-avatar>
            </div>
            <div class="provider-name" @click="viewUserProfile(provider.id)" style="cursor: pointer;">{{ provider.nickname || 'orange' }}</div>
            <div class="provider-credit">信用分: {{ provider.creditScore }}</div>
            <div class="provider-actions" v-if="currentUser && currentUser.id !== provider.id">
              <el-button type="primary" size="small" @click="sendMessage(provider.id, provider.username)">
                <el-icon><ChatDotRound /></el-icon> 发送消息
              </el-button>
            </div>
          </div>
          <div v-else class="empty-provider">
            正在加载提供者信息...
          </div>
        </el-card>
      </el-col>
    </el-row>
    
    <div class="empty-service" v-if="!loading && !service.id">
      <el-empty description="服务不存在或已被删除"></el-empty>
    </div>
  </div>
</template>

<script>
import { ref, reactive, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getServiceDetail, removeService as apiTakeDownService } from '@/api/service'
import { getUserInfo, getUserInfoById } from '@/api/user'
import { sendMessage as apiSendMessage } from '@/api/message'
import { ChatDotRound } from '@element-plus/icons-vue'

export default {
  name: 'ServiceDetailView',
  components: {
    ChatDotRound
  },
  setup() {
    const route = useRoute()
    const router = useRouter()
    const service = ref({})
    const provider = ref({})
    const loading = ref(false)
    const currentUser = ref(null)
    
    const isProvider = computed(() => {
      return currentUser.value && service.value && currentUser.value.id === service.value.providerId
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
    
    // 获取服务详情
    const fetchServiceDetail = async () => {
      loading.value = true;
      const serviceId = route.params.id;
      console.log('正在获取服务详情，服务ID:', serviceId);
      
      try {
        console.log('发送API请求:', `/api/service/${serviceId}`);
        const res = await getServiceDetail(serviceId);
        console.log('获取服务详情响应:', res);
        
        if (res && res.code === 200) {
          service.value = res.data;
          console.log('服务数据已加载:', service.value);
          
          // 获取服务提供者信息
          if (service.value.providerId) {
            await fetchProviderInfo();
          }
        } else {
          console.error('获取服务详情失败:', res);
          ElMessage.error(res?.message || '获取服务详情失败');
        }
      } catch (error) {
        console.error('获取服务详情异常:', error);
        ElMessage.error('获取服务详情失败');
      } finally {
        loading.value = false;
      }
    }
    
    // 获取提供者信息
    const fetchProviderInfo = async () => {
      try {
        // 调用API获取提供者信息
        const res = await getUserInfoById(service.value.providerId)
        if (res && res.code === 200) {
          provider.value = res.data
        } else {
          // 如果API不可用，使用默认数据
          provider.value = {
            id: service.value.providerId,
            username: service.value.providerName || '服务提供者',
            nickname: 'orange',
            creditScore: 95,
            avatar: ''
          }
        }
      } catch (error) {
        console.error('获取服务提供者信息失败', error)
        // 出错时使用默认数据
      provider.value = {
        id: service.value.providerId,
          username: service.value.providerName || '服务提供者',
          nickname: 'orange',
        creditScore: 95,
        avatar: ''
        }
      }
    }
    
    // 预约服务
    const orderService = () => {
      if (!currentUser.value) {
        ElMessage.warning('请先登录')
        router.push({
          path: '/login',
          query: { redirect: route.fullPath }
        })
        return
      }
      
      ElMessageBox.confirm('确认要预约此服务吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'info'
      }).then(async () => {
        try {
          // 这里应该调用预约服务API，暂时只做提示
          ElMessage.success('预约服务成功，稍后服务提供者将与您联系')
          
          // 向服务提供者发送系统消息
          if (provider.value && provider.value.id) {
            const messageContent = `用户 ${currentUser.value.nickname || currentUser.value.username || 'orange'} 预约了您的服务 "${service.value.title}"，请及时处理！`
            
            try {
              await apiSendMessage({
                receiverId: provider.value.id,
                content: messageContent,
                type: 1 // 修改为1，表示用户消息类型
              })
              console.log('已向服务提供者发送预约通知')
            } catch (err) {
              console.error('发送预约通知失败', err)
              // 不要向用户显示错误，仅在控制台记录
            }
          }
        } catch (error) {
          ElMessage.error(error && error.message ? error.message : '预约服务失败')
        }
      }).catch(() => {})
    }
    
    // 下架服务
    const takeDownService = () => {
      ElMessageBox.confirm('确认要下架此服务吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        try {
          const res = await apiTakeDownService(service.value.id)
          if (res && res.code === 200) {
            ElMessage.success('服务已下架')
            fetchServiceDetail() // 刷新服务详情
          }
        } catch (error) {
          ElMessage.error(error && error.message ? error.message : '下架服务失败')
        }
      }).catch(() => {})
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
    
    // 服务类型标签
    const getServiceTypeText = (type) => {
      switch(Number(type) || 0) {
        case 0: return '线上服务'
        case 1: return '线下服务'
        default: return '未知'
      }
    }
    
    const getServiceTypeTag = (type) => {
      switch(Number(type) || 0) {
        case 0: return 'primary'
        case 1: return 'success'
        default: return 'info'
      }
    }
    
    // 服务类别标签
    const getServiceCategoryText = (category) => {
      switch(Number(category) || 0) {
        case 1: return 'PPT美化'
        case 2: return '代码优化'
        case 3: return '家电维修'
        case 4: return '其他'
        default: return '未知'
      }
    }
    
    // 服务状态标签
    const getServiceStatusText = (status) => {
      switch(Number(status) || 0) {
        case 0: return '待审核'
        case 1: return '已上架'
        case 2: return '已下架'
        case 3: return '审核未通过'
        default: return '未知'
      }
    }
    
    const getServiceStatusTag = (status) => {
      switch(Number(status) || 0) {
        case 0: return 'info'
        case 1: return 'success'
        case 2: return 'warning'
        case 3: return 'danger'
        default: return 'info'
      }
    }
    
    // 格式化日期
    const formatDate = (date) => {
      if (!date) return '未设置'
      return new Date(date).toLocaleDateString()
    }
    
    onMounted(() => {
      fetchCurrentUser()
      fetchServiceDetail()
    })
    
    return {
      service,
      provider,
      loading,
      isProvider,
      currentUser,
      orderService,
      takeDownService,
      getServiceTypeText,
      getServiceTypeTag,
      getServiceCategoryText,
      getServiceStatusText,
      getServiceStatusTag,
      formatDate,
      viewUserProfile,
      sendMessage
    }
  }
}
</script>

<style scoped>
.service-detail-container {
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

.detail-card, .provider-card {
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

.service-tags {
  display: flex;
}

.service-description {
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

.service-actions {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}

.service-actions .el-button {
  min-width: 120px;
  margin: 0 10px;
}

.provider-info {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px 0;
}

.provider-avatar {
  margin-bottom: 15px;
}

.provider-name {
  font-size: 16px;
  font-weight: bold;
  margin-bottom: 5px;
}

.provider-credit {
  color: #F56C6C;
  font-weight: bold;
}

.provider-actions {
  margin-top: 10px;
  display: flex;
  justify-content: center;
}

.provider-actions .el-button {
  min-width: 120px;
  margin: 0 10px;
}

.empty-service, .empty-provider {
  padding: 30px 0;
  text-align: center;
  color: #909399;
}
</style> 