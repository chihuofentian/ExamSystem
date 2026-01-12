<template>
  <div class="notice-manage-container">
    <div class="action-bar">
      <el-button type="primary" @click="showAddDialog" icon="Plus"
        >Add Notice</el-button
      >
      <el-button @click="getNoticeList" icon="Refresh">Refresh List</el-button>
    </div>

    <div class="notice-list">
      <el-table :data="noticeList" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column
          prop="title"
          label="Title"
          min-width="200"
          show-overflow-tooltip
        />
        <el-table-column
          prop="content"
          label="Content"
          min-width="300"
          show-overflow-tooltip
        >
          <template #default="scope">
            <div class="content-preview">
              {{ scope.row.content.substring(0, 50)
              }}{{ scope.row.content.length > 50 ? "..." : "" }}
            </div>
          </template>
        </el-table-column>
        <el-table-column label="Type" width="100">
          <template #default="scope">
            <el-tag :type="getTypeTagColor(scope.row.type)">{{
              getTypeText(scope.row.type)
            }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="Priority" width="100">
          <template #default="scope">
            <el-tag :type="getPriorityTagColor(scope.row.priority)">{{
              getPriorityText(scope.row.priority)
            }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="Status" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.isActive ? 'success' : 'danger'">{{
              scope.row.isActive ? "Enabled" : "Disabled"
            }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="Create Time" width="180" />
        <el-table-column label="Operation" width="240" fixed="right">
          <template #default="scope">
            <el-button
              size="small"
              @click="viewNoticeDetail(scope.row)"
              icon="View"
              >View</el-button
            >
            <el-button size="small" @click="editNotice(scope.row)" icon="Edit"
              >Edit</el-button
            >
            <el-button
              size="small"
              :type="scope.row.isActive ? 'warning' : 'success'"
              @click="toggleStatus(scope.row)"
              icon="Switch"
              >{{ scope.row.isActive ? "Disable" : "Enable" }}</el-button
            >
            <el-button
              size="small"
              type="danger"
              @click="deleteNotice(scope.row)"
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
      width="700px"
      :close-on-click-modal="false"
    >
      <el-form
        :model="noticeForm"
        :rules="noticeRules"
        ref="noticeFormRef"
        label-width="100px"
      >
        <el-form-item label="Title" prop="title">
          <el-input
            v-model="noticeForm.title"
            placeholder="Please enter notice title"
          />
        </el-form-item>
        <el-form-item label="Content" prop="content">
          <el-input
            v-model="noticeForm.content"
            type="textarea"
            :rows="6"
            placeholder="Please enter notice content"
          />
        </el-form-item>
        <el-form-item label="Type" prop="type">
          <el-select
            v-model="noticeForm.type"
            placeholder="Please select notice type"
          >
            <el-option label="System Notice" value="SYSTEM" />
            <el-option label="New Feature" value="FEATURE" />
            <el-option label="Notification" value="NOTICE" />
          </el-select>
        </el-form-item>
        <el-form-item label="Priority" prop="priority">
          <el-select
            v-model="noticeForm.priority"
            placeholder="Please select priority"
          >
            <el-option label="Normal" :value="0" />
            <el-option label="Important" :value="1" />
            <el-option label="Urgent" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item label="Status">
          <el-switch
            v-model="noticeForm.isActive"
            active-text="Enabled"
            inactive-text="Disabled"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">Cancel</el-button>
        <el-button type="primary" @click="submitNotice" :loading="submitLoading"
          >Confirm</el-button
        >
      </template>
    </el-dialog>

    <el-dialog
      v-model="viewDialogVisible"
      :title="viewNotice.title"
      width="600px"
    >
      <div class="notice-detail" v-if="viewNotice">
        <div class="notice-meta">
          <el-tag
            :type="getTypeTagColor(viewNotice.type)"
            style="margin-right: 10px"
            >{{ getTypeText(viewNotice.type) }}</el-tag
          >
          <el-tag
            :type="getPriorityTagColor(viewNotice.priority)"
            style="margin-right: 10px"
            >{{ getPriorityText(viewNotice.priority) }}</el-tag
          >
          <el-tag :type="viewNotice.isActive ? 'success' : 'danger'">{{
            viewNotice.isActive ? "Enabled" : "Disabled"
          }}</el-tag>
        </div>
        <div class="notice-content">{{ viewNotice.content }}</div>
        <div class="notice-time">Create Time: {{ viewNotice.createTime }}</div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import {
  Plus,
  Refresh,
  View,
  Edit,
  Switch,
  Delete,
} from "@element-plus/icons-vue";
import request from "../utils/request";

const loading = ref(false);
const noticeList = ref([]);
const dialogVisible = ref(false);
const viewDialogVisible = ref(false);
const dialogTitle = ref("");
const submitLoading = ref(false);
const noticeFormRef = ref();
const viewNotice = ref({});

const noticeForm = reactive({
  id: null,
  title: "",
  content: "",
  type: "NOTICE",
  priority: 0,
  isActive: true,
});

const noticeRules = {
  title: [
    { required: true, message: "Please enter notice title", trigger: "blur" },
  ],
  content: [
    { required: true, message: "Please enter notice content", trigger: "blur" },
  ],
  type: [
    { required: true, message: "Please select notice type", trigger: "change" },
  ],
};

const getNoticeList = async () => {
  loading.value = true;
  try {
    const res = await request.get("/api/notices/list");
    noticeList.value = res.data || [];
  } catch (error) {
    ElMessage.error("Failed to get notice list");
  } finally {
    loading.value = false;
  }
};

const showAddDialog = () => {
  resetForm();
  dialogTitle.value = "Add Notice";
  dialogVisible.value = true;
};
const viewNoticeDetail = (notice) => {
  viewNotice.value = notice;
  viewDialogVisible.value = true;
};
const editNotice = (notice) => {
  Object.assign(noticeForm, notice);
  dialogTitle.value = "Edit Notice";
  dialogVisible.value = true;
};

const resetForm = () => {
  Object.assign(noticeForm, {
    id: null,
    title: "",
    content: "",
    type: "NOTICE",
    priority: 0,
    isActive: true,
  });
  if (noticeFormRef.value) noticeFormRef.value.resetFields();
};

const submitNotice = async () => {
  if (!noticeFormRef.value) return;
  try {
    await noticeFormRef.value.validate();
    submitLoading.value = true;
    const isEdit = noticeForm.id !== null;
    const url = isEdit ? "/api/notices/update" : "/api/notices/add";
    const method = isEdit ? "put" : "post";
    await request[method](url, noticeForm);
    ElMessage.success(
      isEdit ? "Notice updated successfully" : "Notice added successfully"
    );
    dialogVisible.value = false;
    await getNoticeList();
  } catch (error) {
    console.error("Submission failed：", error);
  } finally {
    submitLoading.value = false;
  }
};

const toggleStatus = async (notice) => {
  try {
    const newStatus = !notice.isActive;
    const statusText = newStatus ? "enable" : "disable";
    await ElMessageBox.confirm(
      `Confirm to ${statusText} the notice "${notice.title}"?`,
      "Confirm Operation",
      {
        confirmButtonText: "Confirm",
        cancelButtonText: "Cancel",
        type: "warning",
      }
    );
    await request.put(`/api/notices/toggle/${notice.id}?isActive=${newStatus}`);
    ElMessage.success(`Notice ${statusText}d successfully`);
    await getNoticeList();
  } catch (error) {
    if (error !== "cancel") console.error("Status switch failed：", error);
  }
};

const deleteNotice = async (notice) => {
  try {
    await ElMessageBox.confirm(
      `Confirm to delete the notice "${notice.title}"? This operation cannot be undone!`,
      "Confirm Deletion",
      {
        confirmButtonText: "Confirm Delete",
        cancelButtonText: "Cancel",
        type: "danger",
      }
    );
    await request.delete(`/api/notices/delete/${notice.id}`);
    ElMessage.success("Notice deleted successfully");
    await getNoticeList();
  } catch (error) {
    if (error !== "cancel") console.error("Deletion failed：", error);
  }
};

const getTypeTagColor = (type) =>
  ({ SYSTEM: "danger", FEATURE: "success", NOTICE: "warning" }[type] || "info");
const getTypeText = (type) =>
  ({ SYSTEM: "System", FEATURE: "New Feature", NOTICE: "Notification" }[type] ||
  "Other");
const getPriorityTagColor = (priority) =>
  ({ 0: "", 1: "warning", 2: "danger" }[priority] || "");
const getPriorityText = (priority) =>
  ({ 0: "Normal", 1: "Important", 2: "Urgent" }[priority] || "Normal");

onMounted(() => getNoticeList());
</script>

<style scoped>
.notice-manage-container {
  padding: 20px;
}
.action-bar {
  margin-bottom: 20px;
}
.notice-list {
  background: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}
.content-preview {
  color: #666;
  line-height: 1.4;
}
.notice-detail {
  padding: 20px 0;
}
.notice-meta {
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid #eee;
}
.notice-content {
  margin-bottom: 20px;
  line-height: 1.6;
  color: #333;
  white-space: pre-wrap;
}
.notice-time {
  color: #999;
  font-size: 12px;
  text-align: right;
}
</style>