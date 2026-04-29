<template>
  <div class="user-container">
    <el-row :gutter="20">
      <el-col :span="8">
        <el-card class="user-card">
          <div class="user-avatar">
            <el-avatar :size="100" :src="userInfo.avatar || 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'"></el-avatar>
            <div class="avatar-upload">
              <el-upload
                class="avatar-uploader"
                :show-file-list="false"
                :before-upload="beforeAvatarUpload"
                :http-request="handleAvatarUpload"
              >
                <el-button type="primary" size="small">更换头像</el-button>
              </el-upload>
            </div>
          </div>
          <div class="user-info">
            <h2>{{ userInfo.username }}</h2>
            <p>昵称：{{ userInfo.nickname || 'orange' }}</p>
            <p>
              <el-tag v-if="userInfo.userType === 1" type="danger">管理员</el-tag>
              <el-tag v-else type="primary">普通用户</el-tag>
            </p>
            <p>信用分：<span class="credit-score">{{ userInfo.creditScore }}</span></p>
            <p>账号状态：
              <el-tag v-if="userInfo.status === 0" type="success">正常</el-tag>
              <el-tag v-else type="danger">禁用</el-tag>
            </p>
          </div>
        </el-card>
      </el-col>
      <el-col :span="16">
        <el-card class="info-edit-card">
          <template #header>
            <div class="card-header">
              <span>个人资料</span>
              <el-button @click="editMode = !editMode" type="primary" size="small">
                {{ editMode ? '取消编辑' : '编辑资料' }}
              </el-button>
            </div>
          </template>
          <el-form :model="userForm" :disabled="!editMode" label-width="100px">
            <el-form-item label="昵称">
              <el-input v-model="userForm.nickname" placeholder="请输入昵称，默认为orange"></el-input>
            </el-form-item>
            <el-form-item label="真实姓名">
              <el-input v-model="userForm.realName"></el-input>
            </el-form-item>
            <el-form-item label="邮箱">
              <el-input v-model="userForm.email"></el-input>
            </el-form-item>
            <el-form-item label="手机号">
              <el-input v-model="userForm.phone"></el-input>
            </el-form-item>
            <el-form-item v-if="editMode">
              <el-button type="primary" @click="saveUserInfo" :loading="loading">保存</el-button>
            </el-form-item>
          </el-form>
        </el-card>
        
        <el-card class="password-card" style="margin-top: 20px;">
          <template #header>
            <div class="card-header">
              <span>修改密码</span>
            </div>
          </template>
          <el-form :model="passwordForm" label-width="100px">
            <el-form-item label="原密码">
              <el-input v-model="passwordForm.oldPassword" type="password"></el-input>
            </el-form-item>
            <el-form-item label="新密码">
              <el-input v-model="passwordForm.newPassword" type="password"></el-input>
            </el-form-item>
            <el-form-item label="确认新密码">
              <el-input v-model="passwordForm.confirmPassword" type="password"></el-input>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="changePassword" :loading="pwdLoading">修改密码</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { getUserInfo, updateUserInfo, uploadAvatar } from '@/api/user'

