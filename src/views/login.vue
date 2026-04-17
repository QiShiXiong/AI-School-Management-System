<template>
  <div class="login-container">
    <!-- 背景装饰 -->
    <div class="background-decoration">
      <div class="circle circle-1"></div>
      <div class="circle circle-2"></div>
      <div class="circle circle-3"></div>
    </div>
    
    <div class="login-form">
      <h2 class="login-title">用户登录</h2>
      <el-form :model="form" :rules="rules" @submit.prevent="handleLogin" label-position="top" ref="loginForm">
        <el-form-item label="用户名" required prop="username">
          <el-input 
            v-model="form.username" 
            placeholder="请输入用户名" 
            :prefix-icon="User" 
            size="large"
            :validate-event="false"
          />
        </el-form-item>
        <el-form-item label="邮箱" required prop="email">
          <el-input 
            v-model="form.email" 
            placeholder="请输入邮箱" 
            :prefix-icon="Message" 
            size="large"
            :validate-event="false"
          />
        </el-form-item>
        <el-form-item label="密码" required prop="password">
          <el-input 
            v-model="form.password" 
            type="password" 
            placeholder="请输入密码" 
            :prefix-icon="Lock" 
            size="large"
            show-password
            :validate-event="false"
          />
        </el-form-item>
        <el-form-item label="用户类型">
          <el-select v-model="form.userType" placeholder="请选择用户类型" size="large">
            <el-option label="学生" value="student" />
            <el-option label="教师" value="teacher" />
            <el-option label="管理员" value="admin" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-checkbox v-model="agreeTerms">我已知晓用户协议并同意</el-checkbox>
        </el-form-item>
        <el-form-item class="btn-group">
        <el-button 
          type="primary" 
          native-type="submit" 
          size="large" 
          class="login-btn"
          :loading="isLoading"
          :disabled="!agreeTerms"
        >
          登录
        </el-button>
      </el-form-item>
      <el-form-item>
        <el-button 
          type="default" 
          size="large" 
          class="reset-btn"
          @click="resetForm"
        >
          重置
        </el-button>
      </el-form-item>
      <div class="forgot-password">
        <a href="#" @click.prevent="goToRegister">没有账号？请注册</a>
      </div>

      </el-form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { User, Message, Lock } from '@element-plus/icons-vue';

const router = useRouter();

const mockUsers = [
  {
    username: 'Qs0_',
    email: '0@qq.com',
    password: '12345678',
    userType: 'admin'
  },
  {
    username: 'Qs1_',
    email: '1@qq.com',
    password: '12345678',
    userType: 'student'
  },
  {
    username: 'Qs2_',
    email: '2@qq.com',
    password: '12345678',
    userType: 'teacher'
  }
];

const form = ref({
  username: '',
  email: '',
  password: '',
  userType: 'student'
});
const loginForm = ref(null);
const isLoading = ref(false);
const error = ref('');
const agreeTerms = ref(false);
const rules = ref({
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 4, max: 20, message: '用户名长度在 4 到 20 个字符', trigger: 'blur' },
    { pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*_).+$/, message: '用户名必须包含大写字母、小写字母、数字和下划线', trigger: 'blur' }
  ],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' },
    { pattern: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/, message: '请输入有效的邮箱地址', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 8, max: 12, message: '密码长度必须为 8-12 个字符', trigger: 'blur' }
  ]
});

const handleLogin = async () => {
  error.value = '';
  
  if (!loginForm.value) return;
  
  if (!agreeTerms.value) {
    ElMessage({
      message: '请勾选用户协议',
      type: 'warning',
      duration: 1500
    });
    return;
  }
  
  try {
    await loginForm.value.validate();
    isLoading.value = true;
    
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const registeredUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
    const allUsers = [...mockUsers, ...registeredUsers];
    
    const matchedUser = allUsers.find(
      user => 
        user.username === form.value.username &&
        user.email === form.value.email &&
        user.password === form.value.password
    );
    
    if (!matchedUser) {
      ElMessage({
        message: '用户名、邮箱或密码错误，请重试',
        type: 'error',
        duration: 2000
      });
      return;
    }
    
    // 验证账号类型与选择的用户类型是否匹配
    if (matchedUser.userType !== form.value.userType) {
        ElMessage({
          message: '账号类型与选择的用户类型不匹配',
          type: 'error',
          duration: 2000
        });
      return;
    }
    
    // 保存登录日志
    const loginLog = {
      id: Date.now().toString(),
      timestamp: new Date().toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      }),
      user: form.value.username,
      userType: matchedUser.userType,
      action: '登录',
      module: '系统',
      description: `${form.value.username} 登录系统`,
      ip: '127.0.0.1'
    };
    
    const logs = JSON.parse(localStorage.getItem('systemLogs') || '[]');
    logs.unshift(loginLog);
    localStorage.setItem('systemLogs', JSON.stringify(logs));
    
    ElMessage({
      message: '登录成功！欢迎回来，' + form.value.username,
      type: 'success',
      duration: 2000
    });
    
    localStorage.setItem('user', JSON.stringify({ 
      username: form.value.username,
      email: form.value.email,
      userType: matchedUser.userType
    }));
    
    // 跳转到综合管理系统
    router.push('/main/student/list');
  } catch (err) {
    if (err === false) {
      return;
    }
    ElMessage({
      message: '登录失败，请重试',
      type: 'error',
      duration: 2000
    });
    console.error('登录错误:', err);
  } finally {
    isLoading.value = false;
  }
};

