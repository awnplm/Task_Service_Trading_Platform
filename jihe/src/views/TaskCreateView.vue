<template>
  <div class="task-create-container">
    <div class="page-header">
      <h2>发布新任务</h2>
    </div>
    
    <el-card class="form-card">
      <el-form :model="taskForm" :rules="rules" ref="taskFormRef" label-width="100px">
        <el-form-item label="任务标题" prop="title">
          <el-input v-model="taskForm.title" placeholder="请输入任务标题"></el-input>
        </el-form-item>
        
        <el-form-item label="任务类型" prop="taskType">
          <el-radio-group v-model="taskForm.taskType">
            <el-radio :label="0">线上任务</el-radio>
            <el-radio :label="1">线下任务</el-radio>
          </el-radio-group>
        </el-form-item>
        
        <el-form-item label="任务类别" prop="taskCategory">
          <el-select v-model="taskForm.taskCategory" placeholder="请选择任务类别">
            <el-option :label="'PPT美化'" :value="1"></el-option>
            <el-option :label="'代码优化'" :value="2"></el-option>
            <el-option :label="'家电维修'" :value="3"></el-option>
            <el-option :label="'其他'" :value="4"></el-option>
          </el-select>
        </el-form-item>
        
        <el-form-item label="任务报酬" prop="price">
          <el-input-number v-model="taskForm.price" :precision="2" :step="10" :min="0"></el-input-number>
        </el-form-item>
        
        <el-form-item label="截止日期" prop="deadline">
          <el-date-picker v-model="taskForm.deadline" type="date" placeholder="选择截止日期"></el-date-picker>
        </el-form-item>
        
        <el-form-item label="任务地址" prop="address" v-if="taskForm.taskType === 1">
          <el-input v-model="taskForm.address" placeholder="请输入任务地址"></el-input>
        </el-form-item>
        
        <el-form-item label="任务描述" prop="description">
          <el-input v-model="taskForm.description" type="textarea" :rows="6" placeholder="请详细描述任务内容、要求等"></el-input>
        </el-form-item>
        
        <el-form-item>
          <el-button type="primary" @click="submitForm" :loading="loading">发布任务</el-button>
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
import { publishTask } from '@/api/task'

export default {
  name: 'TaskCreateView',
  setup() {
    const router = useRouter()
    const taskFormRef = ref(null)
    const loading = ref(false)
    
    const taskForm = reactive({
      title: '',
      taskType: 0, // 默认线上任务
      taskCategory: null,
      price: 0,
      deadline: '',
      address: '',
      description: ''
    })
    
    const rules = {
      title: [
        { required: true, message: '请输入任务标题', trigger: 'blur' },
        { min: 2, max: 50, message: '标题长度应在2到50个字符之间', trigger: 'blur' }
      ],
      taskType: [
        { required: true, message: '请选择任务类型', trigger: 'change' }
      ],
      taskCategory: [
        { required: true, message: '请选择任务类别', trigger: 'change' }
      ],
      price: [
        { required: true, message: '请输入任务报酬', trigger: 'blur' },
        { type: 'number', min: 0, message: '报酬不能小于0', trigger: 'blur' }
      ],
      deadline: [
        { required: true, message: '请选择截止日期', trigger: 'change' },
        { 
          validator: (rule, value, callback) => {
            if (value && new Date(value) < new Date()) {
              callback(new Error('截止日期不能早于当前日期'))
            } else {
              callback()
            }
          },
          trigger: 'change'
        }
      ],
      address: [
        { 
          validator: (rule, value, callback) => {
            if (taskForm.taskType === 1 && !value) {
              callback(new Error('线下任务必须填写地址'))
            } else {
              callback()
            }
          },
          trigger: 'blur'
        }
      ],
      description: [
        { required: true, message: '请输入任务描述', trigger: 'blur' },
        { min: 10, max: 500, message: '描述长度应在10到500个字符之间', trigger: 'blur' }
      ]
    }
    
    const submitForm = () => {
      taskFormRef.value.validate(async (valid) => {
        if (valid) {
          loading.value = true
          
          try {
            // 处理数据格式
            const taskDTO = {
              title: taskForm.title,
              taskType: Number(taskForm.taskType),
              taskCategory: Number(taskForm.taskCategory),
              price: Number(taskForm.price),
              deadline: taskForm.deadline ? taskForm.deadline.toISOString() : null,
              address: taskForm.address || null,
              description: taskForm.description
            }
            
            const res = await publishTask(taskDTO)
            if (res && res.code === 200) {
              ElMessage.success('任务发布成功，等待审核')
              router.push('/task')
            }
          } catch (error) {
            console.error('发布任务失败:', error)
            ElMessage.error(error.response?.data?.message || '发布任务失败')
          } finally {
            loading.value = false
          }
        }
      })
    }
    
    const resetForm = () => {
      taskFormRef.value.resetFields()
    }
    
    return {
      taskForm,
      taskFormRef,
      rules,
      loading,
      submitForm,
      resetForm
    }
  }
}
</script>

<style scoped>
.task-create-container {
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

.el-date-picker {
  width: 100%;
}
</style> 