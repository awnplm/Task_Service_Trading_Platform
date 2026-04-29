<script>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getUnreadCount } from '@/api/message'
import { getUserInfo } from '@/api/user'
import { UserFilled, More } from '@element-plus/icons-vue'

export default {
  name: 'App',
  setup() {
    const router = useRouter()
    const route = useRoute()
    const activeIndex = ref(route.path)
    const unreadCount = ref(0)
    const routeError = ref(null)
    const keepAliveComponents = ref(['HomeView'])
    const userInfo = ref({})
    
    // 监听路由变化
    watch(() => route.path, (newPath) => {
      activeIndex.value = newPath
      console.log('路由变化:', newPath)
    })
    
    // 监听localStorage中的userInfo变化
    window.addEventListener('storage', (e) => {
      if (e.key === 'userInfo' && e.newValue) {
        try {
          userInfo.value = JSON.parse(e.newValue)
        } catch (error) {
          console.error('解析用户信息失败:', error)
        }
      }
    })
    
    // 导航处理方法 - 这个方法将使用router.push
    const handleNavigation = (path) => {
      console.log('导航到:', path)
      
      // 如果当前路径和目标路径前缀相同(例如/service/1和/service/2)，先清除缓存
      if (route.path.startsWith(path + '/') || path.startsWith(route.path + '/') || path.startsWith('/service/')) {
        console.log('检测到相似路径或服务详情页导航，将使用特殊处理')
        // 先导航到目标路径
        router.push(path).then(() => {
          console.log('导航成功，路径:', path)
        }).catch(err => {
          console.error('路由导航失败:', err)
          // 如果路由失败，尝试使用window.location
          window.location.href = path
        })
      } else {
        router.push(path)
      }
    }
    
    // 特殊处理消息中心导航 - 这个方法使用直接URL跳转
    const handleMessageNavigation = () => {
      console.log('导航到消息中心 - 使用直接链接方式');
      // 使用直接链接导航，确保使用正确的端口号5173
      window.location.href = '/message';
    }
    
    // 处理下拉菜单命令
    const handleDropdownCommand = (command) => {
      console.log('处理下拉菜单命令:', command);
      if (command === 'logout') {
        handleLogout();
      } else if (command === '/message') {
        // 如果是消息中心，使用特殊导航方式
        handleMessageNavigation();
      } else {
        handleNavigation(command);
      }
    }
    
    const isLoggedIn = computed(() => {
      return !!localStorage.getItem('token')
    })
    
    const isAdmin = computed(() => {
      try {
      const userStr = localStorage.getItem('user')
      if (!userStr) return false
          const user = JSON.parse(userStr)
        return !!user && user.userType === 1
      } catch (error) {
        console.error('解析用户信息失败:', error)
        return false
      }
    })
    
    // 获取用户信息
    const fetchUserInfo = async () => {
      if (!isLoggedIn.value) return
      try {
        const res = await getUserInfo()
        if (res.code === 200) {
          userInfo.value = res.data
          // 将用户信息存储到localStorage，方便其他组件使用
          localStorage.setItem('userInfo', JSON.stringify(res.data))
        }
      } catch (error) {
        console.error('获取用户信息失败:', error)
      }
    }
    
    const handleLogout = () => {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      localStorage.removeItem('userInfo')
      userInfo.value = {}
      ElMessage.success('退出登录成功')
      router.push('/').then(() => {
        // 强制刷新页面以更新状态
      window.location.reload()
      })
    }
    
    const fetchUnreadCount = async () => {
      if (!isLoggedIn.value) return
      try {
        const res = await getUnreadCount()
        if (res.code === 200) {
          unreadCount.value = res.data
        }
      } catch (error) {
        console.error('获取未读消息数量失败:', error)
      }
    }
    
    const handleComponentError = (error) => {
      console.error('组件加载错误:', error)
      routeError.value = error.message
    }
    
    const resetRouteError = () => {
      routeError.value = null
    }
    
    onMounted(() => {
      activeIndex.value = route.path
      if (isLoggedIn.value) {
        fetchUserInfo()
        fetchUnreadCount()
        setInterval(fetchUnreadCount, 60000) // 每分钟更新一次
      }
    })
    
    return {
      activeIndex,
      isLoggedIn,
      isAdmin,
      userInfo,
      handleLogout,
      handleNavigation,
      handleMessageNavigation,
      handleDropdownCommand,
      unreadCount,
      // 图标
      UserFilled,
      More,
      routeError,
      handleComponentError,
      resetRouteError
    }
  }
}
</script>

