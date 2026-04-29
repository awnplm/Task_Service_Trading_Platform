<template>
  <div class="nav-container">
    <div class="logo">
      <router-link to="/">集合互助平台</router-link>
    </div>
    <div class="nav-links">
      <router-link to="/" class="nav-link">首页</router-link>
      <router-link to="/task" class="nav-link">任务大厅</router-link>
      <router-link to="/service" class="nav-link">服务中心</router-link>
      <router-link to="/admin" class="nav-link">管理员</router-link>
    </div>
    <div class="auth-links">
      <template v-if="isLoggedIn">
        <router-link to="/user" class="nav-link">{{ username }}</router-link>
        <a class="nav-link" @click="handleLogout">退出</a>
      </template>
      <template v-else>
        <router-link to="/login" class="nav-link">登录</router-link>
        <router-link to="/register" class="nav-link">注册</router-link>
      </template>
    </div>
  </div>
</template>

<script>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

export default {
  name: 'NavBar',
  setup() {
    const router = useRouter()

    const isLoggedIn = computed(() => {
      return !!localStorage.getItem('token')
    })

    const username = computed(() => {
      const userStr = localStorage.getItem('user')
      if (!userStr) return ''
      const user = JSON.parse(userStr)
      return user.username
    })

    const handleLogout = () => {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      ElMessage.success('退出登录成功')
      router.push('/login')
    }

    return {
      isLoggedIn,
      username,
      handleLogout
    }
  }
}
</script>

<style scoped>
.nav-container {
  display: flex;
  align-items: center;
  padding: 0 20px;
  height: 60px;
  background-color: #fff;
  border-bottom: 1px solid #eee;
}

.logo {
  font-size: 20px;
  font-weight: bold;
}

.logo a {
  color: #409EFF;
  text-decoration: none;
}

.nav-links {
  display: flex;
  margin-left: 40px;
  gap: 20px;
}

.auth-links {
  margin-left: auto;
  display: flex;
  gap: 20px;
}

.nav-link {
  color: #606266;
  text-decoration: none;
  font-size: 14px;
  padding: 0 12px;
  cursor: pointer;
}

.nav-link:hover {
  color: #409EFF;
}

.nav-link.active {
  color: #409EFF;
}
</style> 