import request from '@/utils/request';

// 用户注册
export function register(data) {
  return request({
    url: '/api/user/register',
    method: 'post',
    data
  });
}

// 用户登录
export function login(data) {
  return request({
    url: '/api/user/login',
    method: 'post',
    data
  });
}

// 获取用户信息
export function getUserInfo() {
  return request({
    url: '/api/user/info',
    method: 'get'
  });
}

// 根据用户ID获取用户信息
export function getUserInfoById(userId) {
  return request({
    url: `/api/user/${userId}`,
    method: 'get'
  });
}

// 更新用户信息
export function updateUserInfo(data) {
  return request({
    url: '/api/user/info',
    method: 'put',
    data
  });
}

// 上传用户头像
export function uploadAvatar(file) {
  const formData = new FormData();
  formData.append('file', file);
  
  return request({
    url: '/api/user/avatar',
    method: 'post',
    data: formData,
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
}

// 更新用户昵称
export function updateNickname(nickname) {
  return request({
    url: '/api/user/nickname',
    method: 'put',
    params: { nickname }
  });
}

// 更新用户信用分（管理员）
export function updateCreditScore(userId, score) {
  return request({
    url: `/api/user/credit/${userId}`,
    method: 'put',
    params: { score }
  });
}

// 更新用户状态（管理员）
export function updateUserStatus(userId, status) {
  return request({
    url: `/api/user/status/${userId}`,
    method: 'put',
    params: { status }
  });
}

// 管理员登录
export function adminLogin(data) {
  return request({
    url: '/api/user/admin/login',
    method: 'post',
    data
  });
}

// 获取用户列表
export function getUserList() {
  return request({
    url: '/api/user/list',
    method: 'get'
  });
}

// 获取指定用户发布的任务
export function getUserTasks(userId) {
  return request({
    url: `/api/task/user/${userId}/published`,
    method: 'get'
  });
}

// 获取指定用户提供的服务
export function getUserServices(userId) {
  return request({
    url: `/api/service/user/${userId}/provided`,
    method: 'get'
  });
}

// 管理员注册
export function adminRegister(data) {
  return request({
    url: '/api/user/admin/register',
    method: 'post',
    data
  });
} 