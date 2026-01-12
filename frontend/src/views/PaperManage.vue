<template>
  <div class="paper-manage-container">
    <div class="header">
      <div class="header-right">
        <el-input
          v-model="searchKeyword"
          placeholder="Search by paper name"
          class="search-input"
          clearable
          @clear="getPaperList"
          @keyup.enter="handleSearch"
        />
        <el-button type="primary" @click="handleSearch" :icon="Search"
          >Search</el-button
        >
        <el-button
          type="danger"
          @click="handleBatchDelete"
          :icon="Delete"
          :disabled="selectedPapers.length === 0"
        >
          Batch Delete ({{ selectedPapers.length }})
        </el-button>
        <el-button
          type="primary"
          @click="goToCreatePage"
          :icon="Plus"
          class="create-btn"
          >Create New Paper</el-button
        >
      </div>
    </div>

    <div class="paper-list">
      <el-table
        :data="paperList"
        v-loading="loading"
        stripe
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="Paper Name" min-width="200" />
        <el-table-column prop="status" label="Status" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'PUBLISHED' ? 'success' : 'info'">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column
          prop="description"
          label="Paper Description"
          min-width="250"
          show-overflow-tooltip
        />
        <el-table-column prop="createTime" label="Creation Time" width="180" />
        <el-table-column
          prop="questionCount"
          label="Question Count"
          width="100"
        >
          <template #default="{ row }"> {{ row.questionCount }} Qs </template>
        </el-table-column>
        <el-table-column prop="totalScore" label="Total Score" width="120">
          <template #default="{ row }"> {{ row.totalScore }} pts </template>
        </el-table-column>
        <el-table-column prop="duration" label="Exam Duration" width="120">
          <template #default="{ row }"> {{ row.duration }} mins </template>
        </el-table-column>
        <el-table-column label="Actions" width="250" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="row.status === 'DRAFT' || row.status === 'PENDING'"
              size="small"
              type="success"
              @click="updateStatus(row, 'PUBLISHED')"
              :icon="CaretRight"
              >Publish</el-button
            >
            <el-button
              v-if="row.status === 'PUBLISHED'"
              size="small"
              type="warning"
              @click="updateStatus(row, 'DRAFT')"
              :icon="VideoPause"
              >Stop</el-button
            >
            <el-button
              size="small"
              type="primary"
              @click="editPaper(row)"
              :icon="Edit"
              >Edit</el-button
            >
            <el-button
              size="small"
              type="danger"
              @click="deletePaper(row)"
              :icon="Delete"
              >Delete</el-button
            >
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { ElMessage, ElMessageBox } from "element-plus";
import {
  Plus,
  CaretRight,
  Edit,
  Delete,
  VideoPause,
  Search,
} from "@element-plus/icons-vue";
import { getPapers } from "../api/paper.js";
import request from "../utils/request";

const router = useRouter();
const loading = ref(false);
const paperList = ref([]);
const searchKeyword = ref("");
const selectedPapers = ref([]);

// 状态文本映射（改为英文）
const getStatusText = (status) =>
  ({ PUBLISHED: "Published", DRAFT: "Draft", PENDING: "Pending" }[status] ||
  "Unknown Status");

const getPaperList = async () => {
  loading.value = true;
  try {
    const res = await getPapers({ name: searchKeyword.value });
    paperList.value = res.data;
  } catch (error) {
    ElMessage.error("Failed to get paper list");
  } finally {
    loading.value = false;
  }
};

const handleSearch = () => getPaperList();
const goToCreatePage = () => router.push("/admin/paper-create");
const editPaper = (paper) => router.push(`/admin/paper-create?id=${paper.id}`);

const updateStatus = async (paper, status) => {
  try {
    await request.post(`/api/papers/${paper.id}/status?status=${status}`);
    ElMessage.success(`Paper status updated to ${getStatusText(status)}`);
    getPaperList();
  } catch (error) {
    ElMessage.error(error.message);
  }
};

const deletePaper = async (paper) => {
  try {
    await ElMessageBox.confirm(
      `Are you sure to delete the paper "${paper.name}"?`,
      "Confirm Delete",
      {
        confirmButtonText: "Confirm Delete",
        cancelButtonText: "Cancel",
        type: "danger",
      }
    );
    await request.delete(`/api/papers/${paper.id}`);
    ElMessage.success("Paper deleted successfully");
    await getPaperList();
  } catch (error) {
    if (error !== "cancel") ElMessage.error(error.message);
  }
};

const handleBatchDelete = async () => {
  if (selectedPapers.value.length === 0)
    return ElMessage.warning("Please select papers to delete first");
  try {
    await ElMessageBox.confirm(
      `Are you sure to delete the selected ${selectedPapers.value.length} papers?`,
      "Confirm Batch Delete",
      {
        confirmButtonText: "Confirm Delete",
        cancelButtonText: "Cancel",
        type: "danger",
      }
    );
    const deletePromises = selectedPapers.value.map((p) =>
      request.delete(`/api/papers/${p.id}`)
    );
    await Promise.all(deletePromises);
    ElMessage.success(
      `Successfully deleted ${selectedPapers.value.length} papers`
    );
    selectedPapers.value = [];
    await getPaperList();
  } catch (error) {
    if (error !== "cancel") ElMessage.error("Batch delete failed");
  }
};

const handleSelectionChange = (selected) => {
  selectedPapers.value = selected;
};

onMounted(() => getPaperList());
</script>

<style scoped>
.paper-manage-container {
  padding: 20px;
}
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}
.header h2 {
  margin: 0;
  color: #333;
}
.paper-list {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}
.search-input {
  width: 240px;
  margin-right: 10px;
}
.create-btn {
  margin-left: 10px;
}
</style>