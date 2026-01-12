import { createRouter, createWebHistory } from 'vue-router'

// 路由配置
const routes = [
  {
    path: '/',
    redirect: '/login'
  },
  {
    path: '/login',
    component: () => import('../views/Login.vue'),
    hidden: true
  },
  {
    path: '/home',
    name: 'Home',
    component: () => import('../views/Home.vue'),
    meta: { title: 'Home' }
  },
  {
    path: '/admin',
    name: 'AdminLayout',
    component: () => import('../views/AdminLayout.vue'),
    redirect: '/admin/welcome',
    children: [
      {
        path: 'welcome',
        name: 'Welcome',
        component: () => import('../views/Welcome.vue'),
        meta: { title: 'Welcome' }
      },
      {
        path: 'question-manage',
        name: 'QuestionManage',
        component: () => import('../views/QuestionManage.vue'),
        meta: { title: 'Question Management' }
      },
      {
        path: 'category-manage',
        name: 'CategoryManage',
        component: () => import('../views/CategoryManage.vue'),
        meta: { title: 'Category Management' }
      },
      {
        path: 'paper-manage',
        name: 'PaperManage',
        component: () => import('../views/PaperManage.vue'),
        meta: { title: 'Exam Paper Management' }
      },
      {
        path: 'score-manage',
        name: 'ScoreManage',
        component: () => import('../views/ScoreManage.vue'),
        meta: { title: 'Score Management' }
      },
      {
        path: 'banner-manage',
        name: 'BannerManage',
        component: () => import('../views/BannerManage.vue'),
        meta: { title: 'Banner Management' }
      },
      {
        path: 'notice-manage',
        name: 'NoticeManage',
        component: () => import('../views/NoticeManage.vue'),
        meta: { title: 'Notice Management' }
      },
      {
        path: 'video-manage',
        name: 'VideoManage',
        component: () => import('../views/VideoManage.vue'),
        meta: { title: 'Video Management' }
      },
      {
        path: 'video-category-manage',
        name: 'VideoCategoryManage',
        component: () => import('../views/VideoCategoryManage.vue'),
        meta: { title: 'Video Category Management' }
      },
      {
        path: 'paper-create',
        name: 'PaperCreate',
        component: () => import('../views/PaperCreate.vue'),
        meta: { title: 'Create New Exam Paper' }
      }
    ]
  },
  {
    path: '/exam/list',
    name: 'PaperListForExam',
    component: () => import('../views/PaperListForExam.vue'),
    meta: { title: 'Select Exam' }
  },
  {
    path: '/exam/start/:paperId',
    name: 'ExamStart',
    component: () => import('../views/ExamStart.vue'),
    meta: { title: 'Start Exam' }
  },
  {
    path: '/exam/:id',
    name: 'Exam',
    component: () => import('../views/Exam.vue'),
    meta: { title: 'Online Exam' }
  },
  {
    path: '/exam-result',
    name: 'ExamResult',
    component: () => import('../views/ExamResult.vue'),
    meta: { title: 'Exam Result' }
  },
  {
    path: '/exam-result/:id',
    name: 'ExamResultById',
    component: () => import('../views/ExamResult.vue'),
    meta: { title: 'Exam Result' }
  },
  {
    path: '/exam-ranking',
    name: 'ExamRanking',
    component: () => import('../views/ExamRanking.vue'),
    meta: { title: 'Exam Ranking' }
  },
  {
    path: '/practice',
    name: 'Practice',
    component: () => import('../views/Practice.vue'),
    meta: { title: 'Practice Questions' }
  },
  // 3分钟技术短视频相关路由
  {
    path: '/videos',
    name: 'VideoList',
    component: () => import('../views/VideoList.vue'),
    meta: { title: '3-Min Tech Short Videos' }
  },
  {
    path: '/videos/:id',
    name: 'VideoDetail',
    component: () => import('../views/VideoDetail.vue'),
    meta: { title: '3-Min Tech Short Videos' }
  },
  // 兼容 /video/:id 旧路径，重定向到 /videos/:id
  {
    path: '/video/:id',
    redirect: to => `/videos/${to.params.id}`
  }
]

// 创建路由实例
const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫
router.beforeEach((to, from, next) => {
  // 设置页面标题
  if (to.meta.title) {
    document.title = to.meta.title + ' - Intelligent Learning Platform'
  }
  
  // 防止从考试结果页面返回到考试页面的逻辑
  if (from.path && from.path.includes('/exam-result/') && to.path && to.path.includes('/exam/')) {
    // 如果用户试图从结果页面返回到考试页面
    console.log('Detected attempt to return to exam page from result page')
    
    // 检查目标考试ID和来源结果页面ID是否相同
    const fromExamId = from.params.id
    const toExamId = to.params.id
    
    if (fromExamId === toExamId) {
      // 如果是同一个考试，阻止返回并重定向到考试列表
      console.log('Prevent return to completed exam, redirecting to exam list')
      next('/exam/list')
      return
    }
  }
  
  // 如果是访问考试页面，我们不能在这里检查考试状态（因为需要API调用）
  // 这个检查已经在Exam.vue的getExamData函数中处理了
  
  next()
})

// 路由后置守卫 - 设置页面标题  // 每次路由切换后设置页面标题
router.afterEach((to) => {
  document.title = to.meta.title + ' - Intelligent Learning Platform'  // 更改标题后缀
})

export default router 