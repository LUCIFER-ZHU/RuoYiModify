<template>
  <div class="app-container">
    <el-card class="box-card">
      <el-form
        :model="queryParams"
        ref="queryRef"
        :inline="true"
        v-show="showSearch"
        label-width="80px"
        @submit.prevent
      >
        <el-form-item label="标题" prop="title">
          <el-input
            v-model="queryParams.title"
            placeholder="请输入标题"
            clearable
            style="width: 200px"
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <el-form-item label="编写人" prop="userName">
          <el-input
            v-model="queryParams.userName"
            placeholder="请输入编写人"
            clearable
            style="width: 180px"
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <el-form-item label="创建时间" prop="createDate">
          <el-date-picker
            v-model="queryParams.createDate"
            type="date"
            placeholder="请选择创建时间"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            clearable
            style="width: 180px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
          <el-button icon="Refresh" @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>

      <el-row :gutter="10">
        <el-col :span="1.5">
          <el-button type="primary" plain icon="Plus" @click="handleAdd">新增</el-button>
        </el-col>
        <right-toolbar v-model:showSearch="showSearch" @queryTable="getList" />
      </el-row>
    </el-card>

    <el-card class="box-card">
      <el-table v-horizontal-scroll border v-loading="loading" :data="recordList" max-height="700">
        <el-table-column label="标题" align="center" prop="title" min-width="200" show-overflow-tooltip />
        <el-table-column label="编写人" align="center" prop="userName" width="120" show-overflow-tooltip />
        <el-table-column label="备注" align="center" prop="remark" min-width="160" show-overflow-tooltip />
        <el-table-column label="创建时间" align="center" prop="createTime" width="180">
          <template #default="scope">
            <span>{{ parseTime(scope.row.createTime) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="更新时间" align="center" prop="updateTime" width="180">
          <template #default="scope">
            <span>{{ parseTime(scope.row.updateTime) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" align="center" fixed="right" width="220">
          <template #default="scope">
            <div class="action-buttons">
              <el-button link type="primary" icon="View" @click="handleDetail(scope.row)">详情</el-button>
              <el-button link type="warning" icon="Edit" @click="handleUpdate(scope.row)">修改</el-button>
              <el-button link type="danger" icon="Delete" @click="handleDelete(scope.row)">删除</el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <pagination
        v-show="total > 0"
        :total="total"
        v-model:page="queryParams.current"
        v-model:limit="queryParams.size"
        @pagination="getList"
      />
    </el-card>

    <FormDialog
      v-model:visible="formOpen"
      :edit-data="formData"
      :mode="formMode"
      @submit-success="handleSubmit"
    />
  </div>
</template>

<script setup name="MeettingReviewRecords">
import {
  listMeettingReviewRecords,
  getMeettingReviewRecords,
  delMeettingReviewRecords
} from '@/api/Website/meettingReviewRecords'
import FormDialog from '@/views/Website/components/meettingReviewRecords/formDialog.vue'

const { proxy } = getCurrentInstance()

/** 列表数据 */
const recordList = ref([])
/** 加载状态 */
const loading = ref(true)
/** 是否显示搜索区 */
const showSearch = ref(true)
/** 总条数 */
const total = ref(0)
/** 弹窗开关 */
const formOpen = ref(false)
/** 弹窗模式：add / edit / detail */
const formMode = ref('add')
/** 弹窗数据 */
const formData = ref(null)

const queryParams = reactive({
  current: 1,
  size: 10,
  title: undefined,
  userName: undefined,
  createDate: undefined
})

/**
 * 查询会议复盘记录列表
 * @returns {Promise<void>}
 */
async function getList() {
  loading.value = true
  try {
    const res = await listMeettingReviewRecords(queryParams)
    const page = res.data || {}
    recordList.value = page.records || []
    total.value = Number(page.total) || 0
  } catch (error) {
    console.error('获取会议复盘记录列表失败:', error)
    recordList.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

/**
 * 搜索按钮操作
 * @returns {void}
 */
function handleQuery() {
  queryParams.current = 1
  getList()
}

/**
 * 重置按钮操作
 * @returns {void}
 */
function resetQuery() {
  queryParams.title = undefined
  queryParams.userName = undefined
  queryParams.createDate = undefined
  proxy.resetForm('queryRef')
  handleQuery()
}

/**
 * 新增按钮操作
 * @returns {void}
 */
function handleAdd() {
  formData.value = null
  formMode.value = 'add'
  formOpen.value = true
}

/**
 * 打开详情/编辑弹窗（先拉详情）
 * @param {Object} row - 行数据
 * @param {'edit'|'detail'} mode - 弹窗模式
 * @returns {Promise<void>}
 */
async function openFormByDetail(row, mode) {
  if (!row?.id) {
    proxy.$modal.msgWarning('无法获取记录ID')
    return
  }
  try {
    const res = await getMeettingReviewRecords(row.id)
    formData.value = res.data || { ...row }
    formMode.value = mode
    formOpen.value = true
  } catch (error) {
    console.error('获取会议复盘记录详情失败:', error)
  }
}

/**
 * 详情按钮操作
 * @param {Object} row - 行数据
 * @returns {void}
 */
function handleDetail(row) {
  openFormByDetail(row, 'detail')
}

/**
 * 修改按钮操作
 * @param {Object} row - 行数据
 * @returns {void}
 */
function handleUpdate(row) {
  openFormByDetail(row, 'edit')
}

/**
 * 删除按钮操作
 * @param {Object} row - 行数据
 * @returns {Promise<void>}
 */
async function handleDelete(row) {
  const title = row.title || row.id
  try {
    await proxy.$modal.confirm(`是否确认删除标题为「${title}」的会议复盘记录？`)
    await delMeettingReviewRecords(row.id)
    proxy.$modal.msgSuccess('删除成功')
    await getList()
  } catch (error) {
    // 用户取消确认弹窗时不视为异常
    if (error !== 'cancel' && error !== 'close') {
      console.error('删除会议复盘记录失败:', error)
    }
  }
}

/**
 * 提交成功后刷新列表
 * @returns {void}
 */
function handleSubmit() {
  getList()
}

getList()
</script>

<style lang="scss" scoped>
.action-buttons {
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>
