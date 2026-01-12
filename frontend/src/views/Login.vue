<template>
  <div class="login-container">
    <!-- 登录表单 -->
    <el-form
      ref="loginFormRef"
      :model="loginForm"
      :rules="loginRules"
      class="login-form login-form-specific"
      autocomplete="on"
      label-position="left"
    >
      <div class="title-container">
        <h3 class="title">Login Form</h3>
      </div>

      <!-- 用户名输入框 -->
      <el-form-item prop="username">
        <span class="input-prefix">👤</span>
        <el-input
          ref="usernameRef"
          v-model="loginForm.username"
          placeholder="Username"
          name="username"
          type="text"
          tabindex="1"
          autocomplete="on"
        />
      </el-form-item>

      <!-- 密码输入框 -->
      <el-form-item prop="password">
        <span class="input-prefix">🔒</span>
        <el-input
          :key="passwordType"
          ref="passwordRef"
          v-model="loginForm.password"
          :type="passwordType"
          placeholder="Password"
          name="password"
          tabindex="2"
          autocomplete="on"
          @keyup.enter="handleLogin"
        />
        <span class="show-pwd" @click="togglePasswordVisible">
          {{ passwordType === 'password' ? '👁️' : '🙈' }}
        </span>
      </el-form-item>

      <!-- 角色选择 -->
      <el-form-item prop="role">
        <el-select v-model="loginForm.role" style="width: 100%;">
          <el-option
            v-for="item in roleOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>

      <!-- 按钮区域 -->
      <div class="btn-group">
        <el-button type="primary" @click="openRegisterModal">Registration</el-button>
        <el-button :loading="isLoginLoading" type="primary" @click.prevent="handleLogin">Login</el-button>
      </div>

      <!-- 提示信息
      <div class="tips">
        <span>username: admin</span>
        <span>password: 123456</span>
      </div> -->
    </el-form>

    <!-- 注册弹窗 -->
    <el-dialog
      width="500px"
      title="Registration"
      v-model="isRegisterModalVisible"
      :close-on-click-modal="false"
      @close="resetRegisterForm"
    >
      <el-form
        ref="registerFormRef"
        :model="registerForm"
        :rules="registerRules"
        label-width="120px"
      >
        <el-form-item prop="username" label="Username">
          <el-input
            v-model="registerForm.username"
            style="width: 300px"
            size="small"
            autocomplete="off"
          />
        </el-form-item>
        <el-form-item prop="password" label="Password">
          <el-input
            v-model="registerForm.password"
            type="password"
            style="width: 300px"
            size="small"
            autocomplete="off"
          />
        </el-form-item>
        <el-form-item prop="role" label="Role">
          <el-select v-model="registerForm.role" style="width: 300px">
            <el-option
              v-for="item in roleOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="handleRegister">Confirm</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script>
// 仅保留核心依赖
import { validUsername } from '@/utils/validate'
import { Registration, login } from '@/api/user'

