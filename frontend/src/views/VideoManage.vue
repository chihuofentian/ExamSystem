<template>
  <div class="video-manage-container">
    <div class="search-bar">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-input
            v-model="searchForm.keyword"
            placeholder="Search video title or description"
            clearable
            @input="handleSearch"
          >
            <template #prefix
              ><el-icon><Search /></el-icon
            ></template>
          </el-input>
        </el-col>
        <el-col :span="4">
          <el-select
            v-model="searchForm.status"
            placeholder="Select status"
            clearable
            @change="handleSearch"
          >
            <el-option label="Pending Review" :value="0" />
            <el-option label="Published" :value="1" />
            <el-option label="Rejected" :value="2" />
            <el-option label="Offline" :value="3" />
          </el-select>
        </el-col>
        <el-col :span="4">
          <el-select
            v-model="searchForm.uploaderType"
            placeholder="Uploader type"
            clearable
            @change="handleSearch"
          >
            <el-option label="User Submission" :value="1" />
            <el-option label="Admin Upload" :value="2" />
          </el-select>
        </el-col>
        <el-col :span="4">
          <el-select
            v-model="searchForm.categoryId"
            placeholder="Select category"
            clearable
            @change="handleSearch"
          >
            <el-option
              v-for="category in categories"
              :key="category.id"
              :label="category.name"
              :value="category.id"
            />
          </el-select>
        </el-col>
        <el-col :span="6">
          <el-button type="primary" @click="handleSearch" icon="Search"
            >Search</el-button
          >
          <el-button @click="resetSearch" icon="Refresh">Reset</el-button>
          <el-button type="success" @click="showUploadDialog" icon="Plus"
            >Upload Video</el-button
          >
        </el-col>
      </el-row>
    </div>

    <div class="video-list">
      <el-table :data="videoList" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column label="Cover" width="120">
          <template #default="scope">
            <el-image
              :src="scope.row.coverUrl"
              :preview-src-list="[scope.row.coverUrl]"
              fit="cover"
              style="width: 80px; height: 45px; border-radius: 4px"
              :preview-teleported="true"
            >
              <template #error
                ><div class="image-slot">
                  <el-icon><Picture /></el-icon></div
              ></template>
            </el-image>
          </template>
        </el-table-column>
        <el-table-column
          prop="title"
          label="Title"
          min-width="200"
          show-overflow-tooltip
        />
        <el-table-column prop="categoryName" label="Category" width="120" />
        <el-table-column prop="uploaderName" label="Uploader" width="120" />
        <el-table-column label="Upload Type" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.uploaderType === 2 ? 'success' : 'info'">{{
              scope.row.uploaderType === 2 ? "Admin" : "User Submission"
            }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="Status" width="100">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.status)">{{
              getStatusText(scope.row.status)
            }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="viewCount" label="View Count" width="100" />
        <el-table-column prop="likeCount" label="Like Count" width="80" />
        <el-table-column prop="createdAt" label="Creation Time" width="180" />
        <el-table-column label="Actions" width="300" fixed="right">
          <template #default="scope">
            <el-button
              size="small"
              @click="previewVideo(scope.row)"
              icon="VideoPlay"
              >Preview</el-button
            >
            <el-button size="small" @click="editVideo(scope.row)" icon="Edit"
              >Edit</el-button
            >
            <el-button
              v-if="scope.row.status === 0"
              size="small"
              type="success"
              @click="auditVideoAction(scope.row, 1)"
              icon="Check"
              >Approve</el-button
            >
            <el-button
              v-if="scope.row.status === 0"
              size="small"
              type="warning"
              @click="showRejectDialog(scope.row)"
              icon="Close"
              >Reject</el-button
            >
            <el-button
              v-if="scope.row.status === 1"
              size="small"
              type="warning"
              @click="offlineVideoAction(scope.row)"
              icon="Bottom"
              >Take Offline</el-button
            >
            <el-button
              v-if="scope.row.status === 3"
              size="small"
              type="success"
              @click="onlineVideoAction(scope.row)"
              icon="Top"
              >Put Online</el-button
            >
            <el-button
              size="small"
              type="danger"
              @click="deleteVideoAction(scope.row)"
              icon="Delete"
              >Delete</el-button
            >
          </template>
        </el-table-column>
      </el-table>
      <div class="pagination">
        <el-pagination
          v-model:current-page="pagination.current"
          v-model:page-size="pagination.size"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>

    <el-dialog
      v-model="uploadDialogVisible"
      title="Upload Video"
      width="800px"
      :close-on-click-modal="false"
    >
      <el-form
        :model="uploadForm"
        :rules="uploadRules"
        ref="uploadFormRef"
        label-width="100px"
      >
        <el-form-item label="Video Title" prop="title"
          ><el-input
            v-model="uploadForm.title"
            placeholder="Please enter video title"
        /></el-form-item>
        <el-form-item label="Video Description" prop="description"
          ><el-input
            v-model="uploadForm.description"
            type="textarea"
            :rows="3"
            placeholder="Please enter video description"
        /></el-form-item>
        <el-form-item label="Video Category" prop="categoryId">
          <el-cascader
            v-model="categoryPath"
            :options="categoryTree"
            :props="cascaderProps"
            placeholder="Please select first-level category, then second-level category"
            style="width: 100%"
            @change="handleCategoryChange"
            clearable
          />
        </el-form-item>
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
                style="margin-right: 8px; margin-bottom: 8px"
                >{{ tag }}</el-tag
              >
            </div>
          </div>
        </el-form-item>
        <el-form-item label="Uploader Name" prop="uploaderName"
          ><el-input
            v-model="uploadForm.uploaderName"
            placeholder="Please enter uploader name"
        /></el-form-item>
        <el-form-item label="Video Duration" prop="duration">
          <div class="duration-input-wrapper">
            <el-input-number
              v-model="uploadForm.duration"
              :min="1"
              placeholder="e.g.: 300"
              style="width: 200px"
            />
            <span class="duration-unit">seconds</span>
            <div class="duration-tips">
              <el-text type="info" size="small"
                >Please enter video duration (seconds), e.g.: 5 minutes = 300
                seconds, 1 hour = 3600 seconds</el-text
              >
            </div>
          </div>
        </el-form-item>
        <el-form-item label="Video File" prop="videoFile">
          <el-upload
            ref="videoUploadRef"
            :auto-upload="false"
            :limit="1"
            :on-change="handleVideoFileChange"
            accept="video/*"
            drag
          >
            <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
            <div class="el-upload__text">
              Drag video file here, or <em>click to upload</em>
            </div>
            <template #tip
              ><div class="el-upload__tip">
                Supports MP4, AVI, MOV formats, file size no more than 500MB
              </div></template
            >
          </el-upload>
        </el-form-item>
        <el-form-item label="Cover Image">
          <el-upload
            ref="coverUploadRef"
            :auto-upload="false"
            :limit="1"
            :on-change="handleCoverFileChange"
            accept="image/*"
            list-type="picture-card"
          >
            <el-icon><Plus /></el-icon>
            <template #tip
              ><div class="el-upload__tip">
                Supports JPG, PNG formats, recommended ratio 16:9, file size no
                more than 2MB
              </div></template
            >
          </el-upload>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="uploadDialogVisible = false">Cancel</el-button>
        <el-button type="primary" @click="handleUpload" :loading="uploading"
          >Confirm Upload</el-button
        >
      </template>
    </el-dialog>

    <el-dialog
      v-model="previewDialogVisible"
      :title="currentPreviewVideo.title"
      width="900px"
    >
      <div class="video-preview" v-if="currentPreviewVideo.fileUrl">
        <video
          :src="currentPreviewVideo.fileUrl"
          controls
          style="width: 100%; max-height: 500px"
        />
        <div class="video-info">
          <p>
            <strong>Description:</strong> {{ currentPreviewVideo.description }}
          </p>
          <p>
            <strong>Category:</strong> {{ currentPreviewVideo.categoryName }}
          </p>
          <p><strong>Tags:</strong> {{ currentPreviewVideo.tags }}</p>
          <p>
            <strong>Uploader:</strong> {{ currentPreviewVideo.uploaderName }}
          </p>
          <p>
            <strong>View Count:</strong> {{ currentPreviewVideo.viewCount }}
          </p>
          <p>
            <strong>Like Count:</strong> {{ currentPreviewVideo.likeCount }}
          </p>
        </div>
      </div>
    </el-dialog>

    <el-dialog
      v-model="rejectDialogVisible"
      title="Reject Review"
      width="500px"
    >
      <el-form
        :model="rejectForm"
        :rules="rejectRules"
        ref="rejectFormRef"
        label-width="100px"
      >
        <el-form-item label="Rejection Reason" prop="reason"
          ><el-input
            v-model="rejectForm.reason"
            type="textarea"
            :rows="4"
            placeholder="Please enter rejection reason"
        /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="rejectDialogVisible = false">Cancel</el-button>
        <el-button type="danger" @click="handleReject" :loading="rejecting"
          >Confirm Rejection</el-button
        >
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import {
  Search,
  Refresh,
  Edit,
  Delete,
  Plus,
  VideoPlay,
  Check,
  Close,
  Bottom,
  UploadFilled,
  Picture,
} from "@element-plus/icons-vue";
import {
  getVideosForAdmin,
  uploadVideoByAdmin,
  auditVideo,
  offlineVideo,
  onlineVideo,
  deleteVideo,
} from "../api/video";
import { getVideoCategories, getVideoCategoryTree } from "../api/videoCategory";

