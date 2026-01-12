<template>
  <div class="app-container">
    <!-- 右侧内容区 -->
    <div class="main-content">
      <!-- 题目管理视图 -->
      <template v-if="activeView === 'questions'">
        <!-- 搜索和筛选 -->
        <div class="search-bar">
          <!-- 第一行：搜索和筛选条件 -->
          <el-row :gutter="20" class="search-row">
            <el-col :span="6">
              <el-input
                v-model="searchForm.keyword"
                placeholder="Search question content"
                clearable
                @input="handleSearch"
              >
                <template #prefix>
                  <el-icon><Search /></el-icon>
                </template>
              </el-input>
            </el-col>
            <el-col :span="5">
              <el-select
                v-model="searchForm.type"
                placeholder="Select type"
                clearable
                @change="handleSearch"
              >
                <el-option label="Multiple Choice" value="CHOICE" />
                <el-option label="True/False" value="JUDGE" />
                <el-option label="Short Answer" value="TEXT" />
              </el-select>
            </el-col>
            <el-col :span="5">
              <el-select
                v-model="searchForm.difficulty"
                placeholder="Select difficulty"
                clearable
                @change="handleSearch"
              >
                <el-option label="Easy" value="EASY" />
                <el-option label="Medium" value="MEDIUM" />
                <el-option label="Hard" value="HARD" />
              </el-select>
            </el-col>
            <el-col :span="8">
              <el-button type="primary" @click="handleSearch" icon="Search"
                >Search</el-button
              >
              <el-button @click="resetSearch" icon="Refresh">Reset</el-button>
            </el-col>
          </el-row>

          <!-- 第二行：操作按钮 -->
          <el-row :gutter="20" class="action-row">
            <el-col :span="24">
              <div class="action-buttons">
                <el-button type="primary" @click="showAddDialog" icon="Plus"
                  >Add Question</el-button
                >

                <!-- 批量删除按钮 -->
                <el-button
                  type="danger"
                  @click="handleBatchDelete"
                  icon="Delete"
                  :disabled="selectedQuestions.length === 0"
                >
                  Batch Delete ({{ selectedQuestions.length }})
                </el-button>

                <!-- 批量导入下拉按钮 -->
                <el-dropdown
                  split-button
                  type="success"
                  @click="showBatchImportDialog"
                >
                  <el-icon><Upload /></el-icon>
                  Batch Import
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item @click="downloadTemplate">
                        <el-icon><Download /></el-icon>
                        Download Template
                      </el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>

                <!-- AI生成按钮 -->
                <el-button
                  type="warning"
                  @click="showAiGenerateDialog"
                  icon="MagicStick"
                >
                  AI Generate
                </el-button>
              </div>
            </el-col>
          </el-row>
        </div>

        <div class="content-wrapper">
          <!-- 左侧题目列表 -->
          <div class="question-section">
            <div class="question-list">
              <el-table
                :data="questionList"
                v-loading="loading"
                stripe
                @selection-change="handleSelectionChange"
              >
                <el-table-column type="selection" width="55" />
                <el-table-column
                  prop="title"
                  label="Question Content"
                  min-width="300"
                  show-overflow-tooltip
                />
                <el-table-column prop="type" label="Type" width="100">
                  <template #default="{ row }">
                    <el-tag :type="getQuestionTypeTag(row.type)">
                      {{ getQuestionTypeText(row.type) }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column prop="difficulty" label="Difficulty" width="100">
                  <template #default="{ row }">
                    <el-tag :type="getDifficultyType(row.difficulty)">
                      {{ getDifficultyText(row.difficulty) }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column label="Actions" width="180" fixed="right">
                  <template #default="{ row }">
                    <el-button
                      size="small"
                      @click="showEditDialog(row)"
                      icon="Edit"
                      >Edit</el-button
                    >
                    <el-button
                      size="small"
                      type="danger"
                      @click="handleDelete(row)"
                      icon="Delete"
                      >Delete</el-button
                    >
                  </template>
                </el-table-column>
              </el-table>

              <!-- 分页 -->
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
          </div>

          <!-- 右侧分类列表 -->
          <div class="category-section">
            <div class="category-header">
              <h3>Question Categories</h3>
              <el-button
                size="small"
                @click="resetCategoryFilter"
                :disabled="!searchForm.categoryId"
                style="margin-top: 10px"
              >
                Reset Category Filter
              </el-button>
            </div>
            <div class="category-list">
              <el-tree
                :data="categoryTree"
                :props="{ label: 'name', children: 'children' }"
                @node-click="handleNodeClick"
                node-key="id"
                :current-node-key="searchForm.categoryId"
                highlight-current
              >
                <template #default="{ node, data }">
                  <span class="custom-tree-node">
                    <span>{{ node.label }}</span>
                    <span v-if="data.count !== undefined" class="category-count"
                      >({{ data.count }})</span
                    >
                  </span>
                </template>
              </el-tree>
            </div>
          </div>
        </div>
      </template>

      <!-- 类别管理视图 -->
      <template v-if="activeView === 'categories'">
        <CategoryManage />
      </template>
      <!-- 试卷管理视图 -->
      <template v-if="activeView === 'papers'">
        <PaperManage />
      </template>
      <!-- 成绩管理视图 -->
      <template v-if="activeView === 'scores'">
        <ScoreManage />
      </template>
      <!-- 轮播图管理视图 -->
      <template v-if="activeView === 'banners'">
        <BannerManage />
      </template>
      <!-- 公告管理视图 -->
      <template v-if="activeView === 'notices'">
        <NoticeManage />
      </template>
      <!-- 视频管理视图 -->
      <template v-if="activeView === 'videos'">
        <VideoManage />
      </template>
      <!-- 视频分类管理视图 -->
      <template v-if="activeView === 'video-categories'">
        <VideoCategoryManage />
      </template>
    </div>

    <!-- 添加/编辑题目对话框 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="800px">
      <el-form
        :model="questionForm"
        :rules="rules"
        ref="formRef"
        label-width="100px"
      >
        <el-form-item label="Question Content" prop="title">
          <el-input
            v-model="questionForm.title"
            type="textarea"
            :rows="3"
            placeholder="Please enter question content"
          />
        </el-form-item>

        <el-form-item label="Question Type" prop="type">
          <el-select
            v-model="questionForm.type"
            placeholder="Please select question type"
            @change="onTypeChange"
          >
            <el-option label="Multiple Choice" value="CHOICE"></el-option>
            <el-option label="True/False" value="JUDGE"></el-option>
            <el-option label="Short Answer" value="TEXT"></el-option>
          </el-select>
        </el-form-item>

        <el-form-item
          v-if="questionForm.type === 'CHOICE'"
          label="Multiple Select?"
          prop="multi"
        >
          <el-switch v-model="questionForm.multi"></el-switch>
        </el-form-item>

        <el-form-item label="Category" prop="categoryId">
          <el-select v-model="questionForm.categoryId" placeholder="Select category">
            <el-option
              v-for="category in filteredCategories"
              :key="category.id"
              :label="category.name"
              :value="category.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="Difficulty Level" prop="difficulty">
          <el-select v-model="questionForm.difficulty" placeholder="Select difficulty">
            <el-option label="Easy" value="EASY" />
            <el-option label="Medium" value="MEDIUM" />
            <el-option label="Hard" value="HARD" />
          </el-select>
        </el-form-item>

        <el-form-item label="Score" prop="score">
          <el-input-number v-model="questionForm.score" :min="1" :max="100" />
        </el-form-item>

        <el-form-item label="Question Analysis" prop="analysis">
          <el-input
            v-model="questionForm.analysis"
            type="textarea"
            :rows="3"
            placeholder="Please enter question analysis"
          />
        </el-form-item>

        <!-- 选择题选项 -->
        <template v-if="questionForm.type === 'CHOICE'">
          <el-form-item
            v-for="(choice, index) in questionForm.choices"
            :key="index"
            :label="'Option ' + String.fromCharCode(65 + index)"
            :prop="'choices.' + index + '.content'"
            :rules="{
              required: true,
              message: 'Please enter option content',
              trigger: 'blur',
            }"
          >
            <div class="choice-item">
              <el-input v-model="choice.content" placeholder="Please enter option content" />
              <el-checkbox v-model="choice.isCorrect">Correct Answer</el-checkbox>
              <el-button
                type="danger"
                icon="Delete"
                circle
                @click="removeChoice(index)"
                v-if="questionForm.choices.length > 2"
              />
            </div>
          </el-form-item>
          <el-form-item>
            <el-button
              type="primary"
              icon="Plus"
              @click="addChoice"
              v-if="questionForm.choices.length < 6"
            >
              Add Option
            </el-button>
          </el-form-item>
        </template>

        <!-- 判断题答案 -->
        <template v-if="questionForm.type === 'JUDGE'">
          <el-form-item label="Correct Answer" prop="answer.answer">
            <el-radio-group v-model="questionForm.answer.answer">
              <el-radio label="TRUE">True</el-radio>
              <el-radio label="FALSE">False</el-radio>
            </el-radio-group>
          </el-form-item>
        </template>

        <!-- 简答题答案 -->
        <template v-if="questionForm.type === 'TEXT'">
          <el-form-item label="Reference Answer" prop="answer.answer">
            <el-input
              v-model="questionForm.answer.answer"
              type="textarea"
              :rows="3"
              placeholder="Please enter reference answer"
            />
          </el-form-item>
        </template>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">Cancel</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitting"
          >Confirm</el-button
        >
      </template>
    </el-dialog>

    <!-- 新增：批量导入对话框 -->
    <el-dialog
      v-model="batchImportDialogVisible"
      title="Batch Import Questions"
      width="900px"
      @close="resetBatchImport"
    >
      <div class="batch-import-container">
        <!-- 步骤指示器 -->
        <el-steps
          :active="batchImportStep"
          finish-status="success"
          align-center
        >
          <el-step title="Select File" description="Upload Excel file"></el-step>
          <el-step title="Preview Data" description="Check imported data"></el-step>
          <el-step title="Import Complete" description="Confirm import result"></el-step>
        </el-steps>

        <div class="step-content">
          <!-- 第一步：文件上传 -->
          <div v-if="batchImportStep === 0" class="upload-step">
            <el-alert
              title="Instructions"
              type="info"
              :closable="false"
              show-icon
              style="margin-bottom: 20px"
            >
              <template #default>
                <ol>
                  <li>Please download the Excel template first and fill in question data according to the format</li>
                  <li>Supports Multiple Choice (single/multi), True/False, and Short Answer questions</li>
                  <li>Excel file size should not exceed 10MB, and it is recommended to have no more than 1000 questions</li>
                  <li>Ensure that required fields are complete and data format is correct</li>
                </ol>
              </template>
            </el-alert>

            <div class="upload-actions">
              <el-button
                type="primary"
                @click="downloadTemplate"
                icon="Download"
              >
                Download Excel Template
              </el-button>
            </div>

            <el-upload
              ref="uploadRef"
              class="upload-demo"
              drag
              :auto-upload="false"
              :limit="1"
              :on-change="handleFileChange"
              :before-upload="beforeUpload"
              accept=".xlsx,.xls"
            >
              <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
              <div class="el-upload__text">
                Drag Excel file here, or <em>click to upload</em>
              </div>
              <template #tip>
                <div class="el-upload__tip">
                  Only xlsx/xls files are allowed, and the size should not exceed 10MB
                </div>
              </template>
            </el-upload>

            <div class="step-actions" v-if="selectedFile">
              <el-button @click="resetBatchImport">Cancel</el-button>
              <el-button
                type="primary"
                @click="previewExcelData"
                :loading="previewLoading"
              >
                Next: Preview Data
              </el-button>
            </div>
          </div>

          <!-- 第二步：数据预览 -->
          <div v-if="batchImportStep === 1" class="preview-step">
            <div class="preview-header">
              <el-alert
                :title="`Parsing successful! Found ${previewData.length} questions`"
                type="success"
                :closable="false"
                show-icon
                style="margin-bottom: 20px"
              />
            </div>

            <div class="preview-table">
              <el-table :data="previewData" max-height="400" border>
                <el-table-column
                  prop="title"
                  label="Question Content"
                  min-width="200"
                  show-overflow-tooltip
                />
                <el-table-column prop="type" label="Type" width="80">
                  <template #default="{ row }">
                    <el-tag size="small" :type="getQuestionTypeTag(row.type)">
                      {{ getQuestionTypeText(row.type) }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column prop="difficulty" label="Difficulty" width="80">
                  <template #default="{ row }">
                    <el-tag
                      size="small"
                      :type="getDifficultyType(row.difficulty)"
                    >
                      {{ getDifficultyText(row.difficulty) }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column prop="score" label="Score" width="60" />
                <el-table-column label="Options/Answer" min-width="150">
                  <template #default="{ row }">
                    <div v-if="row.type === 'CHOICE' && row.choices">
                      <div
                        v-for="(choice, index) in row.choices"
                        :key="index"
                        class="choice-preview"
                      >
                        <span :class="{ 'correct-choice': choice.isCorrect }">
                          {{ String.fromCharCode(65 + index) }}.
                          {{ choice.content }}
                        </span>
                      </div>
                    </div>
                    <div v-else>
                      {{ row.answer }}
                    </div>
                  </template>
                </el-table-column>
              </el-table>
            </div>

            <div class="step-actions">
              <el-button @click="batchImportStep = 0">Previous</el-button>
              <el-button
                type="primary"
                @click="confirmImport"
                :loading="importLoading"
              >
                Confirm Import
              </el-button>
            </div>
          </div>

          <!-- 第三步：导入结果 -->
          <div v-if="batchImportStep === 2" class="result-step">
            <el-result
              :icon="importResult.success ? 'success' : 'warning'"
              :title="importResult.title"
              :sub-title="importResult.message"
            >
              <template #extra>
                <el-button type="primary" @click="resetBatchImport"
                  >Continue Import</el-button
                >
                <el-button @click="batchImportDialogVisible = false"
                  >Close</el-button
                >
              </template>
            </el-result>
          </div>
        </div>
      </div>
    </el-dialog>

    <!-- 新增：AI生成题目对话框 -->
    <el-dialog
      v-model="aiGenerateDialogVisible"
      title="AI Intelligent Question Generation"
      width="900px"
      @close="resetAiGenerate"
    >
      <div class="ai-generate-container">
        <!-- 步骤指示器 -->
        <el-steps :active="aiGenerateStep" finish-status="success" align-center>
          <el-step title="Set Parameters" description="Configure generation requirements"></el-step>
          <el-step title="AI Generating" description="Please wait..."></el-step>
          <el-step title="Preview & Confirm" description="Check generation results"></el-step>
          <el-step title="Import Complete" description="Confirm import result"></el-step>
        </el-steps>

        <div class="step-content">
          <!-- 第一步：参数设置 -->
          <div v-if="aiGenerateStep === 0" class="params-step">
            <el-form
              :model="aiGenerateForm"
              :rules="aiGenerateRules"
              ref="aiFormRef"
              label-width="120px"
            >
              <el-form-item label="Question Topic" prop="topic">
                <el-input
                  v-model="aiGenerateForm.topic"
                  placeholder="e.g.: Spring Framework, Java Concurrency, MySQL Database, etc."
                  clearable
                />
                <div class="form-tip">Describe the technical field or knowledge point for the questions</div>
              </el-form-item>

              <el-form-item label="Number of Questions" prop="count">
                <el-input-number
                  v-model="aiGenerateForm.count"
                  :min="1"
                  :max="20"
                  placeholder="1-20 questions"
                />
                <div class="form-tip">It is recommended to generate 5-10 questions at a time for better quality</div>
              </el-form-item>

              <el-form-item label="Question Types" prop="types">
                <el-checkbox-group v-model="aiGenerateForm.types">
                  <el-checkbox label="CHOICE">Multiple Choice</el-checkbox>
                  <el-checkbox label="JUDGE">True/False</el-checkbox>
                  <el-checkbox label="TEXT">Short Answer</el-checkbox>
                </el-checkbox-group>
              </el-form-item>

              <el-form-item label="Difficulty Level" prop="difficulty">
                <el-radio-group v-model="aiGenerateForm.difficulty">
                  <el-radio label="EASY">Easy</el-radio>
                  <el-radio label="MEDIUM">Medium</el-radio>
                  <el-radio label="HARD">Hard</el-radio>
                </el-radio-group>
              </el-form-item>

              <el-form-item label="Question Category" prop="categoryId">
                <el-select
                  v-model="aiGenerateForm.categoryId"
                  placeholder="Select category"
                >
                  <el-option
                    v-for="category in getAllCategories()"
                    :key="category.id"
                    :label="category.name"
                    :value="category.id"
                  />
                </el-select>
              </el-form-item>

              <el-form-item label="Include Multiple Select">
                <el-switch v-model="aiGenerateForm.includeMultiple" />
                <div class="form-tip">Whether to include multiple select questions in multiple choice</div>
              </el-form-item>

              <el-form-item label="Additional Requirements">
                <el-input
                  v-model="aiGenerateForm.requirements"
                  type="textarea"
                  :rows="3"
                  placeholder="e.g.: Focus on practical application scenarios, include code examples, focus on common interview points, etc."
                />
                <div class="form-tip">Optional, used to guide AI to generate more suitable questions</div>
              </el-form-item>
            </el-form>

            <div class="step-actions">
              <el-button @click="aiGenerateDialogVisible = false"
                >Cancel</el-button
              >
              <el-button
                type="primary"
                @click="startAiGenerate"
                :loading="aiGenerating"
              >
                Start Generation
              </el-button>
            </div>
          </div>

          <!-- 第二步：AI生成中 -->
          <div v-if="aiGenerateStep === 1" class="generating-step">
            <div class="generating-content">
              <el-icon class="loading-icon" :size="60"><Loading /></el-icon>
              <h3>AI is generating questions for you...</h3>
              <p>Topic: {{ aiGenerateForm.topic }}</p>
              <p>Quantity: {{ aiGenerateForm.count }} questions</p>
              <p>Types: {{ getSelectedTypesText() }}</p>
              <el-progress
                :percentage="generateProgress"
                :status="generateProgress === 100 ? 'success' : ''"
              />
            </div>
          </div>

          <!-- 第三步：预览生成结果 -->
          <div v-if="aiGenerateStep === 2" class="ai-preview-step">
            <div class="preview-header">
              <el-alert
                :title="`AI generation complete! Generated ${aiGeneratedData.length} questions`"
                type="success"
                :closable="false"
                show-icon
                style="margin-bottom: 20px"
              />
              <div class="preview-tips">
                <el-text type="info">
                  <el-icon><InfoFilled /></el-icon>
                  You can click on the questions to edit and modify them, then batch import after confirmation
                </el-text>
              </div>
            </div>

            <div class="ai-preview-table">
              <el-table :data="aiGeneratedData" max-height="500" border>
                <el-table-column
                  prop="title"
                  label="Question Content"
                  min-width="250"
                  show-overflow-tooltip
                >
                  <template #default="{ row, $index }">
                    <div class="question-title" @click="editAiQuestion($index)">
                      {{ row.title }}
                      <el-icon class="edit-icon"><Edit /></el-icon>
                    </div>
                  </template>
                </el-table-column>
                <el-table-column prop="type" label="Type" width="90">
                  <template #default="{ row }">
                    <el-tag size="small" :type="getQuestionTypeTag(row.type)">
                      {{ getQuestionTypeText(row.type) }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column prop="difficulty" label="Difficulty" width="80">
                  <template #default="{ row }">
                    <el-tag
                      size="small"
                      :type="getDifficultyType(row.difficulty)"
                    >
                      {{ getDifficultyText(row.difficulty) }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column label="Options/Answer" min-width="200">
                  <template #default="{ row }">
                    <div v-if="row.type === 'CHOICE' && row.choices">
                      <div
                        v-for="(choice, index) in row.choices"
                        :key="index"
                        class="choice-preview"
                      >
                        <span :class="{ 'correct-choice': choice.isCorrect }">
                          {{ String.fromCharCode(65 + index) }}.
                          {{ choice.content }}
                        </span>
                      </div>
                    </div>
                    <div v-else class="answer-preview">
                      {{ row.answer }}
                    </div>
                  </template>
                </el-table-column>
                <el-table-column
                  label="Analysis"
                  min-width="200"
                  show-overflow-tooltip
                >
                  <template #default="{ row }">
                    <el-text size="small">{{ row.analysis }}</el-text>
                  </template>
                </el-table-column>
                <el-table-column label="Actions" width="100" fixed="right">
                  <template #default="{ row, $index }">
                    <el-button
                      size="small"
                      type="primary"
                      @click="editAiQuestion($index)"
                      icon="Edit"
                      >Edit</el-button
                    >
                  </template>
                </el-table-column>
              </el-table>
            </div>

            <div class="step-actions">
              <el-button @click="resetAiGenerate">Regenerate</el-button>
              <el-button
                type="primary"
                @click="confirmAiImport"
                :loading="aiImportLoading"
              >
                Confirm Import ({{ aiGeneratedData.length }} questions)
              </el-button>
            </div>
          </div>

          <!-- 第四步：导入结果 -->
          <div v-if="aiGenerateStep === 3" class="ai-result-step">
            <el-result
              :icon="aiImportResult.success ? 'success' : 'warning'"
              :title="aiImportResult.title"
              :sub-title="aiImportResult.message"
            >
              <template #extra>
                <el-button type="primary" @click="resetAiGenerate"
                  >Continue Generation</el-button
                >
                <el-button @click="aiGenerateDialogVisible = false"
                  >Close</el-button
                >
              </template>
            </el-result>
          </div>
        </div>
      </div>
    </el-dialog>

    <!-- 新增：编辑AI生成题目的对话框 -->
    <el-dialog
      v-model="editAiQuestionDialogVisible"
      title="Edit AI Generated Question"
      width="700px"
    >
      <el-form
        :model="editingAiQuestion"
        label-width="100px"
        v-if="editingAiQuestion"
      >
        <el-form-item label="Question Content">
          <el-input
            v-model="editingAiQuestion.title"
            type="textarea"
            :rows="3"
          />
        </el-form-item>

        <el-form-item label="Question Type">
          <el-tag :type="getQuestionTypeTag(editingAiQuestion.type)">
            {{ getQuestionTypeText(editingAiQuestion.type) }}
          </el-tag>
        </el-form-item>

        <!-- 选择题选项编辑 -->
        <template v-if="editingAiQuestion.type === 'CHOICE'">
          <el-form-item
            v-for="(choice, index) in editingAiQuestion.choices"
            :key="index"
            :label="'Option ' + String.fromCharCode(65 + index)"
          >
            <div class="choice-edit-item">
              <el-input v-model="choice.content" />
              <el-checkbox v-model="choice.isCorrect">Correct</el-checkbox>
            </div>
          </el-form-item>
        </template>

        <!-- 判断题/简答题答案编辑 -->
        <template v-else>
          <el-form-item label="Answer">
            <el-input
              v-model="editingAiQuestion.answer"
              :type="editingAiQuestion.type === 'TEXT' ? 'textarea' : 'text'"
              :rows="editingAiQuestion.type === 'TEXT' ? 3 : 1"
            />
          </el-form-item>
        </template>

        <el-form-item label="Question Analysis">
          <el-input
            v-model="editingAiQuestion.analysis"
            type="textarea"
            :rows="3"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="editAiQuestionDialogVisible = false">Cancel</el-button>
        <el-button type="primary" @click="saveAiQuestionEdit">Save</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch, computed, nextTick } from "vue";
import { useRouter } from "vue-router";
import { ElMessage, ElMessageBox } from "element-plus";
import {
  Document,
  Search,
  Refresh,
  Edit,
  Delete,
  Plus,
  Folder,
  Files,
  DataAnalysis,
  Upload,
  Download,
  MagicStick,
  UploadFilled,
  Loading,
  InfoFilled,
  Picture,
  Bell,
  VideoPlay,
  Collection,
  OfficeBuilding,
  FolderOpened,
  DocumentChecked,
} from "@element-plus/icons-vue";
import request from "../utils/request";
import CategoryManage from "./CategoryManage.vue";
import PaperManage from "./PaperManage.vue";
import ScoreManage from "./ScoreManage.vue";
import BannerManage from "./BannerManage.vue";
import NoticeManage from "./NoticeManage.vue";
import VideoManage from "./VideoManage.vue";
import VideoCategoryManage from "./VideoCategoryManage.vue";
// import PendingQuestionManage from "./PendingQuestionManage.vue";

// 视图控制
const activeView = ref("questions");

const handleMenuSelect = (index) => {
  activeView.value = index;
};

const router = useRouter();

// 用户信息
const userInfo = ref({});

// 题目列表相关
const questionList = ref([]);
const loading = ref(false);
const pagination = reactive({ current: 1, size: 10, total: 0 });

// 分类数据
const categories = ref([]);
const categoryTree = ref([]);

// 搜索表单
const searchForm = reactive({
  keyword: "",
  categoryId: "",
  difficulty: "",
  type: "",
});

// 对话框相关
const dialogVisible = ref(false);
const isEdit = ref(false);
const submitting = ref(false);
const formRef = ref();

const dialogTitle = computed(() => (isEdit.value ? "Edit Question" : "Add Question"));

// 新增：批量导入相关
const batchImportDialogVisible = ref(false);
const batchImportStep = ref(0);
const selectedFile = ref(null);
const uploadRef = ref();
const previewLoading = ref(false);
const importLoading = ref(false);
const previewData = ref([]);
const importResult = reactive({
  success: false,
  title: "",
  message: "",
});

// 新增：AI生成相关
const aiGenerateDialogVisible = ref(false);
const aiGenerateStep = ref(0);
const aiGenerating = ref(false);
const generateProgress = ref(0);
const aiGeneratedData = ref([]);
const aiImportLoading = ref(false);
const aiImportResult = reactive({
  success: false,
  title: "",
  message: "",
});

// AI生成表单
const aiGenerateForm = reactive({
  topic: "",
  count: 5,
  types: ["CHOICE"],
  difficulty: "MEDIUM",
  categoryId: "",
  includeMultiple: false,
  requirements: "",
});

// AI生成表单验证规则
const aiGenerateRules = {
  topic: [{ required: true, message: "Please enter question topic", trigger: "blur" }],
  count: [{ required: true, message: "Please set the number of questions", trigger: "blur" }],
  types: [
    {
      required: true,
      type: "array",
      min: 1,
      message: "Please select at least one question type",
      trigger: "change",
    },
  ],
  difficulty: [
    { required: true, message: "Please select difficulty level", trigger: "change" },
  ],
  categoryId: [
    { required: true, message: "Please select question category", trigger: "change" },
  ],
};

const aiFormRef = ref();

// 新增：编辑AI生成题目相关
const editAiQuestionDialogVisible = ref(false);
const editingAiQuestion = ref(null);
const editingAiQuestionIndex = ref(-1);

// 根据题目类型筛选分类
const filteredCategories = computed(() => {
  if (!questionForm.type || !categoryTree.value.length) {
    return [];
  }
  let parentCategoryName = "";
  switch (questionForm.type) {
    case "CHOICE":
      parentCategoryName = "Multiple Choice";
      break;
    case "JUDGE":
      parentCategoryName = "True/False";
      break;
    case "TEXT":
      parentCategoryName = "Short Answer";
      break;
    default:
      return [];
  }
  const parentCategory = categoryTree.value.find(
    (cat) => cat.name === parentCategoryName
  );
  return parentCategory ? parentCategory.children : [];
});

// 表单校验规则
const rules = {
  title: [{ required: true, message: "Please enter question content", trigger: "blur" }],
  type: [{ required: true, message: "Please select question type", trigger: "change" }],
  categoryId: [{ required: true, message: "Please select category", trigger: "change" }],
  difficulty: [
    { required: true, message: "Please select difficulty level", trigger: "change" },
  ],
  score: [{ required: true, message: "Please enter score", trigger: "blur" }],
};

// 初始化表单数据
const initQuestionForm = () => {
  return {
    id: null,
    title: "",
    type: "CHOICE",
    categoryId: "",
    difficulty: "MEDIUM",
    score: 5,
    analysis: "",
    choices: [
      { content: "", isCorrect: false },
      { content: "", isCorrect: false },
    ],
    answer: {
      answer: "",
    },
    multi: false, // 默认不是多选题
  };
};

const questionForm = reactive(initQuestionForm());

// 获取题目列表
const fetchQuestions = async () => {
  loading.value = true;
  try {
    const res = await request.get("/api/questions/list", {
      params: {
        ...searchForm,
        page: pagination.current,
        size: pagination.size,
      },
    });
    questionList.value = res.data.records;
    pagination.total = res.data.total;
    // 清空选择状态
    selectedQuestions.value = [];
  } catch (error) {
    ElMessage.error("Failed to fetch question list");
  } finally {
    loading.value = false;
  }
};

// 获取分类列表
const fetchCategories = async () => {
  try {
    const res = await request.get("/api/categories/tree");
    categoryTree.value = res.data;
    categories.value = res.data;
  } catch (error) {
    ElMessage.error("Failed to fetch category list");
  }
};

// 新增：批量导入相关方法
const showBatchImportDialog = () => {
  batchImportDialogVisible.value = true;
  batchImportStep.value = 0;
};

const resetBatchImport = () => {
  batchImportStep.value = 0;
  selectedFile.value = null;
  previewData.value = [];
  importResult.success = false;
  importResult.title = "";
  importResult.message = "";
  if (uploadRef.value) {
    uploadRef.value.clearFiles();
  }
};

// 下载Excel模板
const downloadTemplate = async () => {
  try {
    const response = await fetch("/api/questions/batch/template");
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "Question Import Template.xlsx";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
    ElMessage.success("Template downloaded successfully");
  } catch (error) {
    ElMessage.error("Failed to download template");
  }
};

// 文件选择处理
const handleFileChange = (file) => {
  selectedFile.value = file;
};

// 文件上传前验证
const beforeUpload = (file) => {
  const isExcel =
    file.type ===
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
    file.type === "application/vnd.ms-excel";
  const isLt10M = file.size / 1024 / 1024 < 10;

  if (!isExcel) {
    ElMessage.error("Only Excel files are allowed!");
    return false;
  }
  if (!isLt10M) {
    ElMessage.error("File size cannot exceed 10MB!");
    return false;
  }
  return false; // 阻止自动上传
};

// 预览Excel数据
const previewExcelData = async () => {
  if (!selectedFile.value) {
    ElMessage.error("Please select a file first");
    return;
  }

  previewLoading.value = true;
  try {
    const formData = new FormData();
    formData.append("file", selectedFile.value.raw);

    const res = await request.post(
      "/api/questions/batch/preview-excel",
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );

    previewData.value = res.data;
    batchImportStep.value = 1;
    ElMessage.success(`Parsing successful, found ${res.data.length} questions`);
  } catch (error) {
    ElMessage.error(error.message || "Failed to parse file");
  } finally {
    previewLoading.value = false;
  }
};

// 确认导入
const confirmImport = async () => {
  importLoading.value = true;
  try {
    const res = await request.post(
      "/api/questions/batch/import-questions",
      previewData.value
    );

    importResult.success = true;
    importResult.title = "Import Successful!";
    importResult.message = res.data;
    batchImportStep.value = 2;

    // 刷新题目列表
    await fetchQuestions();
    await fetchCategories(); // 重新获取分类数据以更新数量
  } catch (error) {
    importResult.success = false;
    importResult.title = "Import Failed";
    importResult.message = error.message || "An error occurred during import";
    batchImportStep.value = 2;
  } finally {
    importLoading.value = false;
  }
};

// 新增：AI生成相关方法
const showAiGenerateDialog = () => {
  aiGenerateDialogVisible.value = true;
  aiGenerateStep.value = 0;
  resetAiGenerateForm();
};

const resetAiGenerate = () => {
  aiGenerateStep.value = 0;
  aiGenerating.value = false;
  generateProgress.value = 0;
  aiGeneratedData.value = [];
  aiImportResult.success = false;
  aiImportResult.title = "";
  aiImportResult.message = "";
  resetAiGenerateForm();
};

const resetAiGenerateForm = () => {
  Object.assign(aiGenerateForm, {
    topic: "",
    count: 5,
    types: ["CHOICE"],
    difficulty: "MEDIUM",
    categoryId: "",
    includeMultiple: false,
    requirements: "",
  });
};

// 获取所有分类（用于AI生成）
const getAllCategories = () => {
  const allCategories = [];

  // 根据选择的题目类型筛选对应的分类
  if (aiGenerateForm.types && aiGenerateForm.types.length > 0) {
    // 获取主要题目类型（如果选择了多种类型，使用第一种）
    const primaryType = aiGenerateForm.types[0];
    let parentCategoryName = "";

    switch (primaryType) {
      case "CHOICE":
        parentCategoryName = "Multiple Choice";
        break;
      case "JUDGE":
        parentCategoryName = "True/False";
        break;
      case "TEXT":
        parentCategoryName = "Short Answer";
        break;
      default:
        // 如果没有匹配的类型，返回所有分类
        categoryTree.value.forEach((parent) => {
          if (parent.children) {
            allCategories.push(...parent.children);
          }
        });
        return allCategories;
    }

    // 查找对应的父级分类
    const parentCategory = categoryTree.value.find(
      (cat) => cat.name === parentCategoryName
    );
    if (parentCategory && parentCategory.children) {
      allCategories.push(...parentCategory.children);
    }
  } else {
    // 如果没有选择题目类型，返回所有分类
    categoryTree.value.forEach((parent) => {
      if (parent.children) {
        allCategories.push(...parent.children);
      }
    });
  }

  return allCategories;
};

// 获取选中的题目类型文本
const getSelectedTypesText = () => {
  const typeMap = {
    CHOICE: "Multiple Choice",
    JUDGE: "True/False",
    TEXT: "Short Answer",
  };
  return aiGenerateForm.types.map((type) => typeMap[type]).join(", ");
};

// 开始AI生成
const startAiGenerate = async () => {
  // 表单验证
  if (!aiFormRef.value) return;

  const valid = await aiFormRef.value.validate().catch(() => false);
  if (!valid) return;

  aiGenerating.value = true;
  aiGenerateStep.value = 1;
  generateProgress.value = 0;

  // 更详细的进度模拟
  const progressInterval = setInterval(() => {
    if (generateProgress.value < 85) {
      generateProgress.value += Math.random() * 8; // 更慢的进度增长
    }
  }, 1500); // 每1.5秒更新一次

  try {
    const requestData = {
      ...aiGenerateForm,
      types: aiGenerateForm.types.join(","),
    };

    // 增加请求超时时间到3分钟
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 180000); // 3分钟超时

    const res = await request.post(
      "/api/questions/batch/ai-generate",
      requestData,
      {
        signal: controller.signal,
        timeout: 180000, // 3分钟超时
      }
    );

    clearTimeout(timeoutId);
    clearInterval(progressInterval);
    generateProgress.value = 100;

    setTimeout(() => {
      aiGeneratedData.value = res.data;
      aiGenerateStep.value = 2;
      ElMessage.success(`AI generation complete! Generated ${res.data.length} questions`);
    }, 500);
  } catch (error) {
    clearInterval(progressInterval);

    let errorMessage = "Generation failed, please try again later";

    if (error.name === "AbortError" || error.message.includes("timeout")) {
      errorMessage = "AI generation timed out, please try reducing the number of questions or simplifying requirements and try again";
    } else if (error.response?.data?.message) {
      errorMessage = error.response.data.message;
    } else if (error.message) {
      errorMessage = error.message;
    }

    ElMessage.error(errorMessage);

    // 显示重试选项
    setTimeout(() => {
      ElMessageBox.confirm(
        "Would you like to try generating again? You can try reducing the number of questions or simplifying your requirements.",
        "Generation Failed",
        {
          confirmButtonText: "Retry",
          cancelButtonText: "Cancel",
          type: "warning",
        }
      )
        .then(() => {
          // 重置为参数设置步骤
          aiGenerateStep.value = 0;
          generateProgress.value = 0;
        })
        .catch(() => {
          // 用户取消，关闭对话框
          aiGenerateDialogVisible.value = false;
        });
    }, 1000);
  } finally {
    aiGenerating.value = false;
  }
};

// 编辑AI生成的题目
const editAiQuestion = (index) => {
  editingAiQuestionIndex.value = index;
  editingAiQuestion.value = JSON.parse(
    JSON.stringify(aiGeneratedData.value[index])
  );
  editAiQuestionDialogVisible.value = true;
};

// 保存AI题目编辑
const saveAiQuestionEdit = () => {
  if (editingAiQuestionIndex.value >= 0 && editingAiQuestion.value) {
    aiGeneratedData.value[editingAiQuestionIndex.value] = JSON.parse(
      JSON.stringify(editingAiQuestion.value)
    );
    editAiQuestionDialogVisible.value = false;
    ElMessage.success("Question modified successfully");
  }
};

// 确认AI生成题目导入
const confirmAiImport = async () => {
  aiImportLoading.value = true;
  try {
    const res = await request.post(
      "/api/questions/batch/import-questions",
      aiGeneratedData.value
    );

    aiImportResult.success = true;
    aiImportResult.title = "AI Question Import Successful!";
    aiImportResult.message = res.data;
    aiGenerateStep.value = 3;

    // 刷新题目列表
    await fetchQuestions();
    await fetchCategories(); // 重新获取分类数据以更新数量
  } catch (error) {
    aiImportResult.success = false;
    aiImportResult.title = "Import Failed";
    aiImportResult.message = error.message || "An error occurred during import";
    aiGenerateStep.value = 3;
  } finally {
    aiImportLoading.value = false;
  }
};

// 搜索处理
const handleSearch = () => {
  pagination.current = 1;
  fetchQuestions();
};

// 重置搜索
const resetSearch = () => {
  Object.assign(searchForm, {
    keyword: "",
    categoryId: "",
    difficulty: "",
    type: "",
  });
  handleSearch();
};

// 分页处理
const handleSizeChange = (size) => {
  pagination.size = size;
  fetchQuestions();
};

const handleCurrentChange = (current) => {
  pagination.current = current;
  fetchQuestions();
};

// 分类节点点击
const handleNodeClick = (data) => {
  console.log("Clicked category node:", data); // 调试日志

  // 只有子分类（叶子节点）才能查询题目
  // 判断是否为叶子节点：没有children或者children为空数组
  if (!data.children || data.children.length === 0) {
    console.log("Clicked child category, setting category ID:", data.id); // 调试日志
    searchForm.categoryId = data.id;
    handleSearch();
  } else {
    console.log("Clicked parent category, no query executed"); // 调试日志
    // 可以选择展开/折叠父分类节点，但不执行查询
  }
};

// 显示添加对话框
const showAddDialog = () => {
  isEdit.value = false;
  Object.assign(questionForm, initQuestionForm());
  dialogVisible.value = true;
};

// 显示编辑对话框
const showEditDialog = (row) => {
  isEdit.value = true;
  // 深拷贝数据
  Object.assign(questionForm, JSON.parse(JSON.stringify(row)));
  dialogVisible.value = true;
};

// 题目类型改变处理
const onTypeChange = () => {
  if (questionForm.type === "CHOICE") {
    questionForm.choices = [
      { content: "", isCorrect: false },
      { content: "", isCorrect: false },
    ];
  } else {
    questionForm.answer = { answer: "" };
  }
};

// 添加选项
const addChoice = () => {
  if (questionForm.choices.length < 6) {
    questionForm.choices.push({ content: "", isCorrect: false });
  }
};

// 删除选项
const removeChoice = (index) => {
  if (questionForm.choices.length > 2) {
    questionForm.choices.splice(index, 1);
  }
};

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return;

  const valid = await formRef.value.validate().catch(() => false);
  if (!valid) return;

  submitting.value = true;
  try {
    if (isEdit.value) {
      await request.put(`/api/questions/${questionForm.id}`, questionForm);
      ElMessage.success("Question updated successfully");
    } else {
      await request.post("/api/questions", questionForm);
      ElMessage.success("Question added successfully");
    }

    dialogVisible.value = false;
    await fetchQuestions();
    await fetchCategories(); // 重新获取分类数据以更新数量
  } catch (error) {
    ElMessage.error(error.message || "Operation failed");
  } finally {
    submitting.value = false;
  }
};

// 删除题目
const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm("Are you sure you want to delete this question?", "Prompt", {
      confirmButtonText: "Confirm",
      cancelButtonText: "Cancel",
      type: "warning",
    });

    await request.delete(`/api/questions/${row.id}`);
    ElMessage.success("Deleted successfully");
    await fetchQuestions();
    await fetchCategories(); // 重新获取分类数据以更新数量
  } catch (error) {
    if (error !== "cancel") {
      ElMessage.error("Deletion failed");
    }
  }
};

