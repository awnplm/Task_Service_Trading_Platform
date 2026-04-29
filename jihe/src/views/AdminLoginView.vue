<template>
  <div class="admin-login-container">
    <el-card class="admin-login-card">
      <div class="admin-login-header">
        <h2>管理员登录</h2>
      </div>
      <el-form :model="loginForm" :rules="rules" ref="loginFormRef" label-position="top">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="loginForm.username" placeholder="请输入管理员用户名"></el-input>
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input v-model="loginForm.password" type="password" placeholder="请输入密码"></el-input>
        </el-form-item>
        <div class="form-actions">
          <el-button :loading="loading" type="primary" @click="handleLogin" style="width: 100%;">登录</el-button>
        </div>
        <div class="form-footer">
          <p>普通用户？<router-link to="/login">用户登录</router-link></p>
          <p>没有管理员账号？<router-link to="/admin-register">管理员注册</router-link></p>
        </div>
      </el-form>
    </el-card>
  </div>
</template>

<script>
import { ref, reactive } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { adminLogin } from '@/api/user'

export default {
  name: 'AdminLoginView',
  setup() {
    const router = useRouter()
    const route = useRoute()
    const loginFormRef = ref(null)
    const loading = ref(false)
    
    const loginForm = reactive({
      username: '',
      password: ''
    })
    
    const rules = reactive({
      username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
      password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
    })
    
    const handleLogin = () => {
      loginFormRef.value.validate(async (valid) => {
        if (valid) {
          loading.value = true
          try {
            const res = await adminLogin(loginForm)
            if (res.code === 200) {
              // 存储登录信息
              localStorage.setItem('token', res.data.token)
              localStorage.setItem('user', JSON.stringify(res.data))
              
              ElMessage.success('管理员登录成功')
              
              // 等待一下确保数据存储完成
              await new Promise(resolve => setTimeout(resolve, 100))
              
              // 先跳转到首页
              await router.push('/')
              
              // 强制刷新页面以更新状态
              window.location.reload()
            } else {
              ElMessage.error(res.message || '登录失败')
            }
          } catch (error) {
            console.error('登录错误:', error)
            ElMessage.error(error.response?.data?.message || error.message || '登录失败')
          } finally {
            loading.value = false
          }
        }
      })
    }
    
    return {
      loginForm,
      loginFormRef,
      rules,
      loading,
      handleLogin
    }
  }
}
</script>

<style scoped>
.admin-login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: calc(100vh - 180px);
  padding: 40px;
  background-color: #f5f7fa;
}

.admin-login-card {
  width: 100%;
  max-width: 400px;
  border: 2px solid #409EFF;
}

.admin-login-header {
  text-align: center;
  margin-bottom: 30px;
}

.admin-login-header h2 {
  color: #409EFF;
  font-size: 24px;
}

.form-actions {
  margin-top: 30px;
}

.form-footer {
  margin-top: 20px;
  text-align: center;
}
</style> 