const searchForm = reactive({
  keyword: "",
  status: "",
  uploaderType: "",
  categoryId: "",
});
const videoList = ref([]);
const loading = ref(false);
const pagination = reactive({ current: 1, size: 10, total: 0 });
const categories = ref([]);
const categoryTree = ref([]);
const categoryPath = ref([]);
const uploadDialogVisible = ref(false);
const uploading = ref(false);
const uploadFormRef = ref();
const videoUploadRef = ref();
const coverUploadRef = ref();
const uploadForm = reactive({
  title: "",
  description: "",
  categoryId: "",
  tags: "",
  uploaderName: "",
  duration: null,
  videoFile: null,
  coverFile: null,
});
const uploadRules = {
  title: [
    { required: true, message: "Please enter video title", trigger: "blur" },
  ],
  categoryId: [
    { required: true, message: "Please select category", trigger: "change" },
  ],
  uploaderName: [
    { required: true, message: "Please enter uploader name", trigger: "blur" },
  ],
  videoFile: [
    { required: true, message: "Please upload video file", trigger: "change" },
  ],
};
const previewDialogVisible = ref(false);
const currentPreviewVideo = ref({});
const rejectDialogVisible = ref(false);
const rejecting = ref(false);
const rejectFormRef = ref();
const currentRejectVideo = ref({});
const rejectForm = reactive({ reason: "" });
const rejectRules = {
  reason: [
    {
      required: true,
      message: "Please enter rejection reason",
      trigger: "blur",
    },
  ],
};

