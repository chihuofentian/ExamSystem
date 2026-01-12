<template>
  <div class="video-submit-form">
    <!-- 短视频投稿说明 -->
    <div class="short-video-tip">
      <el-alert
        title="Only short videos within 3 minutes are supported, with file size no more than 150M. It is recommended to use horizontal screen with 16:9 ratio, and the content should be concise and interesting."
        type="info"
        show-icon
        :closable="false"
        style="margin-bottom: 18px;"
      />
    </div>
    <el-form 
      ref="formRef" 
      :model="form" 
      :rules="rules" 
      label-width="100px"
      @submit.prevent
    >
      <!-- 视频标题 -->
      <el-form-item label="Video Title" prop="title">
        <el-input
          v-model="form.title"
          placeholder="Please enter video title (within 20 characters recommended)"
          maxlength="50"
          show-word-limit
        />
      </el-form-item>

      <!-- 视频描述 -->
      <el-form-item label="Video Description" prop="description">
        <el-input
          v-model="form.description"
          type="textarea"
          :rows="4"
          placeholder="Please briefly describe the video content to help viewers better understand the video theme"
          maxlength="500"
          show-word-limit
        />
      </el-form-item>

      <!-- 视频分类 -->
      <el-form-item label="Video Category" prop="categoryId">
        <el-cascader
          v-model="categoryPath"
          :options="categoryOptions"
          :props="cascaderProps"
          placeholder="Please select video category"
          style="width: 100%"
          @change="handleCategoryChange"
        />
      </el-form-item>

      <!-- 上传者姓名 -->
      <el-form-item label="Uploader" prop="uploaderName">
        <el-input
          v-model="form.uploaderName"
          placeholder="Please enter your name or nickname"
          maxlength="20"
        />
      </el-form-item>

      <!-- 视频标签 -->
      <el-form-item label="Video Tags" prop="tags">
        <div class="tags-input-section">
          <el-input
            v-model="currentTag"
            placeholder="Enter tag and press Enter to add (max 5 tags)"
            @keyup.enter="addTag"
            @blur="addTag"
            :disabled="tagList.length >= 5"
          />
          <div class="tags-display" v-if="tagList.length > 0">
            <el-tag
              v-for="tag in tagList"
              :key="tag"
              closable
              @close="removeTag(tag)"
              style="margin-right: 8px; margin-bottom: 8px;"
            >
              {{ tag }}
            </el-tag>
          </div>
        </div>
      </el-form-item>

      <!-- 视频文件上传 -->
      <el-form-item label="Video File" prop="videoFile" required>
        <el-upload
          ref="videoUploadRef"
          class="video-upload"
          :auto-upload="false"
          :show-file-list="true"
          :limit="1"
          :accept="'.mp4,.avi,.mov,.wmv,.flv,.webm'"
          :on-change="handleVideoChange"
          :on-remove="handleVideoRemove"
          :before-upload="beforeVideoUpload"
        >
          <el-button type="primary" icon="Upload">Select Video File</el-button>
          <template #tip>
            <div class="upload-tip">
              <p>Supported formats: MP4, AVI, MOV, WMV, FLV, WebM</p>
              <p>File size: No more than 150MB, duration no more than 3 minutes</p>
              <p>Recommended resolution: 1280x720 or 1920x1080</p>
            </div>
          </template>
        </el-upload>
      </el-form-item>

      <!-- 视频时长自动识别显示 -->
      <el-form-item label="Video Duration" prop="duration">
        <el-input
          v-model="form.duration"
          :disabled="durationAuto"
          placeholder="Automatically recognized, unit: seconds"
          style="width: 200px;"
        >
          <template #append>s</template>
        </el-input>
        <el-text v-if="durationAuto" type="info" size="small" style="margin-left:8px;">Automatically recognized</el-text>
        <el-text v-else type="warning" size="small" style="margin-left:8px;">Please fill in manually if recognition fails</el-text>
      </el-form-item>

      <!-- 封面图上传 -->
      <el-form-item label="Video Cover" prop="coverFile">
        <el-upload
          ref="coverUploadRef"
          class="cover-upload"
          :auto-upload="false"
          :show-file-list="false"
          :limit="1"
          :accept="'.jpg,.jpeg,.png,.gif'"
          :on-change="handleCoverChange"
          :before-upload="beforeCoverUpload"
        >
          <div class="cover-upload-area">
            <img v-if="coverPreview" :src="coverPreview" class="cover-preview" />
            <div v-else class="cover-placeholder">
              <el-icon class="upload-icon"><Plus /></el-icon>
              <div class="upload-text">Click to upload cover</div>
            </div>
          </div>
          <template #tip>
            <div class="upload-tip">
              <p>Supported formats: JPG, PNG, GIF</p>
              <p>Recommended size: 16:9 ratio, e.g., 1280x720</p>
              <p>File size: No more than 5MB</p>
            </div>
          </template>
        </el-upload>
      </el-form-item>

      <!-- 投稿协议 -->
      <el-form-item prop="agree">
        <el-checkbox v-model="form.agree">
          I have read and agree to the
          <el-button type="text" @click="showAgreement">《Video Submission Agreement》</el-button>
        </el-checkbox>
      </el-form-item>
    </el-form>

    <!-- 按钮区域 -->
    <div class="form-actions">
      <el-button @click="handleCancel">Cancel</el-button>
      <el-button type="primary" @click="handleSubmit" :loading="submitting">
        {{ submitting ? 'Submitting...' : 'Submit Submission' }}
      </el-button>
    </div>

    <!-- 投稿协议对话框 -->
    <el-dialog v-model="agreementVisible" title="Video Submission Agreement" width="600px">
      <div class="agreement-content">
        <h3>Video Submission Agreement</h3>
        <p>Welcome to submit video content to the Intelligent Learning Platform. Please read the following agreement terms carefully before submission:</p>
        
        <h4>1. Content Requirements</h4>
        <ul>
          <li>The submitted content must be original videos or videos with legal authorization</li>
          <li>Content should have educational value and conform to the theme of technical learning</li>
          <li>Shall not contain illegal, violent, pornographic, infringing or other inappropriate content</li>
          <li>Video quality should be clear, audio should be clear, and have a good viewing experience</li>
        </ul>
        
        <h4>2. Copyright Statement</h4>
        <ul>
          <li>The submitter guarantees to have the complete copyright of the video or obtained corresponding authorization</li>
          <li>The platform has the right to review and edit the submitted content</li>
          <li>Once the submitted content is adopted, the platform obtains the right to display and promote it</li>
        </ul>
        
        <h4>3. Review Mechanism</h4>
        <ul>
          <li>All submitted content must be reviewed by the platform before publication</li>
          <li>Review time is usually 1-3 working days</li>
          <li>The platform has the right to reject submitted content that does not meet the requirements</li>
        </ul>
        
        <h4>4. Other Terms</h4>
        <ul>
          <li>The submitter shall bear all legal liabilities arising from the content</li>
          <li>The platform has the right to modify the terms of this agreement at any time</li>
          <li>The platform reserves the final interpretation right of this agreement</li>
        </ul>
      </div>
      <template #footer>
        <el-button @click="agreementVisible = false">Close</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Upload } from '@element-plus/icons-vue'
