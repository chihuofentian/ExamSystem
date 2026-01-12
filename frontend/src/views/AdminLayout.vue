<template>
  <div class="app-container">
    <!-- 左侧菜单 -->
    <div class="sidebar">
      <h3 class="sidebar-title">Management Menu</h3>
      <el-menu
        :default-active="activeMenu"
        class="sidebar-menu"
        @select="handleMenuSelect"
        router
      >
        <!-- 试题管理分组 -->
        <el-submenu index="question">
          <template #title>Question Management</template>
          <el-menu-item index="/admin/question-manage">
            <el-icon><Document /></el-icon>
            <span>Question Management</span>
          </el-menu-item>
          <el-menu-item index="/admin/category-manage">
            <el-icon><Folder /></el-icon>
            <span>Category Management</span>
          </el-menu-item>
        </el-submenu>
        <!-- 考试管理分组 -->
        <el-submenu index="exam">
          <template #title>Exam Management</template>
          <el-menu-item index="/admin/paper-manage">
            <el-icon><Files /></el-icon>
            <span>Exam Paper Management</span>
          </el-menu-item>
          <el-menu-item index="/admin/score-manage">
            <el-icon><DataAnalysis /></el-icon>
            <span>Score Management</span>
          </el-menu-item>
        </el-submenu>
        <!-- 系统管理分组 -->
        <el-submenu index="system">
          <template #title>System Management</template>
          <el-menu-item index="/admin/banner-manage">
            <el-icon><Picture /></el-icon>
            <span>Banner Management</span>
          </el-menu-item>
          <el-menu-item index="/admin/notice-manage">
            <el-icon><Bell /></el-icon>
            <span>Notice Management</span>
          </el-menu-item>
        </el-submenu>
        <!-- 视频管理分组 -->
        <el-submenu index="video">
          <template #title>Video Management</template>
          <el-menu-item index="/admin/video-manage">
            <el-icon><VideoPlay /></el-icon>
            <span>Video Management</span>
          </el-menu-item>
          <el-menu-item index="/admin/video-category-manage">
            <el-icon><Collection /></el-icon>
            <span>Video Category</span>
          </el-menu-item>
        </el-submenu>
      </el-menu>
    </div>

    <!-- 右侧内容区 -->
    <div class="main-content">
      <!-- 新增返回按钮区域 -->
      <div class="content-header">
        <el-button 
          type="default" 
          icon="ArrowLeft" 
          @click="goBack"
          class="back-button"
        >
          Back
        </el-button>
      </div>
      <!-- 路由视图 -->
      <router-view />
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { 
  Document, Folder, Files, DataAnalysis, 
  Picture, Bell, VideoPlay, Collection 
} from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()

const activeMenu = computed(() => {
  return route.path
})

const handleMenuSelect = (index) => {
  router.push(index)
}

const goBack = () => {
  // 固定返回首页
  router.push('/')
}
</script>

<style scoped>
.app-container {
  display: flex;
  height: 100vh;
  background-color: #f5f5f5;
}

.sidebar {
  width: 250px;
  background: white;
  box-shadow: 2px 0 8px rgba(0,0,0,0.1);
}

.sidebar-title {
  padding: 20px;
  margin: 0;
  border-bottom: 1px solid #eee;
  color: #333;
}

.sidebar-menu {
  border: none;
}

.main-content {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
}
</style>