export default {
  name: 'Login',
  data() {
    // 用户名校验规则
    const validateUsername = (rule, value, callback) => {
      if (!value) {
        return callback(new Error('Username is required'))
      }
      if (!validUsername(value)) {
        callback(new Error('Please enter the correct user name (3-20 characters, letters/numbers/underscores)'))
      } else {
        callback()
      }
    }

    // 密码校验规则
    const validatePassword = (rule, value, callback) => {
      if (!value) {
        return callback(new Error('Password is required'))
      }
      if (value.length < 6) {
        callback(new Error('The password can not be less than 6 digits'))
      } else {
        callback()
      }
    }

    return {
      // 登录表单
      loginForm: {
        username: process.env.NODE_ENV === 'development' ? 'admin' : '',
        password: process.env.NODE_ENV === 'development' ? 'admin123' : '',
        role: process.env.NODE_ENV === 'development' ? 'STUDENT' : ''
      },
      // 注册表单
      registerForm: {
        username: '',
        password: '',
        role: ''
      },
      // 登录校验规则
      loginRules: {
        username: [{ required: true, trigger: 'blur', validator: validateUsername }],
        password: [{ required: true, trigger: 'blur', validator: validatePassword }],
        role: [{ required: true, trigger: 'change', message: 'Please select a role' }]
      },
      // 注册校验规则
      registerRules: {
        username: [{ required: true, trigger: 'blur', validator: validateUsername }],
        password: [{ required: true, trigger: 'blur', validator: validatePassword }],
        role: [{ required: true, trigger: 'change', message: 'Please select a role' }]
      },
      // 状态管理
      isLoginLoading: false, // 登录加载状态
      isRegisterModalVisible: false, // 注册弹窗显示状态
      passwordType: 'password', // 密码输入框类型
      // 角色选项
      roleOptions: [
        { value: 'STUDENT', label: 'student' },
        { value: 'ADMIN', label: 'admin' }
      ]
    }
  },
  methods: {
    /**
     * 切换密码可见性
     */
    togglePasswordVisible() {
      this.passwordType = this.passwordType === 'password' ? 'text' : 'password'
      this.$nextTick(() => {
        this.$refs.passwordRef?.focus()
      })
    },

    /**
     * 打开注册弹窗
     */
    openRegisterModal() {
      this.isRegisterModalVisible = true
    },

    /**
     * 重置注册表单
     */
    resetRegisterForm() {
      this.registerForm = {
        username: '',
        password: '',
        role: ''
      }
      // 重置表单校验状态（增加空值判断）
      if (this.$refs.registerFormRef) {
        this.$refs.registerFormRef.resetFields()
      }
    },

    /**
     * 处理注册逻辑
     */
    async handleRegister() {
      try {
        if (!this.$refs.registerFormRef) return
        // 表单校验
        await this.$refs.registerFormRef.validate()
        // 调用注册接口
        const response = await Registration(this.registerForm)
        this.$message({
          message: response?.message || 'The registration was successful!',
          type: 'success'
        })
        // 关闭弹窗并重置表单
        this.isRegisterModalVisible = false
        this.resetRegisterForm()
      } catch (error) {
        this.$message({
          message: error?.message || 'Registration failed, please try again',
          type: 'error'
        })
        console.error('Register error:', error)
      }
    },

    /**
     * 处理登录逻辑
     */
    async handleLogin() {
      try {
        if (!this.$refs.loginFormRef) return
        // 表单校验
        const isValid = await this.$refs.loginFormRef.validate()
        if (!isValid) return

        // 开启加载状态
        this.isLoginLoading = true

        const response = await login(this.loginForm)

        // 根据角色跳转
        const redirectPath = this.loginForm.role === 'STUDENT' ? '/home' : '/admin'
        this.$router.push(redirectPath)

        this.$message({
          message: 'Login successful!',
          type: 'success'
        })
      } catch (error) {
        this.$message({
          message: error?.message || 'Login failed, please check your username/password/role',
          type: 'error'
        })
        console.error('Login error:', error)
      } finally {
        // 关闭加载状态
        this.isLoginLoading = false
      }
    }
  }
}
</script>

<style>
/* 基础输入框样式 */
.login-container .login-form-specific .el-input {
  display: inline-block;
  height: 47px;
  width: calc(100% - 40px); /* 适配前缀符号宽度 */
  position: relative;
}

.login-container .login-form-specific .el-input__wrapper {
  background: transparent !important;
  border: none !important;
  box-shadow: none !important;
  padding: 0 !important;
}

.login-container .login-form-specific .el-input__inner {
  background: transparent !important;
  border: 0 !important;
  appearance: none !important;
  -webkit-appearance: none !important;
  border-radius: 0 !important;
  padding: 12px 5px 12px 15px !important;
  color: #ffffff !important;
  height: 47px !important;
  caret-color: #ffffff !important;
  font-size: 16px !important;
}

/* 修复浏览器自动填充样式 */
.login-container .login-form-specific .el-input__inner:-webkit-autofill,
.login-container .login-form-specific .el-input__inner:-webkit-autofill:hover,
.login-container .login-form-specific .el-input__inner:-webkit-autofill:focus {
  box-shadow: 0 0 0px 1000px rgba(40, 52, 67, 1) inset !important;
  -webkit-text-fill-color: #ffffff !important;
  transition: background-color 5000s ease-in-out 0s !important;
}

/* 表单项样式 */
.login-container .login-form-specific .el-form-item {
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(0, 0, 0, 0.1);
  border-radius: 5px;
  color: #454545;
  margin-bottom: 20px !important;
  display: flex;
  align-items: center;
}
</style>

<style scoped>
.login-container {
  min-height: 100vh;
  width: 100%;
  background-color: #2d3a4b;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.login-form-specific {
  position: relative;
  width: 520px;
  max-width: 90%;
  padding: 40px 35px;
  background-color: rgba(0, 0, 0, 0.1);
  border-radius: 8px;
}

.title-container {
  margin-bottom: 30px;
  text-align: center;
}

.title {
  font-size: 26px;
  color: #eee;
  font-weight: bold;
  margin: 0;
}

/* 输入框前缀符号样式（替代SvgIcon） */
.input-prefix {
  padding: 0 10px;
  color: #889aa4;
  font-size: 18px;
  width: 40px;
  text-align: center;
}

/* 密码显示/隐藏按钮样式 */
.show-pwd {
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 18px;
  color: #889aa4;
  cursor: pointer;
  user-select: none;
  z-index: 10;
}

/* 按钮组样式 */
.btn-group {
  display: flex;
  justify-content: space-between;
  margin: 20px 0 15px;
  gap: 10px;
}

.btn-group .el-button {
  flex: 1;
  margin-bottom: 0 !important;
  height: 40px;
}

.tips {
  font-size: 14px;
  color: #fff;
  text-align: center;
  margin-top: 10px;
}

.tips span {
  display: inline-block;
  margin: 0 8px;
}
</style>