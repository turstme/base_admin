<template>
  <el-dialog
    v-model="visible"
    :title="title"
    width="640px"
    align-center
    append-to-body
    destroy-on-close
  >
    <div class="import-panel">
      <div class="import-panel__label">
        指令文件
        <span class="import-panel__required">*</span>
      </div>

      <el-upload
        ref="uploadRef"
        v-model:file-list="fileList"
        class="uploader"
        drag
        :auto-upload="false"
        :limit="1"
        :show-file-list="false"
        accept=".csv"
        :on-change="handleFileChange"
        :on-exceed="handleExceed"
      >
        <div class="uploader__icon">
          <el-icon><upload-filled /></el-icon>
        </div>
        <div class="uploader__text">
          将文件拖到此处，或
          <em>点击选择文件</em>
        </div>
        <div class="uploader__hint">
          仅支持 .csv 格式文件，单次仅可上传 1 个文件
        </div>
      </el-upload>

      <div v-if="pickedFile" class="filecard">
        <span class="filecard__icon">
          <el-icon><document /></el-icon>
        </span>
        <div class="filecard__meta">
          <el-tooltip :content="pickedFile.name" placement="top">
            <div class="filecard__name">{{ pickedFile.name }}</div>
          </el-tooltip>
          <div class="filecard__desc">
            {{ formatSize(pickedFile.size) }} · CSV 文件
          </div>
        </div>
        <el-button link type="primary" @click="handleRemoveFile">
          移除
        </el-button>
      </div>

      <div class="tpl-bar">
        <span class="tpl-bar__text">
          还没有模板？先下载模板，按示例填写后再导入
        </span>
        <el-button
          class="tpl-bar__btn"
          link
          type="primary"
          :loading="downloading"
          @click="handleDownloadTemplate"
        >
          <el-icon v-if="!downloading" class="tpl-bar__btn-icon">
            <download />
          </el-icon>
          下载模板
        </el-button>
      </div>
    </div>

    <template #footer>
      <el-button @click="visible = false">取 消</el-button>
      <el-button type="primary" :loading="submitting" @click="handleSubmit">
        导 入
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts" name="CommandImportDialog">
import { isRequestAborted } from "@/utils/routeRequest";
import { notifyRequestError } from "@/utils/requestNotify";
/**
 * 指令「导入」弹框(流量采集 / 过滤 / 监测 / 免过滤网站列表 / 违法网站列表指令共用)
 * 指令文件按 csv 上传到后端, 由后端解析下发; 导入弹框不收集生效时间。
 */
import { ElMessage } from "element-plus";
import type { UploadFile, UploadUserFile } from "element-plus";
import { Document, Download, UploadFilled } from "@element-plus/icons-vue";
import {
  downloadImportTemplate,
  toBackendCommandType,
} from "@/api/command-management/import-template";
import type { CommandTemplateType } from "@/api/command-management/import-template";
import { importCommands } from "@/api/command-management/command";
import type { CollectImportResult } from "@/api/command-management/command";

/** 导入下发给列表页的数据 */
export interface CommandImportPayload {
  /** 指令文件名 */
  fileName: string;
  /** 后端真实导入结果 */
  result: CollectImportResult;
}

const props = withDefaults(
  defineProps<{
    title?: string;
    /** 下载模板时传给后端的指令类型 */
    templateType?: CommandTemplateType;
  }>(),
  {
    title: "导入指令",
    templateType: "traffic",
  }
);

const visible = defineModel<boolean>({ default: false });

const emit = defineEmits<{
  (e: "success", payload: CommandImportPayload): void;
}>();

/** 仅允许上传 csv 文件, 大小不做限制(业务上通常不超过 300MB) */
const isCsvFile = (file: File) => /\.csv$/i.test(file.name);

