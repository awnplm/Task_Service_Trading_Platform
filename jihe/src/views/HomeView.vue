<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Document, Service, Plus, User, UserFilled, Star, Connection, Medal } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

const router = useRouter()
const token = ref('')

// 判断用户是否登录
const isLoggedIn = computed(() => {
  return token.value && token.value.length > 0
})

// 初始化时获取token
onMounted(() => {
  token.value = localStorage.getItem('token') || ''
})

// 监听storage变化
window.addEventListener('storage', (e) => {
  if (e.key === 'token') {
    token.value = e.newValue || ''
  }
})

// 处理未登录用户点击需要登录的功能
const handleAuthRequired = (path) => {
  if (isLoggedIn.value) {
    router.push(path)
  } else {
    router.push('/login')
  }
}

const handleButtonClick = (type) => {
  if (type === 'task') {
    router.push('/task')
  } else if (type === 'service') {
    router.push('/service')
  }
}

const handleNavigate = (path, requireAuth = false) => {
  if (requireAuth && !localStorage.getItem('token')) {
    ElMessage.warning('请先登录')
    router.push('/login')
    return
  }
  router.push(path)
}
</script>

<template>
  <div class="home">
    <!-- 顶部横幅 -->
    <div class="hero-section">
      <div class="hero-overlay"></div>
      <div class="banner">
        <div class="animated-text">
        <h1>集合互助平台</h1>
        <h3>让生活互助更简单</h3>
        </div>
        <p class="fade-in">集合互助平台是一个连接需求与服务的在线平台，致力于帮助用户解决日常生活中的各类问题。</p>
        <div class="action-buttons">
          <el-button type="primary" size="large" class="animated-button" @click="handleButtonClick('task')">
            <el-icon class="button-icon"><Document /></el-icon>浏览任务
          </el-button>
          <el-button type="success" size="large" class="animated-button" @click="handleButtonClick('service')">
            <el-icon class="button-icon"><Service /></el-icon>查看服务
          </el-button>
        </div>
      </div>
    </div>

    <!-- 快捷入口 -->
    <div class="quick-access-section">
      <h2>快捷入口</h2>
      <div class="quick-access-container">
        <div class="quick-access-item" @click="handleNavigate('/task')">
          <div class="icon-wrapper">
          <el-icon><Document /></el-icon>
          </div>
          <span>任务大厅</span>
          <div class="hover-effect"></div>
        </div>
        <div class="quick-access-item" @click="handleNavigate('/service')">
          <div class="icon-wrapper">
          <el-icon><Service /></el-icon>
          </div>
          <span>服务中心</span>
          <div class="hover-effect"></div>
        </div>
        <div class="quick-access-item" @click="handleNavigate('/task/create', true)">
          <div class="icon-wrapper">
          <el-icon><Plus /></el-icon>
          </div>
          <span>发布任务</span>
          <div class="hover-effect"></div>
        </div>
        <div class="quick-access-item" @click="handleNavigate('/service/create', true)">
          <div class="icon-wrapper">
          <el-icon><Plus /></el-icon>
          </div>
          <span>发布服务</span>
          <div class="hover-effect"></div>
        </div>
      </div>
    </div>

    <!-- 平台特点 -->
    <div class="section features-section">
      <h2 class="section-title">平台特点</h2>
      <div class="features-container">
        <div class="feature-card">
          <div class="feature-icon">
            <el-icon><Connection /></el-icon>
          </div>
          <h3>线上线下任务发布</h3>
          <p>无论是需要PPT美化、代码优化的线上任务，还是家电维修、搬家帮助的线下任务，都可以在平台上发布。</p>
          <div class="feature-button">
            <el-button type="primary" @click="handleNavigate('/task/create', true)">立即发布</el-button>
          </div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">
            <el-icon><Medal /></el-icon>
          </div>
          <h3>专业服务提供</h3>
          <p>平台上的服务提供者均经过审核，能够提供专业的服务，满足用户的各种需求。</p>
          <div class="feature-button">
            <el-button type="primary" @click="handleNavigate('/service')">查看服务</el-button>
          </div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">
            <el-icon><Star /></el-icon>
          </div>
          <h3>信用评价体系</h3>
          <p>完善的信用评价体系，让您能够放心选择合适的任务和服务。</p>
          <div class="feature-button">
            <el-button type="primary" @click="handleNavigate('/about')">了解更多</el-button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.home {
  width: 100%;
  min-width: 100%;
  padding: 0;
  margin: 0;
  background-color: #fff;
  overflow-x: hidden;
}

