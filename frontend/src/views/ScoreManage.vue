<template>
  <div class="score-manage-container">
    <div class="search-bar">
      <el-input v-model="searchForm.studentName" placeholder="Candidate Name" clearable style="width: 200px" @input="handleSearch" />
      <el-input v-model="searchForm.studentNumber" placeholder="Student ID/Employee ID" clearable style="width: 200px" @input="handleSearch" />
      <el-select v-model="searchForm.status" placeholder="Exam Status" clearable style="width: 150px" @change="handleSearch">
        <el-option label="In Progress" :value="0" />
        <el-option label="Completed" :value="1" />
        <el-option label="Graded" :value="2" />
      </el-select>
      <el-date-picker
        v-model="searchForm.dateRange"
        type="daterange"
        range-separator="to"
        start-placeholder="Start Date"
        end-placeholder="End Date"
        format="YYYY-MM-DD"
        value-format="YYYY-MM-DD"
        style="width: 300px"
        @change="handleSearch"
      />
      <el-button type="primary" @click="handleSearch" icon="Search">Search</el-button>
      <el-button @click="resetSearch" icon="Refresh">Reset</el-button>
    </div>

    <div class="table-container">
      <el-table :data="examRecords" v-loading="loading" stripe style="width: 100%">
        <el-table-column prop="id" label="Record ID" width="80" />
        <el-table-column prop="studentName" label="Candidate Name" width="120" />
        <el-table-column prop="studentNumber" label="Student ID/Employee ID" width="120" />
        <el-table-column prop="paper.name" label="Exam Paper Name" min-width="200" />
        <el-table-column prop="score" label="Score" width="100">
          <template #default="scope">
            <span v-if="scope.row.status === 'Graded'">{{ scope.row.score }}</span>
            <span v-else class="text-muted">Pending Grading</span>
          </template>
        </el-table-column>
        <el-table-column prop="paper.totalScore" label="Total Score" width="100" />
        <el-table-column prop="status" label="Status" width="100">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.status)">{{ getStatusText(scope.row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="startTime" label="Start Time" width="180">
          <template #default="scope">{{ formatDateTime(scope.row.startTime) }}</template>
        </el-table-column>
        <el-table-column prop="endTime" label="End Time" width="180">
          <template #default="scope">{{ scope.row.endTime ? formatDateTime(scope.row.endTime) : '-' }}</template>
        </el-table-column>
        <el-table-column label="Operations" width="200" fixed="right">
          <template #default="scope">
            <el-button size="small" @click="viewDetail(scope.row)" icon="View">View Details</el-button>
            <el-button v-if="scope.row.status === 'Completed'" size="small" type="primary" @click="gradeExam(scope.row)" :loading="scope.row.grading" icon="Edit">Grade</el-button>
            <el-button size="small" type="danger" @click="deleteRecord(scope.row)" icon="Delete">Delete</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-container">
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
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, View, Edit, Delete } from '@element-plus/icons-vue'
import request from '../utils/request'

const router = useRouter()
const examRecords = ref([])
const loading = ref(false)
const pagination = reactive({ current: 1, size: 20, total: 0 })
const searchForm = reactive({ studentName: '', studentNumber: '', status: '', dateRange: [] })

const getExamRecords = async () => {
  loading.value = true
  try {
    const params = { 
      page: pagination.current, size: pagination.size, studentName: searchForm.studentName, 
      studentNumber: searchForm.studentNumber, status: searchForm.status, 
      startDate: searchForm.dateRange?.[0], endDate: searchForm.dateRange?.[1] 
    }
    const res = await request.get('/api/exam-records/list', { params })
    examRecords.value = res.data.records
    pagination.total = res.data.total
  } catch (error) {
    ElMessage.error('Failed to get exam records')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => { pagination.current = 1; getExamRecords(); }
const resetSearch = () => { Object.assign(searchForm, { studentName: '', studentNumber: '', status: '', dateRange: [] }); handleSearch(); }
const handleSizeChange = (size) => { pagination.size = size; pagination.current = 1; getExamRecords(); }
const handleCurrentChange = (current) => { pagination.current = current; getExamRecords(); }

// 修改状态文本映射为英文
const getStatusText = (status) => ({ '进行中': 'In Progress', '已完成': 'Completed', '已批阅': 'Graded' }[status] || status)
const getStatusType = (status) => ({ '进行中': 'warning', '已完成': 'info', '已批阅': 'success' }[status] || 'info')
// 保留日期时间格式化（如果需要改为英文格式，可将zh-CN改为en-US）
const formatDateTime = (dateTime) => dateTime ? new Date(dateTime).toLocaleString('zh-CN') : '-'

const viewDetail = (record) => router.push(`/exam-result/${record.id}`)

const gradeExam = async (record) => {
  try {
    record.grading = true
    await request.post(`/api/exams/${record.id}/grade`)
    ElMessage.success('Grading completed successfully')
    getExamRecords()
  } catch (error) {
    ElMessage.error('Grading failed')
  } finally {
    record.grading = false
  }
}

const deleteRecord = async (record) => {
  try {
    await ElMessageBox.confirm(`Are you sure to delete the exam record of candidate ${record.studentName}?`, 'Confirm Deletion', { confirmButtonText: 'Confirm', cancelButtonText: 'Cancel', type: 'warning' })
    await request.delete(`/api/exam-records/${record.id}`)
    ElMessage.success('Deleted successfully')
    getExamRecords()
  } catch (error) {
    if (error !== 'cancel') ElMessage.error('Deletion failed')
  }
}

onMounted(() => getExamRecords())
</script>

<style scoped>
.score-manage-container { padding: 20px; }
.search-bar { background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); display: flex; gap: 16px; align-items: center; flex-wrap: wrap; }
.table-container { background: white; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); overflow: hidden; }
.pagination-container { padding: 20px; display: flex; justify-content: center; }
.text-muted { color: #999; }
</style>