/** 文件大小展示: 整数 MB 不保留小数, 小文件按 KB 展示 */
const formatSize = (bytes: number) => {
  const mb = bytes / 1024 / 1024;
  if (mb >= 1) return `${Math.round(mb)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
};

const uploadRef = ref<{ clearFiles: () => void }>();
const fileList = ref<UploadUserFile[]>([]);
const pickedFile = ref<File | null>(null);
const submitting = ref(false);
const downloading = ref(false);
/** 在途导入请求的取消控制器: 关闭弹框即中断接口 */
const importController = ref<AbortController | null>(null);
/** 取消是否由「关闭弹框」触发, 用于区分提示语与真实失败 */
let cancelledByClose = false;

/** 下载对应指令类型的导入模板(模板由后端提供) */
const handleDownloadTemplate = async () => {
  if (downloading.value) return;
  downloading.value = true;
  try {
    await downloadImportTemplate(props.templateType);
  } catch (e: any) {
    if (isRequestAborted(e)) return;
    notifyRequestError(e, "模板下载失败");
  } finally {
    downloading.value = false;
  }
};

/** 本地文件仅做选择与校验, 不上传 */
const handleFileChange = (file: UploadFile) => {
  if (!file.raw) return;
  if (!isCsvFile(file.raw)) {
    ElMessage.warning("仅支持上传 .csv 格式文件");
    handleRemoveFile();
    return;
  }
  pickedFile.value = file.raw;
};

const handleExceed = (files: File[]) => {
  const file = files[0];
  if (!file) return;
  if (!isCsvFile(file)) {
    ElMessage.warning("仅支持上传 .csv 格式文件");
    return;
  }
  pickedFile.value = file;
};

const handleRemoveFile = () => {
  pickedFile.value = null;
  fileList.value = [];
  uploadRef.value?.clearFiles();
};

const resetForm = () => {
  fileList.value = [];
  pickedFile.value = null;
};

const handleSubmit = async () => {
  if (!pickedFile.value) {
    ElMessage.warning("请选择需要导入的指令文件");
    return;
  }
  const controller = new AbortController();
  importController.value = controller;
  submitting.value = true;
  try {
    const result = await importCommands(
      toBackendCommandType(props.templateType),
      pickedFile.value,
      controller.signal
    );
    emit("success", {
      fileName: pickedFile.value.name,
      result,
    });
    visible.value = false;
  } catch (e: any) {
    if (isRequestAborted(e)) {
      if (cancelledByClose) ElMessage.info("已取消导入");
      return;
    }
    notifyRequestError(e, "指令导入失败");
  } finally {
    if (importController.value === controller) importController.value = null;
    submitting.value = false;
  }
};

watch(visible, (val: boolean) => {
  if (val) {
    resetForm();
    cancelledByClose = false;
    return;
  }
  // 关闭弹框(取消按钮 / 右上角 / 遮罩 / ESC)时立即中断在途的导入请求
  if (importController.value) {
    cancelledByClose = true;
    importController.value.abort("import-dialog-closed");
    importController.value = null;
  }
});

// 弹框随页面卸载(如切换路由)时同样中断导入
onBeforeUnmount(() => {
  importController.value?.abort("import-dialog-unmounted");
  importController.value = null;
});
</script>

<style scoped lang="scss">
.import-panel {
  display: flex;
  flex-direction: column;

  &__label {
    margin-bottom: 8px;
    font-size: 14px;
    font-weight: 700;
    color: var(--el-text-color-primary);
  }

  &__required {
    margin-left: 2px;
    color: var(--el-color-danger);
  }
}

.uploader {
  width: 100%;

  :deep(.el-upload),
  :deep(.el-upload-dragger) {
    width: 100%;
  }

  :deep(.el-upload-dragger) {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 168px;
    padding: 22px 24px;
    background-color: color-mix(
      in srgb,
      var(--el-color-primary) 6%,
      transparent
    );
    border: 1px dashed
      color-mix(in srgb, var(--el-color-primary) 40%, transparent);
    border-radius: 10px;
    transition:
      border-color 0.2s ease,
      background-color 0.2s ease;

    &:hover,
    &.is-dragover {
      background-color: color-mix(
        in srgb,
        var(--el-color-primary) 8%,
        transparent
      );
      border-color: var(--el-color-primary);
    }
  }

  &__icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 46px;
    height: 46px;
    font-size: 22px;
    color: var(--el-color-primary);
    background-color: color-mix(
      in srgb,
      var(--el-color-primary) 12%,
      transparent
    );
    border-radius: 50%;
  }

  &__text {
    margin-top: 12px;
    font-size: 14px;
    line-height: 20px;
    color: var(--el-text-color-regular);

    em {
      font-style: normal;
      font-weight: 600;
      color: var(--el-color-primary);
    }
  }

  &__hint {
    margin-top: 4px;
    font-size: 12px;
    line-height: 18px;
    color: var(--el-text-color-secondary);
  }
}

.filecard {
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 10px 12px;
  margin-top: 12px;
  background-color: var(--el-bg-color-overlay);
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 8px;

  &__icon {
    display: flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    font-size: 16px;
    color: var(--el-color-success);
    background-color: color-mix(
      in srgb,
      var(--el-color-success) 12%,
      transparent
    );
    border-radius: 8px;
  }

  &__meta {
    flex: 1;
    min-width: 0;
  }

  &__name {
    overflow: hidden;
    font-size: 13px;
    font-weight: 500;
    line-height: 18px;
    color: var(--el-text-color-primary);
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__desc {
    margin-top: 2px;
    font-size: 12px;
    line-height: 16px;
    color: var(--el-text-color-secondary);
  }
}

.tpl-bar {
  display: flex;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
  padding: 6px 12px;
  margin-top: 12px;
  background-color: var(--el-fill-color-lighter);
  border-radius: 8px;

  &__text {
    font-size: 12px;
    line-height: 18px;
    color: var(--el-text-color-secondary);
  }

  &__btn {
    flex: none;
    font-size: 13px;
  }

  &__btn-icon {
    margin-right: 4px;
  }
}
</style>
