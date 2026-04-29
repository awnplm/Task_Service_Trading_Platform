<template>
  <div class="service-create-container">
    <div class="page-header">
      <h2>发布新服务</h2>
    </div>
    
    <el-card class="form-card">
      <el-form :model="serviceForm" :rules="rules" ref="serviceFormRef" label-width="100px">
        <el-form-item label="服务标题" prop="title">
          <el-input v-model="serviceForm.title" placeholder="请输入服务标题"></el-input>
        </el-form-item>
        
        <el-form-item label="服务类型" prop="serviceType">
          <el-radio-group v-model="serviceForm.serviceType">
            <el-radio :label="0">线上服务</el-radio>
            <el-radio :label="1">线下服务</el-radio>
          </el-radio-group>
        </el-form-item>
        
        <el-form-item label="服务类别" prop="serviceCategory">
          <el-select v-model="serviceForm.serviceCategory" placeholder="请选择服务类别">
            <el-option label="PPT美化" :value="1"></el-option>
            <el-option label="代码优化" :value="2"></el-option>
            <el-option label="家电维修" :value="3"></el-option>
            <el-option label="其他" :value="4"></el-option>
          </el-select>
        </el-form-item>
        
        <el-form-item label="服务价格" prop="price">
          <el-input-number v-model="serviceForm.price" :precision="2" :step="10" :min="0"></el-input-number>
        </el-form-item>
        
        <el-form-item label="服务地址范围" prop="address" v-if="serviceForm.serviceType === 1">
          <el-input v-model="serviceForm.address" placeholder="请输入服务地址范围"></el-input>
        </el-form-item>
        
        <el-form-item label="服务描述" prop="description">
          <el-input v-model="serviceForm.description" type="textarea" :rows="6" placeholder="请详细描述服务内容、范围、专业程度等"></el-input>
        </el-form-item>
        
        <el-form-item>
          <el-button type="primary" @click="submitForm" :loading="loading">发布服务</el-button>
          <el-button @click="resetForm">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { publishService } from '@/api/service'

export default {
  name: 'ServiceCreateView',
  setup() {
    const router = useRouter()
    const serviceFormRef = ref(null)
    const loading = ref(false)
    
    const serviceForm = reactive({
      title: '',
      serviceType: 0, // 默认线上服务
      serviceCategory: '',
      price: 0,
      address: '',
      description: ''
    })
    
    const rules = reactive({
      title: [
        { required: true, message: '请输入服务标题', trigger: 'blur' },
        { min: 2, max: 50, message: '标题长度应在2到50个字符之间', trigger: 'blur' }
      ],
      serviceType: [
        { required: true, message: '请选择服务类型', trigger: 'change' }
      ],
      serviceCategory: [
        { required: true, message: '请选择服务类别', trigger: 'change' }
      ],
      price: [
        { required: true, message: '请设置服务价格', trigger: 'blur' }
      ],
      address: [
        { required: true, message: '线下服务需要填写地址范围', trigger: 'blur', validator: (rule, value, callback) => {
          if (serviceForm.serviceType === 1 && !value) {
            callback(new Error('线下服务需要填写地址范围'))
          } else {
            callback()
          }
        }}
      ],
      description: [
        { required: true, message: '请输入服务描述', trigger: 'blur' },
        { min: 10, max: 2000, message: '描述长度应在10到2000个字符之间', trigger: 'blur' }
      ]
    })
    
    const submitForm = () => {
      serviceFormRef.value.validate(async (valid) => {
        if (valid) {
          loading.value = true
          
          try {
            const res = await publishService(serviceForm)
            if (res && res.code === 200) {
              ElMessage.success('服务发布成功')
              router.push('/service')
            }
          } catch (error) {
            ElMessage.error(error && error.message ? error.message : '发布服务失败')
          } finally {
            loading.value = false
          }
        }
      })
    }
    
    const resetForm = () => {
      serviceFormRef.value.resetFields()
    }
    
    return {
      serviceForm,
      serviceFormRef,
      rules,
      loading,
      submitForm,
      resetForm
    }
  }
}
</script>

<style scoped>
.service-create-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.page-header h2 {
  color: #303133;
  font-size: 24px;
  font-weight: bold;
  margin: 0;
}

.form-card {
  padding: 10px;
}

.el-form {
  max-width: 600px;
  margin: 0 auto;
}

.el-form-item {
  margin-bottom: 20px;
}

.el-input-number {
  width: 200px;
}
</style> 