const getStatusType = (status) =>
  ({ 0: "warning", 1: "success", 2: "danger", 3: "info" }[status] || "info");
const getStatusText = (status) =>
  ({ 0: "Pending Review", 1: "Published", 2: "Rejected", 3: "Offline" }[
    status
  ] || "Unknown");

const getVideoList = async () => {
  loading.value = true;
  try {
    const res = await getVideosForAdmin({
      page: pagination.current,
      size: pagination.size,
      ...searchForm,
    });
    videoList.value = res.data.records;
    pagination.total = res.data.total;
  } catch (error) {
    console.error("获取视频列表失败：", error);
  } finally {
    loading.value = false;
  }
};

const getCategoryList = async () => {
  try {
    const res = await getVideoCategories();
    categories.value = res.data;
    const treeRes = await getVideoCategoryTree();
    categoryTree.value = treeRes.data || [];
  } catch (error) {
    console.error("获取分类列表失败：", error);
  }
};

const handleSearch = () => {
  pagination.current = 1;
  getVideoList();
};
const resetSearch = () => {
  Object.assign(searchForm, {
    keyword: "",
    status: "",
    uploaderType: "",
    categoryId: "",
  });
  handleSearch();
};
const handleSizeChange = (size) => {
  pagination.size = size;
  getVideoList();
};
const handleCurrentChange = (current) => {
  pagination.current = current;
  getVideoList();
};
const showUploadDialog = () => {
  uploadDialogVisible.value = true;
};

const handleVideoFileChange = (file) => {
  uploadForm.videoFile = file.raw;
  const url = URL.createObjectURL(file.raw);
  const video = document.createElement("video");
  video.preload = "metadata";
  video.src = url;
  video.onloadedmetadata = () => {
    const duration = Math.ceil(video.duration);
    if (duration) uploadForm.duration = duration;
    URL.revokeObjectURL(url);
  };
  video.onerror = () => {
    uploadForm.duration = null;
    URL.revokeObjectURL(url);
  };
};

const handleCoverFileChange = (file) => {
  uploadForm.coverFile = file.raw;
};

const handleUpload = async () => {
  if (!uploadFormRef.value) return;
  await uploadFormRef.value.validate(async (valid) => {
    if (valid) {
      uploading.value = true;
      try {
        const formData = new FormData();
        Object.keys(uploadForm).forEach((key) =>
          formData.append(key, uploadForm[key])
        );
        await uploadVideoByAdmin(formData);
        ElMessage.success("Video uploaded successfully");
        uploadDialogVisible.value = false;
        resetUploadForm();
        getVideoList();
      } catch (error) {
        console.error("视频上传失败：", error);
      } finally {
        uploading.value = false;
      }
    }
  });
};