// 工具方法
const getQuestionTypeText = (type) => {
  const typeMap = {
    CHOICE: "Multiple Choice",
    JUDGE: "True/False",
    TEXT: "Short Answer",
  };
  return typeMap[type] || type;
};

const getQuestionTypeTag = (type) => {
  const tagMap = {
    CHOICE: "primary",
    JUDGE: "success",
    TEXT: "warning",
  };
  return tagMap[type] || "info";
};

const getDifficultyText = (difficulty) => {
  const difficultyMap = {
    EASY: "Easy",
    MEDIUM: "Medium",
    HARD: "Hard",
  };
  return difficultyMap[difficulty] || difficulty;
};

const getDifficultyType = (difficulty) => {
  const typeMap = {
    EASY: "success",
    MEDIUM: "warning",
    HARD: "danger",
  };
  return typeMap[difficulty] || "info";
};

// 监听AI生成表单中题目类型的变化
watch(
  () => aiGenerateForm.types,
  (newTypes, oldTypes) => {
    // 如果题目类型发生变化，重置分类选择
    if (
      newTypes &&
      oldTypes &&
      JSON.stringify(newTypes) !== JSON.stringify(oldTypes)
    ) {
      aiGenerateForm.categoryId = "";
      // 提示用户重新选择分类
      nextTick(() => {
        ElMessage.info("Question type has been changed, please reselect the corresponding category");
      });
    }
  },
  { deep: true }
);

