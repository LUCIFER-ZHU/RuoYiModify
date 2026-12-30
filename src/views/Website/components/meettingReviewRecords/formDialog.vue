<template>
  <el-dialog
    v-model="dialogVisible"
    :title="dialogTitle"
    width="1200px"
    append-to-body
    destroy-on-close
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <el-form ref="formRef" :model="formData" :rules="rules" label-width="100px">
      <el-form-item label="标题" prop="title">
        <el-input
          v-model="formData.title"
          placeholder="请输入标题"
          maxlength="200"
          show-word-limit
          :disabled="isDetail"
        />
      </el-form-item>
      <el-form-item label="内容" prop="content">
        <RichTextMn
          :key="richTextKey"
          v-model="formData.content"
          :height="600"
          :disabled="isDetail"
        />
      </el-form-item>
      <el-form-item label="文件路径" prop="filePath">
        <ImageUploadGrid v-model="formData.filePath" :limit="10" :disabled="isDetail" />
      </el-form-item>
      <el-form-item label="备注" prop="remark">
        <el-input
          v-model="formData.remark"
          type="textarea"
          :rows="3"
          placeholder="请输入备注"
          maxlength="500"
          show-word-limit
          :disabled="isDetail"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">{{ isDetail ? '关 闭' : '取 消' }}</el-button>
        <el-button v-if="!isDetail" type="primary" :loading="submitLoading" @click="handleSubmit">确 定</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup name="MeettingReviewRecordsFormDialog">
// Element Plus（消息提示组件）
import { ElMessage } from 'element-plus'
import { addMeettingReviewRecords, updateMeettingReviewRecords } from '@/api/Website/meettingReviewRecords'
import RichTextMn from '@/components/Website/RichText/index.vue'
import { validateAndCollect } from '@/utils/validate'

/**
 * @typedef {Object} FormDialogProps
 * @property {Boolean} visible - 对话框显示状态
 * @property {Object|null} editData - 编辑/详情数据，null 为新增
 * @property {String} mode - 弹窗模式：add / edit / detail
 */
const props = defineProps({
  // 对话框显示状态
  visible: {
    type: Boolean,
    default: false
  },
  // 编辑/详情数据
  editData: {
    type: Object,
    default: null
  },
  // 弹窗模式
  mode: {
    type: String,
    default: 'add',
    validator: (val) => ['add', 'edit', 'detail'].includes(val)
  }
})

const emit = defineEmits(['update:visible', 'submit-success'])

/**
 * 控制对话框显示状态
 * @type {ComputedRef<Boolean>}
 */
const dialogVisible = computed({
  get: () => props.visible,
  set: (val) => emit('update:visible', val)
})

/**
 * 是否为详情模式
 * @type {ComputedRef<Boolean>}
 */
const isDetail = computed(() => props.mode === 'detail')

/**
 * 对话框标题
 * @type {ComputedRef<String>}
 */
const dialogTitle = computed(() => {
  if (props.mode === 'edit') return '编辑会议复盘记录'
  if (props.mode === 'detail') return '会议复盘记录详情'
  return '新增会议复盘记录'
})

const formRef = ref(null)
const submitLoading = ref(false)
const richTextKey = ref(0)

/**
 * 获取初始表单数据
 * @returns {Object} 初始表单数据
 */
function getInitialFormData() {
  return {
    id: null,
    title: '',
    content: '',
    filePath: '',
    remark: ''
  }
}

const formData = ref(getInitialFormData())

/**
 * 校验富文本是否为空
 * @param {Object} _rule - 校验规则
 * @param {string} value - 富文本 HTML
 * @param {Function} callback - 回调
 * @returns {void}
 */
function validateContent(_rule, value, callback) {
  const text = String(value || '')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .trim()
  if (!text) {
    callback(new Error('请输入内容'))
    return
  }
  callback()
}

const rules = {
  title: [{ required: true, message: '请输入标题', trigger: 'blur' }],
  content: [{ required: true, validator: validateContent, trigger: 'blur' }]
}

/**
 * 重置表单
 * @returns {void}
 */
function resetForm() {
  formData.value = getInitialFormData()
  formRef.value?.resetFields()
  richTextKey.value += 1
}

/**
 * 关闭对话框
 * @returns {void}
 */
function handleClose() {
  dialogVisible.value = false
}

/**
 * 提交表单
 * @returns {Promise<void>}
 */
async function handleSubmit() {
  if (submitLoading.value || isDetail.value) return
  try {
    submitLoading.value = true
    const { valid, joined } = await validateAndCollect(formRef.value, '、')
    if (!valid) {
      ElMessage.error(joined || '请检查必填项')
      return
    }

    const payload = {
      id: formData.value.id,
      title: formData.value.title,
      content: formData.value.content,
      filePath: formData.value.filePath || '',
      remark: formData.value.remark || ''
    }

    if (props.mode === 'edit' && payload.id != null) {
      await updateMeettingReviewRecords(payload)
      ElMessage.success('修改成功')
    } else {
      await addMeettingReviewRecords(payload)
      ElMessage.success('新增成功')
    }

    emit('submit-success')
    handleClose()
  } catch (error) {
    console.error('保存会议复盘记录失败:', error)
  } finally {
    submitLoading.value = false
  }
}

watch(
  () => props.visible,
  (newVal) => {
    if (newVal) {
      if (props.editData) {
        formData.value = {
          id: props.editData.id ?? null,
          title: props.editData.title || '',
          content: props.editData.content || '',
          filePath: props.editData.filePath || '',
          remark: props.editData.remark || ''
        }
      } else {
        resetForm()
      }
      richTextKey.value += 1
    } else {
      resetForm()
    }
  },
  { immediate: true }
)
</script>

<style scoped lang="scss">
.dialog-footer {
  text-align: right;
}
</style>
