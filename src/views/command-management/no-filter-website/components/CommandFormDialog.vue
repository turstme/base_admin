<template>
  <AppDrawer
    v-model="visible"
    :title="isEdit ? '编辑免过滤网站列表指令' : '新增免过滤网站列表指令'"
    :meta="drawerMeta"
    tip="下发方式：WebService · idc_command"
    size="720px"
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-position="top"
      class="command-form"
    >
      <div class="fgroup">
        <SubTitle title="指令标识" class="sub-title" />
        <div class="fgrid">
          <el-row>
            <el-col :span="12">
              <el-form-item label="版本号" prop="version">
                <el-input
                  v-model="form.version"
                  maxlength="32"
                  placeholder="固定 3.2"
                />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="省ID" prop="provinceId">
                <el-select
                  v-model="form.provinceId"
                  clearable
                  placeholder="选填, GB/T 2260 数字码"
                >
                  <el-option
                    v-for="item in PROVINCE_OPTIONS"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="指令来源" prop="source">
                <el-select v-model="form.source" placeholder="请选择指令来源">
                  <el-option
                    v-for="item in COMMAND_SOURCE_OPTIONS"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="操作类型" prop="operationType">
                <el-select
                  v-model="form.operationType"
                  placeholder="请选择操作类型"
                >
                  <el-option
                    v-for="item in OPERATION_TYPE_OPTIONS"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="IDC/ISP经营者ID" prop="idcId">
                <el-input
                  v-model="form.idcId"
                  maxlength="128"
                  placeholder="如 粤B1-20230115"
                />
                <div class="field-hint">
                  该指令生效的经营者许可证号，如 粤B1-20230115
                </div>
              </el-form-item>
            </el-col>
          </el-row>
        </div>
      </div>

      <div class="fgroup">
        <SubTitle title="列表内容" class="sub-title" />
        <div class="fgrid">
          <el-row>
            <el-col :span="12">
              <el-form-item label="类型" prop="type">
                <el-select
                  v-model="form.type"
                  placeholder="请选择类型"
                  @change="syncLevel"
                >
                  <el-option
                    v-for="item in SITE_LIST_TYPE_OPTIONS"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="指令优先级" prop="level">
                <el-select
                  v-model="form.level"
                  placeholder="选择类型后自动带出"
                >
                  <el-option
                    v-for="item in NO_FILTER_LEVEL_OPTIONS"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="列表内容" prop="contents">
                <el-input
                  v-model="form.contents"
                  type="textarea"
                  :rows="3"
                  maxlength="256"
                  show-word-limit
                  :placeholder="contentsPlaceholder"
                />
                <div class="field-hint">
                  类型选「域名」时填免过滤域名，选「IP」时填免过滤 IP，最长 256
                  字符
                </div>
              </el-form-item>
            </el-col>
          </el-row>
        </div>
      </div>
    </el-form>

    <template #footer>
      <el-button @click="visible = false">取 消</el-button>
      <el-button
        type="primary"
        :loading="loading || submitting"
        @click="handleSubmit"
      >
        {{ isEdit ? "保 存" : "下 发" }}
      </el-button>
    </template>
  </AppDrawer>
</template>

<script setup lang="ts" name="NoFilterCommandForm">
/**
 * 免过滤网站列表指令「新增 / 编辑」表单
 * (接口规范 9.4.1.15 免过滤网站列表指令 noFilter)
 */
import type { FormInstance, FormRules } from "element-plus";
import {
  COMMAND_SOURCE_OPTIONS,
  DEFAULT_COMMAND_VERSION,
  DEFAULT_OPERATION_TYPE,
  NO_FILTER_LEVEL_BY_TYPE,
  NO_FILTER_LEVEL_OPTIONS,
  OPERATION_TYPE_OPTIONS,
  SITE_LIST_TYPE_OPTIONS,
} from "@/constant/command";
import { PROVINCE_OPTIONS } from "@/constant/province";
import SubTitle from "@/components/TableTitle/InfoTitle.vue";
import AppDrawer from "@/components/AppDrawer/index.vue";