// 初始化
onMounted(() => {
  fetchCategories();
  fetchQuestions();
});

// 新增：重置分类筛选
const resetCategoryFilter = () => {
  searchForm.categoryId = "";
  handleSearch();
};

// 新增：批量删除
const selectedQuestions = ref([]);
const handleBatchDelete = async () => {
  if (selectedQuestions.value.length === 0) {
    ElMessage.warning("Please select the questions to delete first");
    return;
  }

  try {
    await ElMessageBox.confirm(
      `Are you sure you want to delete the selected ${selectedQuestions.value.length} questions? This operation cannot be undone.`,
      "Batch Delete Confirmation",
      {
        confirmButtonText: "Confirm Delete",
        cancelButtonText: "Cancel",
        type: "warning",
        dangerouslyUseHTMLString: false,
      }
    );

    // 批量删除API调用
    const deletePromises = selectedQuestions.value.map((id) =>
      request.delete(`/api/questions/${id}`)
    );

    await Promise.all(deletePromises);

    ElMessage.success(`Successfully deleted ${selectedQuestions.value.length} questions`);
    selectedQuestions.value = [];
    await fetchQuestions();
    await fetchCategories(); // 重新获取分类数据以更新数量
  } catch (error) {
    if (error !== "cancel") {
      ElMessage.error("Batch deletion failed: " + (error.message || "Unknown error"));
    }
  }
};

