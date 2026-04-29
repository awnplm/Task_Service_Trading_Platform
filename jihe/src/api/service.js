import request from '@/utils/request'

// 获取可用的服务列表
export function getAvailableServices() {
  return request({
    url: '/api/service/available',
    method: 'get'
  })
}

// 根据ID获取服务详情
export function getServiceDetail(id) {
  return request({
    url: `/api/service/${id}`,
    method: 'get'
  })
}

// 根据类型获取服务列表
export function getServicesByType(type) {
  return request({
    url: `/api/service/type/${type}`,
    method: 'get'
  })
}

// 根据类别获取服务列表
export function getServicesByCategory(category) {
  return request({
    url: `/api/service/category/${category}`,
    method: 'get'
  })
}

// 获取当前用户提供的服务
export function getUserProvidedServices() {
  return request({
    url: '/api/service/my/provided',
    method: 'get'
  })
}

// 获取当前用户预约的服务
export function getUserOrderedServices() {
  return request({
    url: '/api/service/my/ordered',
    method: 'get'
  })
}

// 获取我提供的服务列表
export function getMyProvidedServices() {
  return request({
    url: '/api/service/my/provided',
    method: 'get'
  })
}

// 获取待审核的服务列表
export function getPendingReviewServices() {
  return request({
    url: '/api/service/pending',
    method: 'get'
  })
}

// 发布新服务
export function publishService(data) {
  return request({
    url: '/api/service/publish',
    method: 'post',
    data
  })
}

// 更新服务信息
export function updateService(serviceId, data) {
  return request({
    url: `/api/service/${serviceId}`,
    method: 'put',
    data
  })
}

// 下架服务
export function removeService(serviceId) {
  return request({
    url: `/api/service/remove/${serviceId}`,
    method: 'post'
  })
}

// 预约服务
export function orderService(serviceId, data) {
  return request({
    url: `/api/service/order/${serviceId}`,
    method: 'post',
    data
  })
}

// 取消预约
export function cancelOrder(orderId) {
  return request({
    url: `/api/service/order/cancel/${orderId}`,
    method: 'post'
  })
}

// 确认服务完成
export function confirmServiceComplete(orderId) {
  return request({
    url: `/api/service/order/complete/${orderId}`,
    method: 'post'
  })
}

// 评价服务
export function reviewService(data) {
  return request({
    url: '/api/service/review',
    method: 'post',
    data
  })
}

// 管理员审核服务
export function adminReviewService(serviceId, status) {
  return request({
    url: `/api/service/review/${serviceId}`,
    method: 'post',
    params: { status }
  })
}

// 搜索服务
export function searchServices(params = {}) {
  // 过滤掉空值参数
  const validParams = {}
  Object.keys(params).forEach(key => {
    if (params[key] !== undefined && params[key] !== null && params[key] !== '') {
      validParams[key] = params[key]
    }
  })
  
  return request({
    url: '/api/service/search',
    method: 'get',
    params: validParams
  })
} 