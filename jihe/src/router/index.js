import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import { ElMessage } from 'element-plus'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('../views/LoginView.vue')
    },
    {
      path: '/admin-login',
      name: 'admin-login',
      component: () => import('../views/AdminLoginView.vue')
    },
    {
      path: '/admin-register',
      name: 'admin-register',
      component: () => import('../views/AdminRegisterView.vue')
    },
    {
      path: '/register',
      name: 'register',
      component: () => import('../views/RegisterView.vue')
    },
    {
      path: '/user',
      name: 'User',
      component: () => import('../views/UserView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/user/:id',
      name: 'UserProfile',
      component: () => import('../views/UserProfileView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/task',
      name: 'task-list',
      component: () => import('../views/TaskListView.vue')
    },
    {
      path: '/task/create',
      name: 'task-create',
      component: () => import('../views/TaskCreateView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/task/:id',
      name: 'task-detail',
      component: () => import('../views/TaskDetailView.vue'),
      props: true
    },
    {
      path: '/my-tasks',
      name: 'my-tasks',
      component: () => import('../views/MyTasksView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/service',
      name: 'service-list',
      component: () => import('../views/ServiceListView.vue')
    },
    {
      path: '/service/create',
      name: 'service-create',
      component: () => import('../views/ServiceCreateView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/service/:id',
      name: 'service-detail',
      component: () => import('../views/ServiceDetailView.vue'),
      props: route => ({ id: route.params.id }),
      meta: { keepAlive: false }
    },
    {
      path: '/my-services',
      name: 'my-services',
      component: () => import('../views/MyServicesView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/my-reviews',
      name: 'my-reviews',
      component: () => import('../views/MyReviewsView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/admin',
      name: 'admin',
      component: () => import('../views/AdminView.vue'),
      meta: {
        requiresAuth: true,
        requiresAdmin: true
      }
    },
    {
      path: '/message',
      name: 'message',
      component: () => import('../views/MessageView.vue'),
      meta: { requiresAuth: true, keepAlive: false }
    }
  ]
})

// 全局前置守卫
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  const userStr = localStorage.getItem('user')
  const user = userStr ? JSON.parse(userStr) : null

  console.log('Route change:', { from: from.path, to: to.path, requiresAuth: to.meta.requiresAuth, hasToken: !!token })

  // 如果是登录或注册页面，已登录用户直接跳转到首页
  if ((to.path === '/login' || to.path === '/admin-login' || to.path === '/register' || to.path === '/admin-register') && token) {
    next('/')
    return
  }

    // 需要登录的页面
  if (to.meta.requiresAuth && !token) {
    console.log('需要登录，重定向到登录页面')
    ElMessage.error('请先登录')
    next('/login')
    return
  }

      // 需要管理员权限的页面
  if (to.meta.requiresAdmin) {
    if (!user || user.userType !== 1) {
      console.log('需要管理员权限')
      ElMessage.error('您没有管理员权限')
      next('/')
      return
      }
    }

    next()
})

// 全局后置钩子
router.afterEach((to, from) => {
  console.log('路由完成:', { 
    from: from.path, 
    to: to.path, 
    params: to.params,
    query: to.query,
    timestamp: new Date().toISOString()
  })
})

export default router
