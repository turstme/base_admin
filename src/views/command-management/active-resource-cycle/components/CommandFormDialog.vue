<template>
  <AppDrawer
    v-model="visible"
    :title="isEdit ? '编辑活跃资源上报周期指令' : '新增活跃资源上报周期指令'"
    :meta="drawerMeta"
    tip="报文根节点 findDomainCycle · reportTime 须为 5 的整数倍"
    size="620px"
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-position="top"
      class="command-form"
    >
      <div class="fgroup">
        <SubTitle title="基础信息" class="sub-title" />
        <div class="fgrid">
          <el-row>
            <el-col :span="12">
              <el-form-item label="版本号" prop="version">
                <el-input v-model="form.version" placeholder="如 3.2" />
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
            <el-col :span="12">
              <el-form-item label="上报省份" prop="provinceId">
                <el-select
                  v-model="form.provinceId"
                  clearable
                  filterable
                  placeholder="请选择上报省份"
                >
                  <el-option
                    v-for="item in PROVINCE_OPTIONS"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
                <div class="field-hint">选填</div>
              </el-form-item>
            </el-col>
          </el-row>
        </div>
      </div>

      <div class="fgroup">
        <SubTitle title="上报内容（findDomainCycle）" class="sub-title" />
        <div class="fgrid">
          <el-row>
            <el-col :span="12">
              <el-form-item label="机房ID" prop="houseId">
                <el-input
                  v-model="form.houseId"
                  placeholder="长整型，如 4403001"
                />
                <div class="field-hint">选填，留空表示该省份全部机房</div>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="上报周期（分钟）" prop="reportTime">
                <el-input
                  v-model="form.reportTime"
                  placeholder="0 ~ 1440，5 的整数倍"
                >
                  <template #append>{{ REPORT_TIME_UNIT }}</template>
                </el-input>
                <div class="field-hint">
                  从 00:00 起算，必须为 {{ REPORT_TIME_STEP }} 分钟的整数倍； 0
                  表示不统计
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

<script setup lang="ts" name="ActiveResourceCycleCommandForm">
/**
 * 活跃资源上报周期指令「新增 / 编辑」表单(接口规范 9.4.1.8)
 * 表 9-4-10 仅 3 个节点: provinceId / houseId / reportTime
 */
import type { FormInstance, FormRules } from "element-plus";
import {
  COMMAND_SOURCE_OPTIONS,
  DEFAULT_COMMAND_VERSION,
  DEFAULT_OPERATION_TYPE,
  OPERATION_TYPE_OPTIONS,
  REPORT_TIME_MAX,
  REPORT_TIME_MIN,
  REPORT_TIME_STEP,
  REPORT_TIME_UNIT,
} from "@/constant/command";
import { PROVINCE_OPTIONS } from "@/constant/province";
import SubTitle from "@/components/TableTitle/InfoTitle.vue";
import AppDrawer from "@/components/AppDrawer/index.vue";

/** 下发给列表页的指令数据 */
export interface ActiveResourceCycleCommandDraft {
  version: string;
  provinceId: string;
  source: string;
  operationType: string;
  houseId: string;
  /** 上报周期(分钟), 字符串形式提交, 由父组件转 number */
  reportTime: string;
}

const props = withDefaults(
  defineProps<{
    mode?: "create" | "edit";
    /** 编辑态回填数据(由列表行转换而来) */
    initial?: ActiveResourceCycleCommandDraft | null;
    /** 父组件提交中(接口请求期间禁用按钮) */
    loading?: boolean;
  }>(),
  { mode: "create", initial: null, loading: false }
);

const visible = defineModel<boolean>({ default: false });

const emit = defineEmits<{
  (e: "success", draft: ActiveResourceCycleCommandDraft): void;
}>();

const formRef = ref<FormInstance>();
const submitting = ref(false);

const isEdit = computed(() => props.mode === "edit");

const createForm = (): ActiveResourceCycleCommandDraft => ({
  version: DEFAULT_COMMAND_VERSION,
  provinceId: "",
  source: "",
  operationType: DEFAULT_OPERATION_TYPE,
  houseId: "",
  reportTime: "",
});

const form = reactive<ActiveResourceCycleCommandDraft>(createForm());

const drawerMeta = [
  { label: "指令类型", value: "活跃资源上报周期指令" },
  { label: "校验", value: "必填项已校验" },
];

/** 长整型文本框: 只允许数字, 可限定范围 */
const validateNumberText = (
  label: string,
  options: {
    required?: boolean;
    maxLength?: number;
    min?: number;
    max?: number;
  }
) => ({
  validator: (
    _rule: unknown,
    value: unknown,
    callback: (error?: Error) => void
  ) => {
    const text = String(value ?? "").trim();
    if (!text) {
      return options.required
        ? callback(new Error(`请填写${label}`))
        : callback();
    }
    if (!/^\d+$/.test(text)) return callback(new Error(`${label}须为数字`));
    if (options.maxLength && text.length > options.maxLength) {
      return callback(
        new Error(`${label}长度不能超过 ${options.maxLength} 位`)
      );
    }
    const num = Number(text);
    if (options.min !== undefined && num < options.min) {
      return callback(new Error(`${label}不能小于 ${options.min}`));
    }
    if (options.max !== undefined && num > options.max) {
      return callback(new Error(`${label}不能大于 ${options.max}`));
    }
    return callback();
  },
  trigger: "blur" as const,
});

const rules: FormRules = {
  version: [{ required: true, message: "请输入版本号", trigger: "blur" }],
  source: [{ required: true, message: "请选择指令来源", trigger: "change" }],
  operationType: [
    { required: true, message: "请选择操作类型", trigger: "change" },
  ],
  houseId: [validateNumberText("机房ID", { maxLength: 32 })],
  reportTime: [
    validateNumberText("上报周期", {
      required: true,
      min: REPORT_TIME_MIN,
      max: REPORT_TIME_MAX,
    }),
    {
      validator: (
        _rule: unknown,
        value: unknown,
        callback: (error?: Error) => void
      ) => {
        const text = String(value ?? "").trim();
        if (!text || !/^\d+$/.test(text)) return callback();
        return Number(text) % REPORT_TIME_STEP === 0
          ? callback()
          : callback(
              new Error(`上报周期必须为 ${REPORT_TIME_STEP} 分钟的整数倍`)
            );
      },
      trigger: "blur" as const,
    },
  ],
};

const handleSubmit = async () => {
  const valid = await formRef.value?.validate().catch(() => false);
  if (!valid) return;
  submitting.value = true;
  try {
    emit("success", {
      version: form.version.trim(),
      provinceId: form.provinceId,
      source: form.source,
      operationType: form.operationType,
      houseId: form.houseId.trim(),
      reportTime: form.reportTime.trim(),
    });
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
          operationType: props.initial.operationType ?? DEFAULT_OPERATION_TYPE,
          houseId: props.initial.houseId ?? "",
          reportTime: props.initial.reportTime ?? "",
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