<template>
  <div class="app">
    <el-container>
      <el-header height="60px">
        <div class="header-container">
          <div class="logo">
            <a href="javascript:void(0)" @click="handleNavigation('/')">集合互助平台</a>
          </div>
          
          <div class="main-nav">
            <el-menu 
              mode="horizontal" 
              :ellipsis="false" 
              :default-active="activeIndex"
            >
              <el-menu-item index="/" @click="handleNavigation('/')">首页</el-menu-item>
              <el-menu-item index="/task" @click="handleNavigation('/task')">任务大厅</el-menu-item>
              <el-menu-item index="/service" @click="handleNavigation('/service')">服务中心</el-menu-item>
            </el-menu>
          </div>
          
          <div class="user-area">
            <template v-if="isLoggedIn">
              <!-- 头像下拉菜单 -->
              <el-dropdown trigger="click" @command="handleDropdownCommand">
                <div class="avatar-container">
                  <el-avatar :size="40" class="user-avatar" :src="userInfo.avatar || 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'">
                    <el-icon v-if="!userInfo.avatar"><UserFilled /></el-icon>
                  </el-avatar>
                </div>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="/message">
                      <el-badge :value="unreadCount" :hidden="unreadCount === 0" class="menu-badge">
                        消息中心
                      </el-badge>
                    </el-dropdown-item>
                    <el-dropdown-item command="/my-tasks">我的任务</el-dropdown-item>
                    <el-dropdown-item command="/my-services">我的服务</el-dropdown-item>
                    <el-dropdown-item command="/my-reviews">我的评价</el-dropdown-item>
                    <el-dropdown-item command="/user">个人信息</el-dropdown-item>
                    <el-dropdown-item v-if="isAdmin" command="/admin">管理员控制台</el-dropdown-item>
                    <el-dropdown-item divided command="/task/create">发布任务</el-dropdown-item>
                    <el-dropdown-item command="/service/create">发布服务</el-dropdown-item>
                    <el-dropdown-item divided command="logout">退出登录</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </template>
            <template v-else>
              <div class="auth-btns">
                <el-button @click="handleNavigation('/login')" type="primary" plain>登录</el-button>
                <el-button @click="handleNavigation('/register')" type="primary">注册</el-button>
                <el-dropdown trigger="click">
                  <el-button circle>
                    <el-icon><More /></el-icon>
                  </el-button>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item @click="handleNavigation('/admin-login')">管理员登录</el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </div>
            </template>
          </div>
        </div>
      </el-header>
      <el-main>
        <div class="main-container">
          <!-- 添加错误边界 -->
          <div v-if="routeError" class="route-error">
            <h2>页面加载错误</h2>
            <p>{{ routeError }}</p>
            <button @click="resetRouteError">重试</button>
          </div>
          <router-view v-else v-slot="{ Component }">
            <keep-alive :include="keepAliveComponents">
              <component :is="Component" @error="handleComponentError" />
          </keep-alive>
        </router-view>
        </div>
      </el-main>
      <el-footer height="60px">
        <div class="footer">
          
        </div>
      </el-footer>
    </el-container>
  </div>
</template>

<style>
html, body {
  margin: 0;
  padding: 0;
  width: 100%;
  min-width: 100%;
  overflow-x: hidden;
  font-family: "Helvetica Neue", Helvetica, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "微软雅黑", Arial, sans-serif;
  background-color: #fff;
  scroll-behavior: smooth;
}

