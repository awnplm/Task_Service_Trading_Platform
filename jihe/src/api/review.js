import request from '@/utils/request'

// 添加评价
export function addReview(data) {
  return request({
    url: '/api/reviews',
    method: 'post',
    data
  })
}

// 获取我发出的评价
export function getMyReviews() {
  return request({
    url: '/api/reviews/my-reviews',
    method: 'get'
  })
}

// 获取我收到的评价
export function getReceivedReviews() {
  return request({
    url: '/api/reviews/received-reviews',
    method: 'get'
  })
}

// 获取指定用户收到的评价
export function getUserReceivedReviews(userId) {
  return request({
    url: `/api/reviews/user/${userId}/received`,
    method: 'get'
  })
}

// 获取订单相关的评价
export function getReviewByOrderId(orderId) {
  return request({
    url: `/api/reviews/order/${orderId}`,
    method: 'get'
  })
}

// 获取用户的平均评分
export function getUserAverageScore(userId) {
  return request({
    url: `/api/reviews/average-score/${userId}`,
    method: 'get'
  })
}

// 获取评价详情
export function getReviewDetail(reviewId) {
  return request({
    url: `/api/reviews/${reviewId}`,
    method: 'get'
  })
} 