import axios from 'axios';
import { ElMessage } from 'element-plus';

// 创建axios实例
const service = axios.create({
  baseURL: 'http://localhost:8080',
  timeout: 5000
});

// 请求拦截器
service.interceptors.request.use(
  config => {
    // 在请求发送之前做一些处理
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = token;
    }
    
    // 处理GET请求的空参数
    if (config.method === 'get' && config.params) {
      // 移除所有空值参数
      const cleanParams = {};
      Object.keys(config.params).forEach(key => {
        if (config.params[key] !== undefined && 
            config.params[key] !== null && 
            config.params[key] !== '') {
          cleanParams[key] = config.params[key];
        }
      });
      config.params = cleanParams;
    }
    
    console.log(`请求: ${config.method.toUpperCase()} ${config.url}`, config);
    return config;
  },
  error => {
    // 发送失败
    console.error('请求错误：', error);
    return Promise.reject(error);
  }
);

// 响应拦截器
service.interceptors.response.use(
  response => {
    const res = response.data;
    console.log(`响应: ${response.config.method.toUpperCase()} ${response.config.url}`, res);
    
    // 如果返回的状态码不是200，说明出错了
    if (res.code !== 200) {
      ElMessage.error(res.message || '请求失败');
      
      // 401: Token过期或未登录
      if (res.code === 401) {
        // token失效，清除token并跳转到登录页
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
      
      return Promise.reject(new Error(res.message || '请求失败'));
    }
    
    return res;
  },
  error => {
    console.error('响应错误：', error);
    
    // 处理网络错误
    if (!error.response) {
      ElMessage.error('网络连接失败，请检查网络设置');
      return Promise.reject(error);
    }
    
    // 处理HTTP错误
    const status = error.response.status;
    if (status === 401) {
      ElMessage.error('请重新登录');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    } else if (status === 403) {
      ElMessage.error('没有权限访问该资源');
    } else if (status === 404) {
      ElMessage.error('请求的资源不存在');
    } else if (status === 500) {
      ElMessage.error('服务器内部错误');
    } else {
      ElMessage.error(error.response.data.message || '请求失败');
    }
    
    return Promise.reject(error);
  }
);

export default service; 