.app {
  min-height: 100vh;
  width: 100vw;
  display: flex;
  flex-direction: column;
  background-color: #fff;
  margin: 0;
  padding: 0;
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
}

.el-container {
  min-height: 100vh;
  width: 100%;
  background-color: #fff;
  margin: 0;
  padding: 0;
}

.el-header {
  padding: 0;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  position: sticky;
  top: 0;
  z-index: 1000;
  background-color: #fff;
  width: 100%;
  height: 70px !important;
  transition: all 0.3s ease;
}

.header-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 100%;
  padding: 0 40px;
  width: 100%;
  box-sizing: border-box;
  max-width: 1400px;
  margin: 0 auto;
}

.logo {
  font-size: 26px;
  font-weight: bold;
}

.logo a {
  color: #1c92d2;
  text-decoration: none;
  background: linear-gradient(90deg, #1c92d2, #3a7bd5);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  transition: all 0.3s;
}

.logo a:hover {
  transform: scale(1.05);
  filter: brightness(1.1);
}

.main-nav {
  flex: 1;
  display: flex;
  justify-content: center;
}

.el-menu {
  border: none !important;
  display: flex;
  justify-content: center;
}

.el-menu--horizontal {
  border-bottom: none !important;
}

.el-menu--horizontal > .el-menu-item {
  height: 70px;
  line-height: 70px;
  font-size: 16px;
  font-weight: 500;
  padding: 0 25px;
  transition: all 0.3s;
}

.el-menu--horizontal > .el-menu-item.is-active {
  color: #1c92d2;
  border-bottom: 3px solid #1c92d2;
}

.el-menu--horizontal > .el-menu-item:hover {
  color: #1c92d2;
  background-color: rgba(26, 115, 232, 0.05);
}

.user-area {
  display: flex;
  align-items: center;
  gap: 20px;
}

.auth-btns {
  display: flex;
  gap: 15px;
  align-items: center;
}

.auth-btns .el-button {
  border-radius: 8px;
  font-weight: 500;
  transition: all 0.3s;
}

.auth-btns .el-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.08);
}

.avatar-container {
  cursor: pointer;
  position: relative;
}

.user-avatar {
  transition: all 0.3s;
  border: 2px solid transparent;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
}

.user-avatar:hover {
  border-color: #1c92d2;
  transform: scale(1.05);
  box-shadow: 0 6px 15px rgba(0, 0, 0, 0.15);
}

.menu-badge {
  display: inline-flex;
  align-items: center;
}

.el-main {
  padding: 0;
  background-color: #fff;
  flex: 1;
  width: 100%;
}

.main-container {
  min-height: calc(100vh - 130px);
}

.el-footer {
  padding: 20px 40px;
  text-align: center;
  background-color: #f5f7fa;
  color: #606266;
  width: 100%;
  box-sizing: border-box;
  border-top: 1px solid #e4e7eb;
}

.footer {
  line-height: 1.5;
  width: 100%;
  max-width: 1400px;
  margin: 0 auto;
}

.route-error {
  text-align: center;
  padding: 100px 20px;
  max-width: 600px;
  margin: 0 auto;
}

.route-error h2 {
  color: #f56c6c;
  margin-bottom: 20px;
  font-size: 28px;
}

.route-error p {
  color: #606266;
  margin-bottom: 30px;
}

.route-error button {
  background-color: #1c92d2;
  color: white;
  border: none;
  padding: 10px 25px;
  border-radius: 8px;
  font-size: 16px;
  cursor: pointer;
  transition: all 0.3s;
}

.route-error button:hover {
  background-color: #3a7bd5;
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
}

/* 响应式调整 */
@media (max-width: 992px) {
  .header-container {
    padding: 0 20px;
  }
  
  .main-nav {
    display: none;
  }
}

@media (max-width: 768px) {
  .el-header {
    height: 60px !important;
  }
  
  .logo {
    font-size: 22px;
  }
  
  .auth-btns .el-button {
    padding: 8px 15px;
    font-size: 14px;
  }
}
</style>
