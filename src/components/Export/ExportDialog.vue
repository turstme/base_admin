<template>
  <el-dialog
    v-model="exportData.open"
    :title="exportData.title"
    width="500px"
    append-to-body
  >
    <el-form
      ref="formRef"
      label-position="top"
      label-width="100px"
      :model="form"
      :rules="rules"
    >
      <el-form-item label="导出格式" prop="type">
        <el-radio-group v-model="form.type">
          <el-radio label="xlsx">XLSX(Excel)</el-radio>
          <el-radio label="csv">CSV</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="导出数量（上限：50000）" prop="count">
        <el-input-number
          v-model="form.count"
          controls-position="right"
          :min="1"
          :max="50000"
        />
      </el-form-item>
      <el-form-item label="文件名称" prop="name">
        <el-input v-model="form.name" />
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button
          type="primary"
          :loading="exportData.loading"
          @click="submitForm"
        >
          确 定
        </el-button>
        <el-button @click="exportData.open = false">取 消</el-button>
      </div>
    </template>
  </el-dialog>
</template>
<script setup name="ExportDialog">
import { getToken } from "@/utils/auth";
const { proxy } = getCurrentInstance();

const emits = defineEmits(["success"]);

/*** 导出参数 */
const exportData = reactive({
  // 是否显示弹出层
  open: false,
  // 弹出层标题
  title: "导出",
  // 导出url
  url: "",
  // 导出参数
  params: {},
  // 导出loading
  loading: false,
});

const form = reactive({
  type: "xlsx",
  count: 10000,
  name: "",
});
const formRef = ref(ElForm);
const rules = reactive({
  name: [{ required: true, message: "请输入文件名称", trigger: "blur" }],
  count: [{ required: true, message: "请输入导出数量", trigger: "blur" }],
  type: [{ required: true, message: "请选择导出格式", trigger: "change" }],
});

/** 提交 */
function submitForm() {
  formRef.value.validate((valid) => {
    if (valid) {
      // 导出
      const fileName = `${form.name}.${form.type}`;
      proxy.download(
        exportData.url + `?fileName=${fileName}&exportNum=${form.count}`,
        exportData.params
      );
      close();
    }
  });
}

const close = () => {
  exportData.url = "";
  exportData.params = {};
  exportData.open = false;
};

const open = ({ fileName, url, params = {} }) => {
  form.name = fileName + new Date().getTime();
  exportData.url = url;
  exportData.params = params;
  exportData.open = true;
};

defineExpose({
  open,
});
</script>
<style scoped lang="scss"></style>