const resetForm = () => {
  form.value.username = '';
  form.value.email = '';
  form.value.password = '';
  form.value.userType = 'student';
  agreeTerms.value = false;
  error.value = '';
  if (loginForm.value) {
    loginForm.value.resetFields();
  }
};

const goToRegister = () => {
  router.push('/register');
};
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  position: relative;
  overflow: hidden;
}

/* 背景装饰 */
.background-decoration {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
}

.circle {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  animation: float 6s ease-in-out infinite;
}

.circle-1 {
  width: 200px;
  height: 200px;
  top: 10%;
  left: 10%;
  animation-delay: 0s;
}

.circle-2 {
  width: 300px;
  height: 300px;
  bottom: 10%;
  right: 10%;
  animation-delay: 2s;
}

.circle-3 {
  width: 150px;
  height: 150px;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  animation-delay: 4s;
}

@keyframes float {
  0% {
    transform: translateY(0px) scale(1);
  }
  50% {
    transform: translateY(-20px) scale(1.05);
  }
  100% {
    transform: translateY(0px) scale(1);
  }
}

.login-form {
  background-color: rgba(255, 255, 255, 0.95);
  padding: 40px;
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
  width: 100%;
  max-width: 420px;
  z-index: 1;
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
}

.login-form:hover {
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.3);
  transform: translateY(-5px);
}

.login-title {
  text-align: center;
  margin-bottom: 30px;
  color: #333;
  font-size: 24px;
  font-weight: 600;
}

/* 自定义Element Plus样式 */
:deep(.el-input__wrapper) {
  transition: all 0.3s ease;
  border-radius: 8px;
  padding-left: 8px !important;
}

:deep(.el-input__inner) {
  padding-left: 8px !important;
}

:deep(.el-input__wrapper:hover) {
  box-shadow: 0 0 0 2px rgba(102, 126, 234, 0.2);
}

:deep(.el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 2px rgba(102, 126, 234, 0.4);
}

.btn-group {
  margin-top: 30px;
}

.login-btn {
  width: 100%;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 500;
  padding: 12px;
  transition: all 0.3s ease;
}

.login-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.reset-btn {
  width: 100%;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 500;
  padding: 12px;
  transition: all 0.3s ease;
  margin-top: 15px;
}

.reset-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.error-message {
  margin-top: 15px;
}

.forgot-password {
  margin-top: 15px;
  text-align: left;
}

.forgot-password a {
  color: #667eea;
  text-decoration: underline;
  font-size: 14px;
  transition: color 0.3s ease;
}

.forgot-password a:hover {
  color: #764ba2;
}

/* 用户协议样式 */
:deep(.el-checkbox) {
  font-size: 14px;
  color: #666;
  margin-top: 20px;
  margin-bottom: 20px;
}

:deep(.el-checkbox__input.is-checked .el-checkbox__inner) {
  background-color: #667eea;
  border-color: #667eea;
}

:deep(.el-checkbox__input.is-checked .el-checkbox__inner:hover) {
  background-color: #764ba2;
  border-color: #764ba2;
}

@media (max-width: 480px) {
  .login-form {
    padding: 30px;
    margin: 0 15px;
  }
  
  .login-title {
    font-size: 20px;
  }
  
  .circle-1 {
    width: 150px;
    height: 150px;
  }
  
  .circle-2 {
    width: 200px;
    height: 200px;
  }
  
  .circle-3 {
    width: 100px;
    height: 100px;
  }
}
</style>