export default {
  name: 'UserView',
  setup() {
    const userInfo = ref({})
    const editMode = ref(false)
    const loading = ref(false)
    const pwdLoading = ref(false)
    const avatarLoading = ref(false)
    
    const userForm = reactive({
      nickname: '',
      realName: '',
      email: '',
      phone: '',
      avatar: ''
    })
    
    const passwordForm = reactive({
      oldPassword: '',
      newPassword: '',
      confirmPassword: ''
    })
    
    const fetchUserInfo = async () => {
      try {
        const res = await getUserInfo()
        userInfo.value = res.data
        
        // 填充表单
        userForm.nickname = res.data.nickname || 'orange'
        userForm.realName = res.data.realName || ''
        userForm.email = res.data.email || ''
        userForm.phone = res.data.phone || ''
        userForm.avatar = res.data.avatar || ''
      } catch (error) {
        ElMessage.error(error.message || '获取用户信息失败')
      }
    }
    
    const saveUserInfo = async () => {
      loading.value = true
      try {
        const res = await updateUserInfo({
          ...userForm,
          id: userInfo.value.id
        })
        ElMessage.success('保存成功')
        userInfo.value = res.data
        editMode.value = false
      } catch (error) {
        ElMessage.error(error.message || '保存失败')
      } finally {
        loading.value = false
      }
    }
    
    // 头像上传前的校验
    const beforeAvatarUpload = (file) => {
      const isImage = file.type.startsWith('image/')
      const isLt2M = file.size / 1024 / 1024 < 2
      
      if (!isImage) {
        ElMessage.error('头像必须是图片格式!')
        return false
      }
      if (!isLt2M) {
        ElMessage.error('头像大小不能超过 2MB!')
        return false
      }
      return true
    }
    
    // 自定义头像上传处理
    const handleAvatarUpload = async (options) => {
      const file = options.file
      avatarLoading.value = true
      try {
        const res = await uploadAvatar(file)
        if (res.code === 200 && res.data) {
          userInfo.value.avatar = res.data
          userForm.avatar = res.data
          
          // 更新localStorage中的userInfo
          const userInfoStr = localStorage.getItem('userInfo')
          if (userInfoStr) {
            try {
              const userInfoObj = JSON.parse(userInfoStr)
              userInfoObj.avatar = res.data
              localStorage.setItem('userInfo', JSON.stringify(userInfoObj))
              
              // 触发storage事件，通知其他组件更新
              window.dispatchEvent(new StorageEvent('storage', {
                key: 'userInfo',
                newValue: JSON.stringify(userInfoObj)
              }))
            } catch (error) {
              console.error('更新用户信息失败:', error)
            }
          }
          
          ElMessage.success('头像上传成功')
          // 刷新用户信息
          fetchUserInfo()
        } else {
          ElMessage.error(res.message || '头像上传失败')
        }
      } catch (error) {
        ElMessage.error(error.message || '头像上传失败')
      } finally {
        avatarLoading.value = false
      }
    }
    
    const changePassword = () => {
      if (!passwordForm.oldPassword || !passwordForm.newPassword || !passwordForm.confirmPassword) {
        return ElMessage.warning('请填写完整密码信息')
      }
      
      if (passwordForm.newPassword !== passwordForm.confirmPassword) {
        return ElMessage.warning('两次输入的新密码不一致')
      }
      
      pwdLoading.value = true
      // 这里应该有对应的修改密码API，暂时模拟
      setTimeout(() => {
        ElMessage.success('密码修改成功')
        passwordForm.oldPassword = ''
        passwordForm.newPassword = ''
        passwordForm.confirmPassword = ''
        pwdLoading.value = false
      }, 1000)
    }
    
    onMounted(() => {
      fetchUserInfo()
    })
    
    return {
      userInfo,
      userForm,
      passwordForm,
      editMode,
      loading,
      pwdLoading,
      avatarLoading,
      saveUserInfo,
      changePassword,
      beforeAvatarUpload,
      handleAvatarUpload
    }
  }
}
</script>

<style scoped>
.user-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px 20px;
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

.user-card {
  text-align: center;
  padding: 40px 20px;
  border-radius: 15px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
  transition: all 0.3s;
  height: 100%;
  position: relative;
  overflow: hidden;
}

.user-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 120px;
  background: linear-gradient(135deg, #1c92d2, #3a7bd5);
  z-index: 0;
}

.user-avatar {
  margin-bottom: 30px;
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
  z-index: 1;
}

.user-avatar .el-avatar {
  border: 5px solid #fff;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
  transition: all 0.3s;
}

.user-avatar .el-avatar:hover {
  transform: scale(1.05);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
}

.avatar-upload {
  margin-top: 20px;
}

.avatar-upload .el-button {
  border-radius: 50px;
  padding: 10px 20px;
  transition: all 0.3s;
}

.avatar-upload .el-button:hover {
  transform: translateY(-3px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
}

.user-info {
  position: relative;
  z-index: 1;
}

.user-info h2 {
  margin-bottom: 15px;
  font-size: 26px;
  color: #303133;
  font-weight: 600;
}

.user-info p {
  margin-bottom: 15px;
  font-size: 16px;
  color: #606266;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.credit-score {
  color: #F56C6C;
  font-weight: bold;
  font-size: 20px;
  background: -webkit-linear-gradient(45deg, #ff6b6b, #ff8e8e);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.card-header span {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.info-edit-card, .password-card {
  margin-bottom: 30px;
  border-radius: 15px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.05);
  transition: all 0.3s;
}

.info-edit-card:hover, .password-card:hover {
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.08);
}

.el-form-item {
  margin-bottom: 25px;
}

.el-input {
  border-radius: 8px;
}

.el-button {
  border-radius: 8px;
  transition: all 0.3s;
}

.el-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.05);
}

/* 响应式调整 */
@media (max-width: 768px) {
  .el-row {
    flex-direction: column;
  }
  
  .el-col {
    width: 100% !important;
    max-width: 100% !important;
    flex: 0 0 100% !important;
  }
  
  .user-card {
    margin-bottom: 30px;
  }
}
</style> 