import request from '@/utils/request'

// 获取所有可用任务
export function getAvailableTasks() {
  return request({
    url: '/api/task/available',
    method: 'get'
  })
}

// 根据ID获取任务详情
export function getTaskDetail(id) {
  return request({
    url: `/api/task/${id}`,
    method: 'get'
  })
}

// 根据类型获取任务列表
export function getTasksByType(type) {
  return request({
    url: `/api/task/type/${type}`,
    method: 'get'
  })
}

// 根据类别获取任务列表
export function getTasksByCategory(category) {
  return request({
    url: `/api/task/category/${category}`,
    method: 'get'
  })
}

// 搜索任务
export function searchTasks(params = {}) {
  // 过滤掉空值参数
  const validParams = {}
  Object.keys(params).forEach(key => {
    if (params[key] !== undefined && params[key] !== null && params[key] !== '') {
      validParams[key] = params[key]
    }
  })
  
  return request({
    url: '/api/task/search',
    method: 'get',
    params: validParams
  })
}

// 发布任务
export function publishTask(data) {
  return request({
    url: '/api/task/publish',
    method: 'post',
    data
  })
}

// 接受任务
export function acceptTask(taskId) {
  return request({
    url: `/api/task/accept/${taskId}`,
    method: 'post'
  })
}

// 获取我发布的任务
export function getPublishedTasks() {
  return request({
    url: '/api/task/my/published',
    method: 'get'
  })
}

// 获取我接受的任务
export function getAcceptedTasks() {
  return request({
    url: '/api/task/my/accepted',
    method: 'get'
  })
}

// 完成任务
export function completeTask(taskId) {
  return request({
    url: `/api/task/complete/${taskId}`,
    method: 'post'
  })
}

// 取消任务
export function cancelTask(taskId) {
  return request({
    url: `/api/task/cancel/${taskId}`,
    method: 'post'
  })
}

// 管理员：审核任务
export function reviewTask(taskId, status) {
  return request({
    url: `/api/task/review/${taskId}`,
    method: 'post',
    params: { status }
  })
}

// 管理员：获取待审核任务
export function getPendingReviewTasks() {
  return request({
    url: '/api/task/pending',
    method: 'get'
  })
}

// 申请任务
export function applyTask(taskId, message) {
  return request({
    url: `/api/task/apply/${taskId}`,
    method: 'post',
    data: { message }
  })
}

// 获取任务申请列表
export function getTaskApplications(taskId) {
  return request({
    url: `/api/task/applications/${taskId}`,
    method: 'get'
  })
}

// 接受申请人
export function acceptTaskApplication(taskId, userId) {
  return request({
    url: `/api/task/accept/${taskId}/${userId}`,
    method: 'put'
  })
}

// 确认任务完成
export function confirmTaskComplete(taskId) {
  return request({
    url: `/api/task/complete/${taskId}`,
    method: 'put'
  })
}

// 提交任务
export function submitTask(taskId) {
  return request({
    url: `/api/task/submit/${taskId}`,
    method: 'put'
  })
}

// 放弃任务
export function giveUpTask(taskId) {
  return request({
    url: `/api/task/giveUp/${taskId}`,
    method: 'put'
  })
}

// 提交任务评价
export function submitTaskReview(data) {
  return request({
    url: '/api/reviews',
    method: 'post',
    data
  })
} 