import { submitVideo } from '../api/video'
import { getVideoCategoryTree } from '../api/videoCategory'

// 定义事件
const emit = defineEmits(['success', 'cancel'])

// 响应式数据
const formRef = ref()
const videoUploadRef = ref()
const coverUploadRef = ref()
const submitting = ref(false)
const agreementVisible = ref(false)
const categoryOptions = ref([])
const categoryPath = ref([])
const currentTag = ref('')
const tagList = ref([])
const coverPreview = ref('')
const durationAuto = ref(false) // 是否自动识别时长

// 表单数据
const form = reactive({
  title: '',
  description: '',
  categoryId: null,
  uploaderName: '',
  tags: '',
  videoFile: null,
  coverFile: null,
  duration: null, // 视频时长（秒）
  agree: false
})

// 级联选择器配置
const cascaderProps = {
  value: 'id',
  label: 'name',
  children: 'children',
  emitPath: false,
  checkStrictly: true
}

// 表单验证规则
const rules = {
  title: [
    { required: true, message: 'Please enter video title', trigger: 'blur' },
    { min: 5, max: 50, message: 'Title length should be between 5 and 50 characters', trigger: 'blur' }
  ],
  description: [
    { required: true, message: 'Please enter video description', trigger: 'blur' },
    { min: 10, max: 500, message: 'Description length should be between 10 and 500 characters', trigger: 'blur' }
  ],
  categoryId: [
    { required: true, message: 'Please select video category', trigger: 'change' }
  ],
  uploaderName: [
    { required: true, message: 'Please enter uploader name', trigger: 'blur' },
    { min: 2, max: 20, message: 'Name length should be between 2 and 20 characters', trigger: 'blur' }
  ],
  duration: [
    { required: true, message: 'Please fill in video duration', trigger: 'blur' },
    { type: 'number', min: 1, max: 180, message: 'Video duration should be between 1-180 seconds', trigger: 'blur' }
  ],
  agree: [
    { 
      validator: (rule, value, callback) => {
        if (!value) {
          callback(new Error('Please read and agree to the submission agreement'))
        } else {
          callback()
        }
      }, 
      trigger: 'change' 
    }
  ]
}

// 生命周期
onMounted(() => {
  loadCategories()
})

// 加载分类数据
const loadCategories = async () => {
  try {
    const res = await getVideoCategoryTree()
    categoryOptions.value = res.data || []
  } catch (error) {
    console.error('加载分类失败:', error)
    ElMessage.error('Failed to load categories')
  }
}

// 处理分类变化
const handleCategoryChange = (value) => {
  form.categoryId = value
}

// 添加标签
const addTag = () => {
  const tag = currentTag.value.trim()
  if (tag && !tagList.value.includes(tag) && tagList.value.length < 5) {
    tagList.value.push(tag)
    form.tags = tagList.value.join(',')
    currentTag.value = ''
  }
}

// 移除标签
const removeTag = (tag) => {
  const index = tagList.value.indexOf(tag)
  if (index > -1) {
    tagList.value.splice(index, 1)
    form.tags = tagList.value.join(',')
  }
}