const resetUploadForm = () => {
  Object.assign(uploadForm, {
    title: "",
    description: "",
    categoryId: "",
    tags: "",
    uploaderName: "",
    duration: null,
    videoFile: null,
    coverFile: null,
  });
  categoryPath.value = [];
  tagList.value = [];
  currentTag.value = "";
  if (videoUploadRef.value) videoUploadRef.value.clearFiles();
  if (coverUploadRef.value) coverUploadRef.value.clearFiles();
};

const previewVideo = (video) => {
  currentPreviewVideo.value = video;
  previewDialogVisible.value = true;
};
const editVideo = (video) => {
  ElMessage.info("Edit function is under development...");
};

const auditVideoAction = async (video, status) => {
  try {
    await auditVideo(video.id, status);
    ElMessage.success(status === 1 ? "Audit approved" : "Audit rejected");
    getVideoList();
  } catch (error) {
    console.error("审核失败：", error);
  }
};

const showRejectDialog = (video) => {
  currentRejectVideo.value = video;
  rejectDialogVisible.value = true;
};

const handleReject = async () => {
  if (!rejectFormRef.value) return;
  await rejectFormRef.value.validate(async (valid) => {
    if (valid) {
      rejecting.value = true;
      try {
        await auditVideo(currentRejectVideo.value.id, 2, rejectForm.reason);
        ElMessage.success("Video rejected successfully");
        rejectDialogVisible.value = false;
        rejectForm.reason = "";
        getVideoList();
      } catch (error) {
        console.error("拒绝失败：", error);
      } finally {
        rejecting.value = false;
      }
    }
  });
};

const offlineVideoAction = async (video) => {
  try {
    await ElMessageBox.confirm(
      "Are you sure to take this video offline?",
      "Prompt",
      {
        confirmButtonText: "Confirm",
        cancelButtonText: "Cancel",
        type: "warning",
      }
    );
    await offlineVideo(video.id);
    ElMessage.success("Video taken offline successfully");
    getVideoList();
  } catch (error) {
    if (error !== "cancel") console.error("下架失败：", error);
  }
};

const onlineVideoAction = async (video) => {
  try {
    await ElMessageBox.confirm(
      'Are you sure to put this video online again?', 
      'Prompt', 
      { confirmButtonText: 'Confirm', cancelButtonText: 'Cancel', type: 'success' }
    )
    // 调用上架接口
    await onlineVideo(video.id) 
    ElMessage.success('Video put online successfully')
    getVideoList()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('Failed to put video online')
      console.error('上架失败：', error)
    }
  } finally {
    videoStatusLoading.value[video.id] = false // 结束加载
  }
}

const deleteVideoAction = async (video) => {
  try {
    await ElMessageBox.confirm(
      "Are you sure to delete this video? It cannot be recovered after deletion!",
      "Prompt",
      {
        confirmButtonText: "Confirm",
        cancelButtonText: "Cancel",
        type: "warning",
      }
    );
    await deleteVideo(video.id);
    ElMessage.success("Video deleted successfully");
    getVideoList();
  } catch (error) {
    if (error !== "cancel") console.error("删除失败：", error);
  }
};

const cascaderProps = {
  value: "id",
  label: "name",
  children: "children",
  emitPath: false,
  checkStrictly: true,
};
const handleCategoryChange = (value) => {
  uploadForm.categoryId = value;
};

const currentTag = ref("");
const tagList = ref([]);

const addTag = () => {
  const tag = currentTag.value.trim();
  if (tag && !tagList.value.includes(tag) && tagList.value.length < 5) {
    tagList.value.push(tag);
    uploadForm.tags = tagList.value.join(",");
    currentTag.value = "";
  }
};

const removeTag = (tag) => {
  const index = tagList.value.indexOf(tag);
  if (index > -1) {
    tagList.value.splice(index, 1);
    uploadForm.tags = tagList.value.join(",");
  }
};

onMounted(() => {
  getCategoryList();
  getVideoList();
});
</script>

<style scoped>
.video-manage-container {
  padding: 20px;
}
.search-bar {
  margin-bottom: 20px;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 8px;
}
.video-list {
  background: white;
  border-radius: 8px;
  padding: 20px;
}
.pagination {
  margin-top: 20px;
  text-align: right;
}
.image-slot {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 100%;
  background: #f5f7fa;
  color: #909399;
}
.video-preview {
  text-align: center;
}
.video-info {
  margin-top: 20px;
  text-align: left;
}
.video-info p {
  margin: 8px 0;
  color: #606266;
}
.duration-input-wrapper {
  display: flex;
  align-items: center;
}
.duration-unit {
  margin-left: 10px;
  margin-right: 10px;
}
.duration-tips {
  margin-top: 5px;
}
.tags-input-section {
  display: flex;
  align-items: center;
}
.tags-display {
  margin-left: 10px;
}
</style>