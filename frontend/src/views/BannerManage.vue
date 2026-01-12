<template>
  <div class="banner-manage-container">
    <div class="action-bar">
      <el-button type="primary" @click="showAddDialog" icon="Plus"
        >Add Banner</el-button
      >
      <el-button @click="getBannerList" icon="Refresh">Refresh List</el-button>
    </div>

    <div class="banner-list">
      <el-table :data="bannerList" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column label="Preview Image" width="120">
          <template #default="scope">
            <el-image
              :src="scope.row.imageUrl"
              :preview-src-list="[scope.row.imageUrl]"
              fit="cover"
              style="width: 80px; height: 45px; border-radius: 4px"
              :preview-teleported="true"
            />
          </template>
        </el-table-column>
        <el-table-column prop="title" label="Title" min-width="150" />
        <el-table-column
          prop="description"
          label="Description"
          min-width="200"
          show-overflow-tooltip
        />
        <el-table-column
          prop="linkUrl"
          label="Redirect Link"
          min-width="150"
          show-overflow-tooltip
        />
        <el-table-column prop="sortOrder" label="Sort Order" width="80" />
        <el-table-column label="Status" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.isActive ? 'success' : 'danger'">{{
              scope.row.isActive ? "Enabled" : "Disabled"
            }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="Creation Time" width="180" />
        <el-table-column label="Operations" width="200" fixed="right">
          <template #default="scope">
            <el-button size="small" @click="editBanner(scope.row)" icon="Edit"
              >Edit</el-button
            >
            <el-button
              size="small"
              :type="scope.row.isActive ? 'warning' : 'success'"
              @click="toggleBannerStatus(scope.row)"
              icon="Switch"
              >{{ scope.row.isActive ? "Disable" : "Enable" }}</el-button
            >
            <el-button
              size="small"
              type="danger"
              @click="deleteBanner(scope.row)"
              icon="Delete"
              >Delete</el-button
            >
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form
        :model="bannerForm"
        :rules="bannerRules"
        ref="bannerFormRef"
        label-width="100px"
      >
        <el-form-item label="Title" prop="title">
          <el-input
            v-model="bannerForm.title"
            placeholder="Please enter banner title"
          />
        </el-form-item>
        <el-form-item label="Description" prop="description">
          <el-input
            v-model="bannerForm.description"
            type="textarea"
            :rows="3"
            placeholder="Please enter banner description"
          />
        </el-form-item>
        <el-form-item label="Image" prop="imageUrl">
          <el-radio-group
            v-model="imageInputType"
            @change="handleImageInputTypeChange"
            style="margin-bottom: 10px"
          >
            <el-radio label="upload">Upload Image to Server</el-radio>
            <el-radio label="url">Enter External Image URL</el-radio>
          </el-radio-group>
          <div v-if="imageInputType === 'upload'">
            <el-upload
              ref="uploadRef"
              :action="uploadAction"
              :headers="uploadHeaders"
              :show-file-list="false"
              :on-success="handleUploadSuccess"
              :on-error="handleUploadError"
              :before-upload="beforeUpload"
              accept="image/*"
              :loading="uploadLoading"
            >
              <el-button type="primary" :loading="uploadLoading"
                ><el-icon><Upload /></el-icon
                >{{
                  uploadLoading ? "Uploading..." : "Select Image File"
                }}</el-button
              >
            </el-upload>
            <div class="upload-tips">
              <p>Supports JPG, PNG, GIF formats, file size no more than 5MB</p>
            </div>
          </div>
          <div v-if="imageInputType === 'url'">
            <el-input
              v-model="bannerForm.imageUrl"
              placeholder="Please enter image URL (supports external images)"
              style="margin-bottom: 10px"
            />
            <div class="url-tips">
              <p>
                You can enter image URLs from other websites, e.g.:
                https://example.com/image.jpg
              </p>
            </div>
          </div>
          <div v-if="bannerForm.imageUrl" class="preview-image">
            <el-image
              :src="bannerForm.imageUrl"
              fit="cover"
              style="
                width: 200px;
                height: 112px;
                border-radius: 4px;
                margin-top: 10px;
              "
              :preview-src-list="[bannerForm.imageUrl]"
              :preview-teleported="true"
            />
            <div style="margin-top: 5px; font-size: 12px; color: #999">
              Click image to preview
            </div>
          </div>
        </el-form-item>
        <el-form-item label="Redirect Link">
          <el-input
            v-model="bannerForm.linkUrl"
            placeholder="Please enter redirect link (optional)"
          />
          <div class="link-tips">
            <p><strong>Supported link formats:</strong></p>
            <p>• External website: https://www.baidu.com</p>
            <p>• Internal page: /practice or /exam/list</p>
            <p>• Leave blank for no jump effect</p>
          </div>
        </el-form-item>
        <el-form-item label="Sort Order">
          <el-input-number
            v-model="bannerForm.sortOrder"
            :min="0"
            :max="999"
            placeholder="Smaller numbers come first"
          />
        </el-form-item>
        <el-form-item label="Status">
          <el-switch
            v-model="bannerForm.isActive"
            active-text="Enabled"
            inactive-text="Disabled"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">Cancel</el-button>
        <el-button type="primary" @click="submitBanner" :loading="submitLoading"
          >Confirm</el-button
        >
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import {
  Upload,
  Plus,
  Refresh,
  Edit,
  Switch,
  Delete,
} from "@element-plus/icons-vue";
import request from "../utils/request";