/* 顶部横幅 */
.hero-section {
  width: 100%;
  min-width: 100%;
  padding: 100px 0;
  margin: 0;
  background: linear-gradient(135deg, #1c92d2, #3a7bd5);
  background-size: cover;
  background-position: center;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
  overflow: hidden;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
}

.hero-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.25);
  z-index: 1;
}

.banner {
  text-align: center;
  max-width: 800px;
  padding: 0 20px;
  position: relative;
  z-index: 2;
}

.animated-text h1 {
  font-size: 60px;
  margin-bottom: 20px;
  color: #ffffff;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
  animation: fadeInDown 1s ease-out;
  font-weight: 700;
  letter-spacing: 1px;
}

.animated-text h3 {
  font-size: 36px;
  margin-bottom: 20px;
  color: #ffffff;
  text-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
  animation: fadeInDown 1s ease-out 0.3s both;
  font-weight: 400;
}

.banner p {
  font-size: 20px;
  color: #ffffff;
  margin-bottom: 30px;
  line-height: 1.6;
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.3);
  max-width: 700px;
  margin-left: auto;
  margin-right: auto;
}

.fade-in {
  animation: fadeIn 1.5s ease-out 0.6s both;
}

.action-buttons {
  margin-top: 50px;
  display: flex;
  justify-content: center;
  gap: 30px;
  animation: fadeIn 1.5s ease-out 0.9s both;
}

.action-buttons .el-button {
  padding: 15px 35px;
  border-radius: 50px;
  font-weight: bold;
  font-size: 18px;
  box-shadow: 0 8px 15px rgba(0, 0, 0, 0.2);
  transition: all 0.3s ease;
}

.action-buttons .el-button:hover {
  transform: translateY(-5px);
  box-shadow: 0 12px 20px rgba(0, 0, 0, 0.25);
}

.button-icon {
  margin-right: 8px;
  font-size: 20px;
}

/* 快捷入口 */
.quick-access-section {
  width: 100%;
  min-width: 100%;
  padding: 100px 20px;
  margin: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  background-color: #f9fafc;
  box-sizing: border-box;
  position: relative;
  overflow: hidden;
}

.quick-access-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-image: url('data:image/svg+xml;charset=utf8,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 320"%3E%3Cpath fill="%23f1f5f9" fill-opacity="1" d="M0,288L48,272C96,256,192,224,288,197.3C384,171,480,149,576,165.3C672,181,768,235,864,250.7C960,267,1056,245,1152,208C1248,171,1344,117,1392,90.7L1440,64L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"%3E%3C/path%3E%3C/svg%3E');
  background-repeat: no-repeat;
  background-position: bottom;
  background-size: 100% 50%;
  opacity: 0.5;
  z-index: 0;
}

.quick-access-section h2 {
  text-align: center;
  margin-bottom: 60px;
  font-size: 42px;
  color: #303133;
  position: relative;
  font-weight: 700;
  z-index: 1;
}

.quick-access-section h2::after {
  content: '';
  display: block;
  width: 80px;
  height: 4px;
  background: linear-gradient(90deg, #1c92d2, #3a7bd5);
  position: absolute;
  bottom: -15px;
  left: 50%;
  transform: translateX(-50%);
  border-radius: 2px;
}

.quick-access-container {
  display: flex;
  justify-content: center;
  gap: 40px;
  flex-wrap: wrap;
  width: 100%;
  max-width: 1200px;
  position: relative;
  z-index: 1;
}

.quick-access-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 220px;
  height: 220px;
  padding: 30px;
  border-radius: 20px;
  cursor: pointer;
  transition: all 0.4s;
  background-color: #ffffff;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
  position: relative;
  overflow: hidden;
}

.quick-access-item:hover {
  transform: translateY(-10px);
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.15);
}

.icon-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 90px;
  height: 90px;
  border-radius: 50%;
  background: linear-gradient(135deg, #ecf5ff, #e6f7ff);
  margin-bottom: 25px;
  transition: all 0.3s;
}

