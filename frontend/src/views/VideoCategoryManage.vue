<template>
  <div class="video-category-manage-container">
    <div class="action-bar">
      <el-button type="primary" @click="showAddDialog" icon="Plus"
        >Add Category</el-button
      >
      <el-button @click="getCategoryList" icon="Refresh"
        >Refresh List</el-button
      >
      <el-button @click="expandAll" icon="Expand">Expand All</el-button>
      <el-button @click="collapseAll" icon="Fold">Collapse All</el-button>
    </div>

    <div class="category-list">
      <el-table
        :data="categoryList"
        v-loading="loading"
        stripe
        row-key="id"
        :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
        :default-expand-all="false"
        ref="categoryTableRef"
      >
        <el-table-column prop="name" label="Category Name" min-width="200">
          <template #default="scope">
            <span class="category-name">{{ scope.row.name }}</span>
            <el-tag
              v-if="scope.row.level"
              size="small"
              type="info"
              style="margin-left: 8px"
              >Level {{ scope.row.level }}</el-tag
            >
          </template>
        </el-table-column>
        <el-table-column
          prop="description"
          label="Description"
          min-width="250"
          show-overflow-tooltip
        />
        <el-table-column prop="sortOrder" label="Sort Order" width="100" />
        <el-table-column label="Status" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.status === 1 ? 'success' : 'danger'">{{
              scope.row.status === 1 ? "Enabled" : "Disabled"
            }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="videoCount" label="Video Count" width="100">
          <template #default="scope">
            <el-tag type="info">{{ scope.row.videoCount || 0 }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="Creation Time" width="180" />
        <el-table-column label="Operations" width="300" fixed="right">
          <template #default="scope">
            <el-button
              size="small"
              @click="addChildCategory(scope.row)"
              icon="Plus"
              v-if="!scope.row.parentId || scope.row.level < 3"
              >Add Subcategory</el-button
            >
            <el-button size="small" @click="editCategory(scope.row)" icon="Edit"
              >Edit</el-button
            >
            <el-button
              size="small"
              :type="scope.row.status === 1 ? 'warning' : 'success'"
              @click="toggleCategoryStatus(scope.row)"
              icon="Switch"
              >{{ scope.row.status === 1 ? "Disable" : "Enable" }}</el-button
            >
            <el-button
              size="small"
              type="danger"
              icon="Delete"
              :disabled="
                scope.row.videoCount > 0 ||
                (scope.row.children && scope.row.children.length > 0)
              "
              @click="deleteCategory(scope.row)"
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
        :model="categoryForm"
        :rules="categoryRules"
        ref="categoryFormRef"
        label-width="100px"
      >
        <el-form-item label="Category Name" prop="name"
          ><el-input
            v-model="categoryForm.name"
            placeholder="Please enter category name"
        /></el-form-item>
        <el-form-item label="Category Description" prop="description"
          ><el-input
            v-model="categoryForm.description"
            type="textarea"
            :rows="3"
            placeholder="Please enter category description"
        /></el-form-item>
        <el-form-item
          label="Parent Category"
          prop="parentId"
          v-if="!isAddChild"
        >
          <el-tree-select
            v-model="categoryForm.parentId"
            :data="categoryTreeOptions"
            :props="{ label: 'name', value: 'id', children: 'children' }"
            placeholder="Please select parent category (top-level if not selected)"
            clearable
            check-strictly
            :render-after-expand="false"
          />
        </el-form-item>
        <el-form-item label="Sort Order" prop="sortOrder"
          ><el-input-number
            v-model="categoryForm.sortOrder"
            :min="0"
            :max="999"
        /></el-form-item>
        <el-form-item label="Status" prop="status">
          <el-radio-group v-model="categoryForm.status"
            ><el-radio :label="1">Enabled</el-radio
            ><el-radio :label="0">Disabled</el-radio></el-radio-group
          >
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">Cancel</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitting"
          >Confirm</el-button
        >
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import {
  Plus,
  Refresh,
  Edit,
  Delete,
  Switch,
  Expand,
  Fold,
} from "@element-plus/icons-vue";
import {
  getVideoCategories,
  getCategoryTree,
  addVideoCategory,
  updateVideoCategory,
  deleteVideoCategory,
} from "../api/videoCategory";

const categoryList = ref([]);
const loading = ref(false);
const categoryTableRef = ref();
const dialogVisible = ref(false);
const submitting = ref(false);
const categoryFormRef = ref();
const isEdit = ref(false);
const isAddChild = ref(false);
const parentCategory = ref(null);

const dialogTitle = computed(() => {
  if (isAddChild.value)
    return `Add Subcategory - ${parentCategory.value?.name}`;
  return isEdit.value ? "Edit Category" : "Add Category";
});

const categoryForm = reactive({
  id: null,
  name: "",
  description: "",
  parentId: null,
  sortOrder: 0,
  status: 1,
});
const categoryRules = {
  name: [
    { required: true, message: "Please enter category name", trigger: "blur" },
  ],
  sortOrder: [
    {
      required: true,
      message: "Please enter sort order value",
      trigger: "blur",
    },
  ],
};
const categoryTreeOptions = ref([]);

const getCategoryList = async () => {
  loading.value = true;
  try {
    const res = await getCategoryTree();
    categoryList.value = res.data;
    const flatRes = await getVideoCategories();
    categoryTreeOptions.value = buildTreeOptions(flatRes.data);
  } catch (error) {
    console.error("获取分类列表失败：", error);
  } finally {
    loading.value = false;
  }
};

const buildTreeOptions = (categories) => {
  const map = {};
  const roots = [];
  categories.forEach((c) => {
    map[c.id] = { ...c, children: [] };
  });
  categories.forEach((c) => {
    if (c.parentId && map[c.parentId]) map[c.parentId].children.push(map[c.id]);
    else roots.push(map[c.id]);
  });
  return roots;
};

const showAddDialog = () => {
  isEdit.value = false;
  isAddChild.value = false;
  parentCategory.value = null;
  resetForm();
  dialogVisible.value = true;
};
const addChildCategory = (parent) => {
  isEdit.value = false;
  isAddChild.value = true;
  parentCategory.value = parent;
  resetForm();
  categoryForm.parentId = parent.id;
  dialogVisible.value = true;
};
const editCategory = (category) => {
  isEdit.value = true;
  isAddChild.value = false;
  parentCategory.value = null;
  Object.assign(categoryForm, {
    ...category,
    parentId: category.parentId || null,
  });
  dialogVisible.value = true;
};

const resetForm = () => {
  Object.assign(categoryForm, {
    id: null,
    name: "",
    description: "",
    parentId: null,
    sortOrder: 0,
    status: 1,
  });
  if (categoryFormRef.value) categoryFormRef.value.clearValidate();
};

const handleSubmit = async () => {
  if (!categoryFormRef.value) return;
  await categoryFormRef.value.validate(async (valid) => {
    if (valid) {
      submitting.value = true;
      try {
        if (isEdit.value) await updateVideoCategory(categoryForm);
        else await addVideoCategory(categoryForm);
        ElMessage.success(
          isEdit.value
            ? "Category updated successfully"
            : "Category added successfully"
        );
        dialogVisible.value = false;
        getCategoryList();
      } catch (error) {
        console.error("操作失败：", error);
      } finally {
        submitting.value = false;
      }
    }
  });
};

const toggleCategoryStatus = async (category) => {
  try {
    const newStatus = category.status === 1 ? 0 : 1;
    await updateVideoCategory({ id: category.id, status: newStatus });
    ElMessage.success(
      newStatus === 1
        ? "Category enabled successfully"
        : "Category disabled successfully"
    );
    getCategoryList();
  } catch (error) {
    console.error("状态切换失败：", error);
  }
};

const deleteCategory = async (category) => {
  if (
    category.videoCount > 0 ||
    (category.children && category.children.length > 0)
  ) {
    return ElMessage.warning(
      "Cannot delete category with videos or subcategories"
    );
  }
  try {
    await ElMessageBox.confirm(
      `Are you sure to delete category "${category.name}"?`,
      "Prompt",
      {
        confirmButtonText: "Confirm",
        cancelButtonText: "Cancel",
        type: "warning",
      }
    );
    await deleteVideoCategory(category.id);
    ElMessage.success("Category deleted successfully");
    getCategoryList();
  } catch (error) {
    if (error !== "cancel") console.error("删除失败：", error);
  }
};

const expandAll = () => {
  if (!categoryTableRef.value) return;
  const expandNode = (data) => {
    data.forEach((item) => {
      categoryTableRef.value.toggleRowExpansion(item, true);
      if (item.children && item.children.length > 0) expandNode(item.children);
    });
  };
  expandNode(categoryList.value);
};

const collapseAll = () => {
  if (!categoryTableRef.value) return;
  const collapseNode = (data) => {
    data.forEach((item) => {
      categoryTableRef.value.toggleRowExpansion(item, false);
      if (item.children && item.children.length > 0)
        collapseNode(item.children);
    });
  };
  collapseNode(categoryList.value);
};

onMounted(() => getCategoryList());
</script>

<style scoped>
.video-category-manage-container {
  padding: 20px;
}
.action-bar {
  margin-bottom: 20px;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 8px;
}
.category-list {
  background: white;
  border-radius: 8px;
  padding: 20px;
}
.category-name {
  font-weight: 500;
  color: #303133;
}
</style>