// 新增：题目选择处理
const handleSelectionChange = (selection) => {
  selectedQuestions.value = selection.map((item) => item.id);
};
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
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.1);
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

.search-bar {
  background: white;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

/* 搜索栏按钮间距优化 */
.search-bar .el-button {
  margin-right: 8px;
}

.search-bar .el-button:last-child {
  margin-right: 0;
}

.search-bar .el-dropdown {
  margin-right: 0;
}

/* 新增：两行布局样式 */
.search-row {
  margin-bottom: 15px;
}

.action-row {
  margin-bottom: 0;
}

.action-buttons {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.action-buttons .el-button,
.action-buttons .el-dropdown {
  margin-right: 0;
}

.content-wrapper {
  display: flex;
  gap: 20px;
}

.question-section {
  flex: 1;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.question-list {
  padding: 20px;
}

.category-section {
  width: 300px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.category-header {
  padding: 20px;
  border-bottom: 1px solid #eee;
}

.category-header h3 {
  margin: 0;
  color: #333;
}

.category-list {
  padding: 20px;
}

.custom-tree-node {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.category-count {
  color: #999;
  font-size: 12px;
}

.pagination {
  margin-top: 20px;
  text-align: center;
}

.choice-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.choice-item .el-input {
  flex: 1;
}

/* 新增：批量导入样式 */
.batch-import-container {
  padding: 20px 0;
}

.step-content {
  margin-top: 30px;
}

.upload-step {
  text-align: center;
}

.upload-actions {
  margin: 20px 0;
}

.step-actions {
  margin-top: 30px;
  text-align: center;
}

.preview-step {
  max-height: 600px;
  overflow-y: auto;
}

.choice-preview {
  margin: 2px 0;
  font-size: 13px;
}

.correct-choice {
  color: #67c23a;
  font-weight: bold;
}

/* 新增：AI生成样式 */
.ai-generate-container {
  padding: 20px 0;
}

.params-step .form-tip {
  font-size: 12px;
  color: #999;
  margin-top: 5px;
}

.generating-step {
  text-align: center;
  padding: 40px 20px;
}

.generating-content h3 {
  margin: 20px 0 10px;
  color: #333;
}

.generating-content p {
  color: #666;
  margin: 5px 0;
}

.loading-icon {
  animation: rotation 1s linear infinite;
  color: #409eff;
  margin-bottom: 20px;
}

@keyframes rotation {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.ai-preview-step {
  max-height: 700px;
  overflow-y: auto;
}

.preview-tips {
  margin-bottom: 15px;
}

.question-title {
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 5px;
  border-radius: 4px;
  transition: background-color 0.2s;
}

.question-title:hover {
  background-color: #f5f7fa;
}

.edit-icon {
  opacity: 0;
  transition: opacity 0.2s;
  color: #409eff;
}

.question-title:hover .edit-icon {
  opacity: 1;
}

.answer-preview {
  color: #606266;
  font-size: 13px;
}

.choice-edit-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.choice-edit-item .el-input {
  flex: 1;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .app-container {
    flex-direction: column;
  }

  .sidebar {
    width: 100%;
    height: auto;
  }

  .content-wrapper {
    flex-direction: column;
  }

  .category-section {
    width: 100%;
  }
}
</style>