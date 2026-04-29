<template>
  <div class="my-reviews-container">
    <div class="page-header">
      <h2>我的评价</h2>
    </div>
    
    <el-tabs v-model="activeTab" @tab-change="handleTabChange">
      <el-tab-pane label="我收到的评价" name="received">
        <div v-loading="loading">
          <div v-if="receivedReviews.length === 0 && !loading" class="empty-tip">
            <el-empty description="暂无收到的评价" />
          </div>
          <div v-else class="reviews-list">
            <el-card v-for="review in receivedReviews" :key="review.id" class="review-card">
              <div class="review-header">
                <div class="reviewer-info">
                  <el-avatar :size="40" src="https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png"></el-avatar>
                  <span class="reviewer-name">{{ review.reviewerName || '匿名用户' }}</span>
                </div>
                <div class="review-score">
                  <el-rate v-model="review.score" disabled show-score text-color="#ff9900" />
                </div>
              </div>
              
              <div class="review-content">
                {{ review.content || '该用户未留下评价内容' }}
              </div>
              
              <div class="review-footer">
                <span class="review-time">{{ formatDate(review.createTime) }}</span>
                <span v-if="review.orderInfo" class="order-info">订单：{{ review.orderInfo }}</span>
              </div>
            </el-card>
          </div>
        </div>
      </el-tab-pane>
      
      <el-tab-pane label="我发出的评价" name="sent">
        <div v-loading="loading">
          <div v-if="myReviews.length === 0 && !loading" class="empty-tip">
            <el-empty description="暂无发出的评价" />
          </div>
          <div v-else class="reviews-list">
            <el-card v-for="review in myReviews" :key="review.id" class="review-card">
              <div class="review-header">
                <div class="target-info">
                  <el-avatar :size="40" src="https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png"></el-avatar>
                  <span class="target-name">{{ review.targetName || '匿名用户' }}</span>
                </div>
                <div class="review-score">
                  <el-rate v-model="review.score" disabled show-score text-color="#ff9900" />
                </div>
              </div>
              
              <div class="review-content">
                {{ review.content || '未留下评价内容' }}
              </div>
              
              <div class="review-footer">
                <span class="review-time">{{ formatDate(review.createTime) }}</span>
                <span v-if="review.orderInfo" class="order-info">订单：{{ review.orderInfo }}</span>
              </div>
            </el-card>
          </div>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { getMyReviews, getReceivedReviews } from '@/api/review'

export default {
  name: 'MyReviewsView',
  setup() {
    const activeTab = ref('received')
    const loading = ref(false)
    const receivedReviews = ref([])
    const myReviews = ref([])
    
    // 获取我收到的评价
    const fetchReceivedReviews = async () => {
      loading.value = true
      try {
        const res = await getReceivedReviews()
        if (res.code === 200) {
          receivedReviews.value = res.data || []
        } else {
          ElMessage.error(res.message || '获取评价失败')
        }
      } catch (error) {
        console.error('获取评价失败:', error)
        ElMessage.error('获取评价失败，请稍后重试')
      } finally {
        loading.value = false
      }
    }
    
    // 获取我发出的评价
    const fetchMyReviews = async () => {
      loading.value = true
      try {
        const res = await getMyReviews()
        if (res.code === 200) {
          myReviews.value = res.data || []
        } else {
          ElMessage.error(res.message || '获取评价失败')
        }
      } catch (error) {
        console.error('获取评价失败:', error)
        ElMessage.error('获取评价失败，请稍后重试')
      } finally {
        loading.value = false
      }
    }
    
    // 标签切换处理
    const handleTabChange = (tab) => {
      if (tab === 'received') {
        fetchReceivedReviews()
      } else if (tab === 'sent') {
        fetchMyReviews()
      }
    }
    
    // 格式化日期
    const formatDate = (timestamp) => {
      if (!timestamp) return '未知时间'
      const date = new Date(timestamp)
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
    }
    
    onMounted(() => {
      fetchReceivedReviews()
    })
    
    return {
      activeTab,
      loading,
      receivedReviews,
      myReviews,
      handleTabChange,
      formatDate
    }
  }
}
</script>

<style scoped>
.my-reviews-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.empty-tip {
  padding: 30px 0;
  text-align: center;
}

.reviews-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
  margin-top: 20px;
}

.review-card {
  margin-bottom: 0;
}

.review-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.reviewer-info, .target-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.reviewer-name, .target-name {
  font-weight: bold;
  color: #333;
}

.review-content {
  margin: 15px 0;
  color: #666;
  line-height: 1.5;
}

.review-footer {
  display: flex;
  justify-content: space-between;
  color: #999;
  font-size: 12px;
}
</style> 