/** 下发给列表页的指令数据 */
export interface NoFilterCommandDraft {
  version: string;
  provinceId: string;
  source: string;
  idcId: string;
  /** 操作类型: 0-新增 1-删除 */
  operationType: string;
  /** 类型: 1-域名 2-IP */
  type: string;
  /** 列表内容: 域名或 IP */
  contents: string;
  /** 指令优先级(8.10) */
  level: string;
}

const props = withDefaults(
  defineProps<{
    mode?: "create" | "edit";
    /** 编辑态回填数据(由列表行转换而来) */
    initial?: NoFilterCommandDraft | null;
    /** 父组件提交中(接口请求期间禁用按钮) */
    loading?: boolean;
  }>(),
  { mode: "create", initial: null, loading: false }
);

const visible = defineModel<boolean>({ default: false });

const emit = defineEmits<{
  (e: "success", draft: NoFilterCommandDraft): void;
}>();

const formRef = ref<FormInstance>();
const submitting = ref(false);

const isEdit = computed(() => props.mode === "edit");

/** 免过滤网站列表指令新增表单 */
interface NoFilterCommandForm {
  version: string;
  provinceId: string;
  source: string;
  idcId: string;
  operationType: string;
  type: string;
  contents: string;
  level: string;
}

const createForm = (): NoFilterCommandForm => ({
  version: DEFAULT_COMMAND_VERSION,
  provinceId: "",
  source: "",
  idcId: "",
  operationType: DEFAULT_OPERATION_TYPE,
  type: "",
  contents: "",
  level: "",
});

const form = reactive(createForm()) as NoFilterCommandForm;

/** 抽屉标题下的元信息(原型中放指令类型/校验等只读提示) */
const drawerMeta = [
  { label: "指令类型", value: "免过滤网站列表指令" },
  { label: "校验", value: "必填项已校验" },
];

/** 8.10: 免过滤基数为 512, 类型决定唯一优先级 */
const syncLevel = () => {
  form.level = NO_FILTER_LEVEL_BY_TYPE[form.type] ?? "";
};

const contentsPlaceholder = computed(() =>
  form.type === "2"
    ? "请输入免过滤 IP，如 202.96.128.86"
    : "请输入免过滤域名，如 www.example.com"
);

const rules: FormRules = {
  version: [
    { required: true, message: "请输入版本号", trigger: "blur" },
    { max: 32, message: "版本号长度不能超过 32", trigger: "blur" },
  ],
  source: [{ required: true, message: "请选择指令来源", trigger: "change" }],
  idcId: [
    { required: true, message: "请填写 IDC/ISP 经营者ID", trigger: "blur" },
    { max: 128, message: "IDC/ISP 经营者ID 长度不能超过 128", trigger: "blur" },
  ],
  operationType: [
    { required: true, message: "请选择操作类型", trigger: "change" },
  ],
  type: [{ required: true, message: "请选择类型", trigger: "change" }],
  contents: [
    {
      required: true,
      message: "请填写列表内容",
      trigger: "blur",
      max: 256,
    },
  ],
  level: [{ required: true, message: "请选择指令优先级", trigger: "change" }],
};

const handleSubmit = async () => {
  const valid = await formRef.value?.validate().catch(() => false);
  if (!valid) return;
  submitting.value = true;
  try {
    emit("success", {
      version: form.version,
      provinceId: form.provinceId,
      source: form.source,
      idcId: form.idcId,
      operationType: form.operationType,
      type: form.type,
      contents: form.contents.trim(),
      level: form.level,
    });
    visible.value = false;
  } finally {
    submitting.value = false;
  }
};

watch(visible, (val: boolean) => {
  if (!val) return;
  const next =
    isEdit.value && props.initial
      ? {
          version: props.initial.version ?? DEFAULT_COMMAND_VERSION,
          provinceId: props.initial.provinceId ?? "",
          source: props.initial.source ?? "",
          idcId: props.initial.idcId ?? "",
          operationType: props.initial.operationType ?? DEFAULT_OPERATION_TYPE,
          type: props.initial.type ?? "",
          contents: props.initial.contents ?? "",
          level: props.initial.level ?? "",
        }
      : createForm();
  Object.assign(form, next);
  nextTick(() => {
    formRef.value?.clearValidate();
  });
});
</script>

<style scoped lang="scss">
@use "@/styles/command-form";
</style>