// 处理视频文件变化
const handleVideoChange = (file, fileList) => {
  form.videoFile = file.raw // 赋值视频文件
  // 自动识别视频时长
  getVideoDuration(file.raw)
}

// 读取视频时长
function getVideoDuration(file) {
  // 创建URL对象
  const url = URL.createObjectURL(file)
  const video = document.createElement('video')
  video.preload = 'metadata'
  video.src = url
  video.onloadedmetadata = () => {
    // 读取时长（秒，向上取整）
    const duration = Math.ceil(video.duration)
    if (duration && duration <= 180) {
      form.duration = duration
      durationAuto.value = true
    } else {
      // 超过3分钟或无法识别
      form.duration = null
      durationAuto.value = false
      ElMessage.warning('Video duration exceeds 3 minutes or cannot be recognized, please select a compliant video or fill in the duration manually!')
    }
    URL.revokeObjectURL(url)
  }
  video.onerror = () => {
    form.duration = null
    durationAuto.value = false
    ElMessage.warning('Cannot recognize video duration, please fill in manually!')
    URL.revokeObjectURL(url)
  }
}

// 处理视频文件移除
const handleVideoRemove = () => {
  form.videoFile = null
}

// 视频文件上传前的检查
const beforeVideoUpload = (file) => {
  // 判断视频类型
  const isVideo = ['video/mp4', 'video/avi', 'video/quicktime', 'video/x-ms-wmv', 'video/x-flv', 'video/webm'].includes(file.type)
  // 判断大小是否小于150M
  const isLt150M = file.size / 1024 / 1024 < 150
  if (!isVideo) {
    ElMessage.error('Only video files are supported!')
    return false
  }
  if (!isLt150M) {
    ElMessage.error('Video file size cannot exceed 150MB!')
    return false
  }
  return false // 阻止自动上传
}

// 处理封面文件变化
const handleCoverChange = (file, fileList) => {
  form.coverFile = file.raw
  
  // 生成预览
  const reader = new FileReader()
  reader.onload = (e) => {
    coverPreview.value = e.target.result
  }
  reader.readAsDataURL(file.raw)
}

// 封面文件上传前的检查
const beforeCoverUpload = (file) => {
  const isImage = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'].includes(file.type)
  const isLt5M = file.size / 1024 / 1024 < 5

  if (!isImage) {
    ElMessage.error('Only image files are supported!')
    return false
  }
  if (!isLt5M) {
    ElMessage.error('Image file size cannot exceed 5MB!')
    return false
  }
  return false // 阻止自动上传
}

// 显示协议
const showAgreement = () => {
  agreementVisible.value = true
}

// 取消操作
const handleCancel = () => {
  emit('cancel')
}

// 提交表单
const handleSubmit = async () => {
  try {
    await formRef.value.validate()
    if (!form.videoFile) {
      ElMessage.error('Please select a video file')
      return
    }
    if (!form.duration) {
      ElMessage.error('Please fill in or recognize video duration')
      return
    }
    submitting.value = true
    const formData = new FormData()
    formData.append('title', form.title)
    formData.append('description', form.description)
    formData.append('categoryId', form.categoryId)
    formData.append('uploaderName', form.uploaderName)
    formData.append('tags', form.tags)
    formData.append('videoFile', form.videoFile)
    formData.append('duration', form.duration) // 加入时长
    if (form.coverFile) {
      formData.append('coverFile', form.coverFile)
    }
    const res = await submitVideo(formData)
    ElMessage.success('Video submitted successfully, please wait for review')
    emit('success', res.data)
  } catch (error) {
    console.error('投稿失败:', error)
    ElMessage.error(error.message || 'Submission failed, please try again')
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.video-submit-form {
  padding: 20px 0;
}

.tags-input-section {
  width: 100%;
}

.tags-display {
  margin-top: 12px;
}

.video-upload {
  width: 100%;
}

.cover-upload {
  width: 100%;
}

.cover-upload-area {
  width: 200px;
  height: 120px;
  border: 2px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: border-color 0.3s;
}

.cover-upload-area:hover {
  border-color: #409eff;
}

.cover-preview {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.cover-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #999;
}

.upload-icon {
  font-size: 24px;
  margin-bottom: 8px;
}

.upload-text {
  font-size: 14px;
}

.upload-tip {
  margin-top: 8px;
  font-size: 12px;
  color: #666;
  line-height: 1.4;
}

.upload-tip p {
  margin: 2px 0;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 30px;
  padding-top: 20px;
  border-top: 1px solid #ebeef5;
}

.agreement-content {
  max-height: 400px;
  overflow-y: auto;
  padding: 0 10px;
  line-height: 1.6;
}

.agreement-content h3 {
  color: #303133;
  margin-bottom: 16px;
}

.agreement-content h4 {
  color: #606266;
  margin: 16px 0 8px;
}

.agreement-content ul {
  margin: 8px 0 16px 20px;
}

.agreement-content li {
  margin-bottom: 4px;
  color: #666;
}

.short-video-tip {
  margin-bottom: 10px;
}
</style>