.quick-access-item:hover .icon-wrapper {
  background: linear-gradient(135deg, #1c92d2, #3a7bd5);
  transform: scale(1.05);
}

.quick-access-item .el-icon {
  font-size: 40px;
  color: #409EFF;
  transition: all 0.3s;
}

.quick-access-item:hover .el-icon {
  color: white;
  transform: scale(1.1);
}

.quick-access-item span {
  font-size: 20px;
  font-weight: bold;
  color: #303133;
  transition: all 0.3s;
  margin-top: 10px;
}

.hover-effect {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 5px;
  background: linear-gradient(90deg, #1c92d2, #3a7bd5);
  transform: scaleX(0);
  transition: transform 0.4s;
  transform-origin: left;
}

.quick-access-item:hover .hover-effect {
  transform: scaleX(1);
}

/* 平台特点 */
.section {
  width: 100%;
  min-width: 100%;
  padding: 100px 20px;
  margin: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  box-sizing: border-box;
}

.features-section {
  background-color: #ffffff;
  position: relative;
  overflow: hidden;
}

.features-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-image: url('data:image/svg+xml;charset=utf8,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 320"%3E%3Cpath fill="%23f9fafc" fill-opacity="0.8" d="M0,96L48,112C96,128,192,160,288,186.7C384,213,480,235,576,213.3C672,192,768,128,864,128C960,128,1056,192,1152,202.7C1248,213,1344,171,1392,149.3L1440,128L1440,0L1392,0C1344,0,1248,0,1152,0C1056,0,960,0,864,0C768,0,672,0,576,0C480,0,384,0,288,0C192,0,96,0,48,0L0,0Z"%3E%3C/path%3E%3C/svg%3E');
  background-repeat: no-repeat;
  background-position: top;
  background-size: 100% 50%;
  opacity: 0.5;
  z-index: 0;
}

.section-title {
  text-align: center;
  margin-bottom: 70px;
  font-size: 42px;
  color: #303133;
  position: relative;
  font-weight: 700;
  z-index: 1;
}

.section-title::after {
  content: '';
  display: block;
  width: 80px;
  height: 4px;
  background: linear-gradient(90deg, #1c92d2, #3a7bd5);
  position: absolute;
  bottom: -20px;
  left: 50%;
  transform: translateX(-50%);
  border-radius: 2px;
}

.features-container {
  display: flex;
  justify-content: center;
  gap: 50px;
  flex-wrap: wrap;
  width: 100%;
  max-width: 1200px;
  position: relative;
  z-index: 1;
}

.feature-card {
  flex: 1;
  min-width: 300px;
  max-width: 380px;
  padding: 50px 30px;
  background-color: #fff;
  border-radius: 20px;
  box-shadow: 0 15px 30px rgba(0, 0, 0, 0.08);
  transition: all 0.5s;
  display: flex;
  flex-direction: column;
  position: relative;
  overflow: hidden;
}

.feature-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 5px;
  background: linear-gradient(90deg, #1c92d2, #3a7bd5);
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.5s ease;
}

.feature-card:hover {
  transform: translateY(-15px);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.12);
}

.feature-card:hover::before {
  transform: scaleX(1);
}

.feature-icon {
  font-size: 60px;
  color: #409EFF;
  margin-bottom: 30px;
  transition: all 0.5s;
}

.feature-card:hover .feature-icon {
  transform: scale(1.1);
  color: #1c92d2;
}

.feature-card h3 {
  color: #303133;
  margin-bottom: 20px;
  font-size: 26px;
  font-weight: 600;
  transition: all 0.3s;
}

.feature-card:hover h3 {
  color: #1c92d2;
}

.feature-card p {
  color: #606266;
  line-height: 1.8;
  font-size: 18px;
  flex-grow: 1;
  margin-bottom: 30px;
}

.feature-button {
  margin-top: auto;
}

.feature-button .el-button {
  padding: 12px 25px;
  border-radius: 50px;
  font-weight: 500;
  transition: all 0.3s;
  width: 100%;
}

.feature-button .el-button:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 15px rgba(0, 0, 0, 0.1);
}

/* 动画 */
@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes fadeInDown {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
}
}

/* 响应式设计 */
@media (max-width: 768px) {
  .animated-text h1 {
    font-size: 36px;
  }
  
  .animated-text h3 {
    font-size: 24px;
  }
  
  .action-buttons {
    flex-direction: column;
    align-items: center;
  }
  
  .quick-access-container,
  .features-container {
    flex-direction: column;
    align-items: center;
  }
  
  .feature-card {
    width: 100%;
    margin-bottom: 30px;
  }
}
</style>