const loading = ref(false);
const bannerList = ref([]);
const dialogVisible = ref(false);
const dialogTitle = ref("");
const submitLoading = ref(false);
const bannerFormRef = ref();
const imageInputType = ref("upload");
const uploadRef = ref();
const uploadLoading = ref(false);

const uploadAction = ref("http://localhost:8080/api/banners/upload-image");
const uploadHeaders = ref({});

const bannerForm = reactive({
  id: null,
  title: "",
  description: "",
  imageUrl: "",
  linkUrl: "",
  sortOrder: 0,
  isActive: true,
});

const bannerRules = {
  title: [
    { required: true, message: "Please enter banner title", trigger: "blur" },
  ],
  imageUrl: [
    {
      required: true,
      message: "Please select image or enter image URL",
      trigger: "blur",
    },
  ],
};

const getBannerList = async () => {
  loading.value = true;
  try {
    const res = await request.get("/api/banners/list");
    bannerList.value = res.data || [];
  } catch (error) {
    ElMessage.error("Failed to get banner list");
  } finally {
    loading.value = false;
  }
};

const showAddDialog = () => {
  resetForm();
  dialogTitle.value = "Add Banner";
  dialogVisible.value = true;
};
const editBanner = (banner) => {
  Object.assign(bannerForm, banner);
  dialogTitle.value = "Edit Banner";
  dialogVisible.value = true;
};

const resetForm = () => {
  Object.assign(bannerForm, {
    id: null,
    title: "",
    description: "",
    imageUrl: "",
    linkUrl: "",
    sortOrder: 0,
    isActive: true,
  });
  imageInputType.value = "upload";
  if (bannerFormRef.value) bannerFormRef.value.resetFields();
};

const submitBanner = async () => {
  if (!bannerFormRef.value) return;
  try {
    await bannerFormRef.value.validate();
    submitLoading.value = true;
    const isEdit = bannerForm.id !== null;
    const url = isEdit ? "/api/banners/update" : "/api/banners/add";
    const method = isEdit ? "put" : "post";
    await request[method](url, bannerForm);
    ElMessage.success(
      isEdit ? "Banner updated successfully" : "Banner added successfully"
    );
    dialogVisible.value = false;
    await getBannerList();
  } catch (error) {
    ElMessage.error("Operation failed, please try again");
  } finally {
    submitLoading.value = false;
  }
};

const toggleBannerStatus = async (banner) => {
  try {
    const newStatus = !banner.isActive;
    await request.put(`/api/banners/toggle/${banner.id}?isActive=${newStatus}`);
    banner.isActive = newStatus;
    ElMessage.success(`Banner has been ${newStatus ? "enabled" : "disabled"}`);
  } catch (error) {
    ElMessage.error("Operation failed");
  }
};

const deleteBanner = async (banner) => {
  try {
    await ElMessageBox.confirm(
      `Are you sure to delete the banner "${banner.title}"?`,
      "Confirm Deletion",
      {
        confirmButtonText: "Confirm",
        cancelButtonText: "Cancel",
        type: "warning",
      }
    );
    await request.delete(`/api/banners/delete/${banner.id}`);
    ElMessage.success("Deleted successfully");
    await getBannerList();
  } catch (error) {
    if (error !== "cancel") ElMessage.error("Deletion failed");
  }
};

const handleImageInputTypeChange = () => {
  bannerForm.imageUrl = "";
};

const beforeUpload = (file) => {
  const isImage = file.type.startsWith("image/");
  if (!isImage) {
    ElMessage.error("Only image files are allowed!");
    return false;
  }
  const isLt5M = file.size / 1024 / 1024 < 5;
  if (!isLt5M) {
    ElMessage.error("Image size cannot exceed 5MB!");
    return false;
  }
  uploadLoading.value = true;
  return true;
};

const handleUploadSuccess = (response, file) => {
  uploadLoading.value = false;
  if (response.code === 200) {
    bannerForm.imageUrl = response.data;
    ElMessage.success("Image uploaded successfully!");
  } else {
    ElMessage.error(response.message || "Image upload failed!");
  }
};

const handleUploadError = (error, file) => {
  uploadLoading.value = false;
  ElMessage.error("Image upload failed, please try again!");
};

onMounted(() => getBannerList());
</script>

<style scoped>
.banner-manage-container {
  padding: 20px;
}
.action-bar {
  margin-bottom: 20px;
}
.banner-list {
  background: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}
.preview-image {
  margin-top: 10px;
  text-align: center;
  padding: 10px;
  background: #fafafa;
  border-radius: 8px;
  border: 1px dashed #d9d9d9;
}
.upload-tips,
.url-tips {
  margin-top: 8px;
  font-size: 12px;
  color: #999;
  line-height: 1.4;
}
.link-tips {
  margin-top: 8px;
  font-size: 12px;
  color: #666;
  line-height: 1.5;
  background: #f0f9ff;
  border: 1px solid #bfdbfe;
  border-radius: 6px;
  padding: 12px;
}
.link-tips p {
  margin: 0 0 4px 0;
}
.link-tips p:last-child {
  margin-bottom: 0;
}
.link-tips strong {
  color: #1d4ed8;
}
</style>