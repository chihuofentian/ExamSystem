<template>
  <div class="category-manage-container">
    <div class="tips-section">
      <el-alert
        title="Operation Tips"
        type="info"
        description="Manage exam question categories, supporting two-level classification. Ensure there are no subcategories and exam questions under the category before deleting it."
        show-icon
        :closable="false"
      >
      </el-alert>
    </div>

    <div class="tree-section">
      <el-table
        :data="categoryTree"
        v-loading="loading"
        style="width: 100%"
        row-key="id"
        :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
      >
        <el-table-column prop="id" label="ID" width="80"></el-table-column>
        <el-table-column
          prop="name"
          label="Category Name"
          min-width="200"
        ></el-table-column>
        <el-table-column label="Level" width="80">
          <template #default="scope">
            <el-tag :type="scope.row.parentId === 0 ? 'primary' : 'success'">
              {{ scope.row.parentId === 0 ? "Level 1" : "Level 2" }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column
          prop="sort"
          label="Sort Order"
          width="100"
        ></el-table-column>
        <el-table-column
          prop="description"
          label="Description"
          min-width="200"
          show-overflow-tooltip
        ></el-table-column>
        <el-table-column prop="createTime" label="Creation Time" width="170" />

        <el-table-column label="Operations" width="320" fixed="right">
          <template #default="scope">
            <el-button size="small" @click="viewCategory(scope.row)"
              >View</el-button
            >
            <el-button
              size="small"
              type="primary"
              @click="editCategory(scope.row)"
              >Edit</el-button
            >
            <el-button
              v-if="
                scope.row.parentId === 0 &&
                (scope.row.name === 'Multiple Choice' ||
                  scope.row.name === 'True/False' ||
                  scope.row.name === 'Short Answer')
              "
              size="small"
              type="success"
              @click="addSubCategory(scope.row)"
              >Add Subcategory</el-button
            >
            <el-button
              v-if="scope.row.parentId !== 0" 
              size="small"
              type="danger"
              @click="deleteCategory(scope.row)"
              >Delete</el-button
            >
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-dialog
      :title="dialogTitle"
      v-model="dialogVisible"
      width="500px"
      @close="closeDialog"
    >
      <el-form
        :model="categoryForm"
        :rules="formRules"
        ref="categoryFormRef"
        label-width="100px"
      >
        <el-form-item label="Category Name" prop="name">
          <el-input
            v-model="categoryForm.name"
            placeholder="Please enter category name"
          ></el-input>
        </el-form-item>
        <el-form-item
          v-if="isAddSubCategory"
          label="Parent Category"
          prop="parentId"
        >
          <el-select
            v-model="categoryForm.parentId"
            disabled
            style="width: 100%"
          >
            <el-option
              :label="getParentCategoryName(categoryForm.parentId)"
              :value="categoryForm.parentId"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="Sort Number" prop="sort">
          <el-input-number
            v-model="categoryForm.sort"
            :min="0"
            :max="999"
            placeholder="Sort number"
          ></el-input-number>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="closeDialog">Cancel</el-button>
          <el-button type="primary" @click="saveCategory">Save</el-button>
        </span>
      </template>
    </el-dialog>

    <el-dialog
      title="Category Details"
      v-model="viewDialogVisible"
      width="500px"
    >
      <div class="category-detail" v-if="viewCategoryData">
        <div class="detail-row">
          <span class="label">Category Name：</span
          ><span class="value">{{ viewCategoryData.name }}</span>
        </div>
        <div class="detail-row">
          <span class="label">Category Level：</span
          ><span class="value"
            ><el-tag
              :type="viewCategoryData.level === 1 ? 'primary' : 'success'"
              >{{
                viewCategoryData.level === 1
                  ? "Level 1 Category"
                  : "Level 2 Category"
              }}</el-tag
            ></span
          >
        </div>
        <div class="detail-row" v-if="viewCategoryData.level === 2">
          <span class="label">Parent Category：</span
          ><span class="value">{{
            getParentCategoryName(viewCategoryData.parentId)
          }}</span>
        </div>
        <div class="detail-row">
          <span class="label">Sort Number：</span
          ><span class="value">{{ viewCategoryData.sort }}</span>
        </div>
        <div class="detail-row">
          <span class="label">Category Description：</span>
          <div class="value description">
            {{ viewCategoryData.description || "-" }}
          </div>
        </div>
        <div class="detail-row">
          <span class="label">Creation Time：</span
          ><span class="value">{{ viewCategoryData.createTime }}</span>
        </div>
        <div class="detail-row">
          <span class="label">Update Time：</span
          ><span class="value">{{ viewCategoryData.updateTime }}</span>
        </div>
      </div>
      <template #footer>
        <span class="dialog-footer"
          ><el-button @click="viewDialogVisible = false">Close</el-button></span
        >
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import request from "../utils/request";

const loading = ref(false);
const categoryTree = ref([]);
const allCategories = ref([]);
const dialogVisible = ref(false);
const viewDialogVisible = ref(false);
const dialogTitle = ref("");
const isEdit = ref(false);
const categoryFormRef = ref(null);
const viewCategoryData = ref(null);
const isAddSubCategory = ref(false);

const categoryForm = reactive({
  id: null,
  name: "",
  parentId: null,
  level: 1,
  sort: 0,
  description: "",
});

const formRules = {
  name: [
    { required: true, message: "Please enter category name", trigger: "blur" },
    {
      min: 2,
      max: 50,
      message: "Category name length must be between 2 and 50 characters",
      trigger: "blur",
    },
  ],
  sort: [
    { required: true, message: "Please enter sort number", trigger: "blur" },
    {
      type: "number",
      min: 0,
      max: 999,
      message: "Sort number range is 0-999",
      trigger: "blur",
    },
  ],
};

const fetchCategories = async () => {
  loading.value = true;
  try {
    const response = await request.get("/api/categories/tree");
    categoryTree.value = response.data;
    // 后台没有 /api/categories/enabled 接口，因此注释掉该调用
    // await fetchAllCategories()
    // 转而使用本地函数从树形结构生成扁平列表，以支持“父分类名称”的显示
    allCategories.value = flattenTree(response.data || []);
  } catch (error) {
    ElMessage.error("Failed to get category list");
  } finally {
    loading.value = false;
  }
};

// 从树形数据递归生成扁平列表
const flattenTree = (nodes) => {
  const list = [];
  if (!nodes) return list;
  for (const node of nodes) {
    const { children, ...rest } = node;
    list.push(rest);
    if (children && children.length > 0) {
      list.push(...flattenTree(children));
    }
  }
  return list;
};

// 不再需要此函数
// const fetchAllCategories = async () => {
//   try {
//     const response = await request.get('/api/categories/enabled')
//     allCategories.value = response.data
//   } catch (error) {
//     console.error('获取所有分类失败:', error)
//   }
// }

const getParentCategoryName = (parentId) => {
  if (!parentId) return "-";
  const parent = allCategories.value.find((cat) => cat.id === parentId);
  return parent ? parent.name : "-";
};

const addSubCategory = (parentCategory) => {
  dialogTitle.value = `Add Subcategory (Parent: ${parentCategory.name})`;
  isEdit.value = false;
  isAddSubCategory.value = true;
  resetForm();
  categoryForm.parentId = parentCategory.id;
  categoryForm.level = 2;
  dialogVisible.value = true;
};

const editCategory = (category) => {
  dialogTitle.value = "Edit Category";
  isEdit.value = true;
  Object.assign(categoryForm, category);
  dialogVisible.value = true;
};

const viewCategory = (category) => {
  viewCategoryData.value = { ...category };
  viewDialogVisible.value = true;
};

const deleteCategory = async (category) => {
  try {
    await ElMessageBox.confirm(
      `Are you sure to delete the category "${category.name}"?`,
      "Delete Confirmation",
      {
        confirmButtonText: "Confirm",
        cancelButtonText: "Cancel",
        type: "warning",
      }
    );
    await request.delete(`/api/categories/${category.id}`);
    ElMessage.success("Deleted successfully");
    fetchCategories();
  } catch (error) {
    if (error !== "cancel") ElMessage.error("Failed to delete");
  }
};

const saveCategory = async () => {
  try {
    await categoryFormRef.value.validate();
    categoryForm.level = categoryForm.parentId ? 2 : 1;
    const url = isEdit.value ? `/api/categories` : "/api/categories";
    const method = isEdit.value ? "put" : "post";
    await request[method](url, categoryForm);
    ElMessage.success(
      isEdit.value ? "Updated successfully" : "Added successfully"
    );
    closeDialog();
    fetchCategories();
  } catch (error) {
    ElMessage.error("Failed to save");
  }
};

const closeDialog = () => {
  dialogVisible.value = false;
  resetForm();
};

const resetForm = () => {
  Object.assign(categoryForm, {
    id: null,
    name: "",
    parentId: null,
    level: 1,
    sort: 0,
    description: "",
  });
  if (categoryFormRef.value) categoryFormRef.value.clearValidate();
};

onMounted(() => {
  fetchCategories();
});
</script>

<style scoped>
.category-manage-container {
  padding: 20px;
}
.tips-section {
  margin-bottom: 20px;
}
.tree-section {
  background: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}
.category-detail {
  max-height: 400px;
  overflow-y: auto;
}
.detail-row {
  display: flex;
  margin-bottom: 15px;
  align-items: flex-start;
}
.detail-row .label {
  width: 100px;
  font-weight: bold;
  color: #606266;
  flex-shrink: 0;
}
.detail-row .value {
  flex: 1;
  color: #303133;
}
.detail-row .value.description {
  white-space: pre-wrap;
  word-break: break-word;
}
.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>