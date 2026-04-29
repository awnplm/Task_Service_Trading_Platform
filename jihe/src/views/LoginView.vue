<template>
  <div class="login-container">
    <el-card class="login-card">
      <div class="login-header">
        <h2>用户登录</h2>
      </div>
      <el-form :model="loginForm" :rules="rules" ref="loginFormRef" label-position="top">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="loginForm.username" placeholder="请输入用户名"></el-input>
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input v-model="loginForm.password" type="password" placeholder="请输入密码"></el-input>
        </el-form-item>
        <div class="form-actions">
          <el-button :loading="loading" type="primary" @click="handleLogin" style="width: 100%;">登录</el-button>
        </div>
        <div class="form-footer">
          <p>还没有账号？<router-link to="/register">立即注册</router-link></p>
        </div>
      </el-form>
    </el-card>
  </div>
</template>

<script>
import { ref, reactive } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { login } from '@/api/user'
import { getUserInfo } from '@/api/user'

export default {
  name: 'LoginView',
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
            const res = await login(loginForm)
            localStorage.setItem('token', res.data)
            
            // 获取用户信息并存储
            const userRes = await getUserInfo()
            localStorage.setItem('user', JSON.stringify(userRes.data))
            localStorage.setItem('userInfo', JSON.stringify(userRes.data))
            
            ElMessage.success('登录成功')
            
            // 如果有重定向地址，则跳转到重定向地址
            const redirect = route.query.redirect
            if (redirect) {
              await router.push(redirect)
            } else {
              await router.push('/')
            }

            // 强制刷新页面以更新状态
            window.location.reload()
          } catch (error) {
            ElMessage.error(error.message || '登录失败')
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
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: calc(100vh - 180px);
  padding: 40px;
  background: linear-gradient(135deg, #f5f7fa, #e4e7eb);
  position: relative;
  overflow: hidden;
  animation: fadeIn 0.8s ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.login-container::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-image: url('data:image/svg+xml;charset=utf8,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 320"%3E%3Cpath fill="%23ffffff" fill-opacity="0.5" d="M0,288L48,272C96,256,192,224,288,197.3C384,171,480,149,576,165.3C672,181,768,235,864,250.7C960,267,1056,245,1152,208C1248,171,1344,117,1392,90.7L1440,64L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"%3E%3C/path%3E%3C/svg%3E');
  background-repeat: no-repeat;
  background-position: bottom;
  background-size: 100% 50%;
  opacity: 0.8;
  z-index: 0;
}

.login-card {
  width: 100%;
  max-width: 450px;
  border-radius: 20px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  position: relative;
  z-index: 1;
  background-color: #fff;
  transition: all 0.3s ease;
}

.login-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.15);
}

.login-header {
  text-align: center;
  margin-bottom: 40px;
  padding-top: 40px;
  position: relative;
}

.login-header::after {
  content: '';
  position: absolute;
  bottom: -15px;
  left: 50%;
  transform: translateX(-50%);
  width: 80px;
  height: 4px;
  background: linear-gradient(90deg, #1c92d2, #3a7bd5);
  border-radius: 2px;
}

.login-header h2 {
  color: #303133;
  font-size: 32px;
  font-weight: 700;
}

.el-form {
  padding: 0 40px 40px;
}

.el-form-item {
  margin-bottom: 25px;
}

.el-input {
  --el-input-height: 50px;
  border-radius: 8px;
}

.el-input__inner {
  font-size: 16px;
}

.form-actions {
  margin-top: 40px;
}

.form-actions .el-button {
  height: 50px;
  font-size: 18px;
  font-weight: 600;
  border-radius: 10px;
  background: linear-gradient(135deg, #1c92d2, #3a7bd5);
  border: none;
  transition: all 0.3s;
}

.form-actions .el-button:hover {
  transform: translateY(-3px);
  box-shadow: 0 10px 20px rgba(26, 115, 232, 0.2);
  background: linear-gradient(135deg, #1a82c2, #2a6bc5);
}

.form-footer {
  margin-top: 30px;
  text-align: center;
  font-size: 16px;
}

.form-footer a {
  color: #1c92d2;
  text-decoration: none;
  font-weight: 600;
  transition: all 0.3s;
}

.form-footer a:hover {
  color: #3a7bd5;
  text-decoration: underline;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .login-container {
    padding: 20px;
  }
  
  .login-card {
    max-width: 100%;
  }
  
  .el-form {
    padding: 0 20px 30px;
  }
}
</style> 