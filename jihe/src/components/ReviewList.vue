<template>
  <div class="review-list">
    <h3 class="review-title">{{ title || '评价列表' }}</h3>
    
    <div v-if="loading" class="loading-container">
      <el-skeleton :rows="3" animated />
    </div>
    
    <div v-else-if="reviews.length === 0" class="empty-reviews">
      <el-empty description="暂无评价" />
    </div>
    
    <div v-else class="reviews-container">
      <el-card v-for="review in reviews" :key="review.id" class="review-card">
        <div class="review-header">
          <div class="reviewer-info">
            <el-avatar :size="40" :src="review.reviewerAvatar || defaultAvatar"></el-avatar>
            <span class="reviewer-name">{{ review.reviewerName || '匿名用户' }}</span>
          </div>
          <div class="review-score">
            <el-rate
              v-model="review.score"
              disabled
              show-score
              text-color="#ff9900"
            />
          </div>
        </div>
        
        <div class="review-content">
          {{ review.content || '该用户未留下评价内容' }}
        </div>
        
        <div class="review-footer">
          <span class="review-time">{{ formatDate(review.createTime) }}</span>
          <span v-if="review.orderInfo" class="order-info">
            订单：{{ review.orderInfo }}
          </span>
        </div>
      </el-card>
    </div>
    
    <div v-if="showPagination && total > pageSize" class="pagination">
      <el-pagination
        background
        layout="prev, pager, next"
        :total="total"
        :page-size="pageSize"
        @current-change="handlePageChange"
      />
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'

export default {
  name: 'ReviewList',
  props: {
    // 评价列表标题
    title: {
      type: String,
      default: '评价列表'
    },
    // 评价列表数据
    reviews: {
      type: Array,
      default: () => []
    },
    // 是否显示加载状态
    loading: {
      type: Boolean,
      default: false
    },
    // 是否显示分页
    showPagination: {
      type: Boolean,
      default: false
    },
    // 总记录数
    total: {
      type: Number,
      default: 0
    },
    // 每页显示数量
    pageSize: {
      type: Number,
      default: 10
    }
  },
  emits: ['page-change'],
  setup(props, { emit }) {
    const defaultAvatar = 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'
    
    // 格式化日期
    const formatDate = (timestamp) => {
      if (!timestamp) return '未知时间'
      const date = new Date(timestamp)
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
    }
    
    // 分页变化
    const handlePageChange = (page) => {
      emit('page-change', page)
    }
    
    return {
      defaultAvatar,
      formatDate,
      handlePageChange
    }
  }
}
</script>

<style scoped>
.review-list {
  width: 100%;
}

.review-title {
  margin-bottom: 20px;
  font-size: 18px;
  color: #333;
}

.loading-container {
  padding: 20px 0;
}

.empty-reviews {
  padding: 30px 0;
}

.reviews-container {
  display: flex;
  flex-direction: column;
  gap: 15px;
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

.reviewer-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.reviewer-name {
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

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}
</style> 