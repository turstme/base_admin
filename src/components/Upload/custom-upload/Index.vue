<template>
  <!-- 拖拽样式 -->
  <el-upload
    v-if="prop.type === 'box'"
    v-model:file-list="fileList"
    :="$attrs"
    multiple
    :show-file-list="prop.limit > 1"
    :limit="prop.limit"
    :on-preview="handlePreview"
    :on-remove="handleRemove"
    :before-remove="beforeRemove"
    :on-progress="hanndleOnProgress"
    :on-success="hanndleOnSuccess"
    :on-error="hanndleOnError"
    :on-exceed="handleExceed"
    :http-request="customUpload"
    action=""
    class="upload-demo upload-box"
    drag
  >
    <el-icon class="el-icon--upload"><upload-filled /></el-icon>
    <div class="el-upload__text">
      拖动此处或
      <em>点击上传</em>
    </div>
  </el-upload>

  <!-- 按钮样式 -->
  <el-upload
    v-else-if="prop.type === 'btn'"
    v-model:file-list="fileList"
    :="$attrs"
    multiple
    :show-file-list="prop.limit > 1"
    :limit="prop.limit"
    :on-preview="handlePreview"
    :on-remove="handleRemove"
    :before-remove="beforeRemove"
    :on-progress="hanndleOnProgress"
    :on-success="hanndleOnSuccess"
    :on-error="hanndleOnError"
    :on-exceed="handleExceed"
    :http-request="customUpload"
    action=""
    class="upload-demo upload-btn"
  >
    <el-button :loading="loading" class="btn-primary">
      {{ prop.text }}
    </el-button>
  </el-upload>
</template>

<script lang="ts" setup>
import { ElMessage, ElMessageBox } from "element-plus";
import type { UploadProps, UploadUserFile } from "element-plus";

const prop = defineProps({
  text: {
    type: String,
    default: "上传文件",
  },
  icon: {
    type: String,
    default: "Upload",
  },
  limit: {
    type: Number,
    default: 999,
  },
  type: {
    type: String,
    default: "box",
  },
  request: {
    type: Function,
    default: () => {
      () => {};
    },
  },
  beforeUpload: {
    type: Function,
    default: undefined,
  },
  // 是否批量一次性上传（所有文件合并为一次接口调用）
  isBatch: {
    type: Boolean,
    default: false,
  },
  // 收集/上传完成后是否清空文件列表（导入场景需保留列表时传 false）
  clearAfterUpload: {
    type: Boolean,
    default: true,
  },
});

const loading = ref(false);
const fileList = ref<UploadUserFile[]>([]);

const emit = defineEmits(["success", "error"]);

// 上传时钩子
const hanndleOnProgress = () => {};
// 失败时钩子
const hanndleOnError = () => {
  loading.value = false;
  // limit=1 时清空列表，让用户可以继续上传
  if (prop.limit === 1) {
    fileList.value = [];
  }
};
// 成功时钩子
const hanndleOnSuccess = () => {
  loading.value = false;
  // limit=1 时清空列表，让用户可以继续上传
  if (prop.limit === 1) {
    fileList.value = [];
  }
};

// 批量上传：收集文件后统一一次性提交
let batchFiles: File[] = [];
let batchTimer: any = null;
const BATCH_DELAY = 300;

// 批量上传执行
const uploadBatch = async () => {
  const files = [...batchFiles];
  batchFiles = [];
  if (files.length === 0) return;

  try {
    loading.value = true;
    const formData = new FormData();
    files.forEach((file) => {
      formData.append("files", file);
    });
    const res = await prop.request(formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    if (!res.code) {
      emit("success", res);
    } else {
      emit("error", res);
    }
  } catch (error) {
    emit("error", error);
  } finally {
    loading.value = false;
    // 上传完成后清空列表，方便继续上传（导入场景可通过 clearAfterUpload=false 保留列表）
    if (prop.clearAfterUpload) {
      fileList.value = [];
    }
  }
};

// 自定义上传
const customUpload = async (option: any) => {
  const { file } = option;
  if (prop.beforeUpload) {
    const beforeResult = prop.beforeUpload(file);
    if (beforeResult === false) {
      fileList.value = fileList.value.filter(
        (f: { name: any }) => f.name !== file.name
      );
      return;
    }
  }

  // 批量模式：收集文件，延迟统一上传
  if (prop.isBatch) {
    batchFiles.push(file);
    if (batchTimer) clearTimeout(batchTimer);
    batchTimer = setTimeout(uploadBatch, BATCH_DELAY);
    return;
  }

  // 单文件逐个上传
  let res = null;
  try {
    loading.value = true;
    const formData = new FormData();
    formData.append("file", file);
    res = await prop.request(formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    if (!res.code) {
      emit("success", res);
    } else {
      emit("error", res);
      // 业务失败也清空，让用户能重新上传
      if (prop.limit === 1) {
        fileList.value = [];
      }
    }
    loading.value = false;
  } catch (error) {
    loading.value = false;
    emit("error", error);
    // 异常失败也清空，让用户能重新上传
    if (prop.limit === 1) {
      fileList.value = [];
    }
  }
};

const handleRemove: UploadProps["onRemove"] = (file: any, uploadFiles: any) => {
  console.log(file, uploadFiles);
};

const handlePreview: UploadProps["onPreview"] = (uploadFile: any) => {
  console.log(uploadFile);
};

const handleExceed: UploadProps["onExceed"] = (
  files: any,
  uploadFiles: any
) => {
  ElMessage.error(
    `上传文件数量不能超过${prop.limit}个，本次选择了${files.length}个文件，总共已有${uploadFiles.length}个文件`
  );
};

const beforeRemove: UploadProps["beforeRemove"] = (uploadFile: any) => {
  return true;
};

// 对外暴露方法
const getFileList = () => {
  return fileList.value;
};

const clearFileList = () => {
  fileList.value = [];
};

defineExpose({
  clearFileList,
  getFileList,
});
</script>

<style lang="scss" scoped>
.upload-demo {
  width: 100%;
}

// 拖拽样式
.upload-box {
  :deep(.el-upload) {
    width: 100%;
  }

  :deep(.el-upload-dragger) {
    width: 100%;
  }
}

// 按钮样式
.upload-btn {
  :deep(.el-upload) {
    display: inline-flex;
  }

  :deep(.el-upload-list) {
    margin-top: 8px;
  }
}
</style>
