<template>
  <AppDrawer
    v-model="visible"
    :title="isEdit ? '编辑违法网站列表指令' : '新增违法网站列表指令'"
    :meta="drawerMeta"
    tip="下发方式：WebService · idc_command"
    size="760px"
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
        <SubTitle title="黑名单列表" class="sub-title">
          <template #btn>
            <el-button
              link
              type="primary"
              :disabled="form.blackList.length >= MAX_LIST_COUNT"
              @click="handleAddItem"
            >
              添加黑名单
            </el-button>
          </template>
        </SubTitle>
        <div class="fgrid">
          <div
            v-for="(item, index) in form.blackList"
            :key="index"
            class="rule-item"
          >
            <div class="rule-item__header">
              <span class="rule-item__title">黑名单 {{ index + 1 }}</span>
              <el-button
                v-if="form.blackList.length > 1"
                link
                type="danger"
                @click="handleRemoveItem(index)"
              >
                删除
              </el-button>
            </div>
            <el-row>
              <el-col :span="12">
                <el-form-item
                  label="类型"
                  :prop="`blackList.${index}.type`"
                  :rules="itemTypeRules"
                >
                  <el-select
                    v-model="item.type"
                    placeholder="请选择类型"
                    @change="syncLevel(index)"
                  >
                    <el-option
                      v-for="option in SITE_LIST_TYPE_OPTIONS"
                      :key="option.value"
                      :label="option.label"
                      :value="option.value"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item
                  label="指令优先级"
                  :prop="`blackList.${index}.level`"
                  :rules="itemLevelRules"
                >
                  <el-select
                    v-model="item.level"
                    placeholder="选择类型后自动带出"
                  >
                    <el-option
                      v-for="option in BLACKLIST_LEVEL_OPTIONS"
                      :key="option.value"
                      :label="option.label"
                      :value="option.value"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item
                  label="列表内容"
                  :prop="`blackList.${index}.contents`"
                  :rules="itemContentsRules"
                >
                  <el-input
                    v-model="item.contents"
                    type="textarea"
                    :rows="2"
                    maxlength="256"
                    show-word-limit
                    :placeholder="contentsPlaceholder(item)"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item
                  label="入黑名单原因"
                  :prop="`blackList.${index}.reason`"
                  :rules="itemReasonRules"
                >
                  <el-input
                    v-model="item.reason"
                    maxlength="128"
                    show-word-limit
                    placeholder="如 传播违法违规信息"
                  />
                </el-form-item>
              </el-col>
            </el-row>
          </div>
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

<script setup lang="ts" name="BlacklistCommandForm">
/**
 * 违法网站列表指令「新增」表单(接口规范 9.4.1.16 违法网站列表指令 blacklist)
 * 与免过滤网站列表指令的差异: 列表项包在可重复的 blackList 子节点里, 且多一个
 * 必填的「入黑名单原因」(reason)。点「下发」后由父组件调用后端接口创建指令。
 */
import type { FormInstance, FormRules } from "element-plus";
import {
  BLACKLIST_LEVEL_BY_TYPE,
  BLACKLIST_LEVEL_OPTIONS,
  COMMAND_SOURCE_OPTIONS,
  DEFAULT_COMMAND_VERSION,
  DEFAULT_OPERATION_TYPE,
  OPERATION_TYPE_OPTIONS,
  SITE_LIST_TYPE_OPTIONS,
} from "@/constant/command";
import { PROVINCE_OPTIONS } from "@/constant/province";
import SubTitle from "@/components/TableTitle/InfoTitle.vue";
import AppDrawer from "@/components/AppDrawer/index.vue";

/** 规范未限制列表项个数, 参考过滤指令规则上限取值, 防止演示时无限添加 */
const MAX_LIST_COUNT = 100;

/** 单个黑名单列表项(表9-4-19 blackList, 可重复) */
export interface BlacklistItemDraft {
  /** 类型: 1-域名 2-IP */
  type: string;
  /** 列表内容: 域名或 IP */
  contents: string;
  /** 指令优先级(8.10) */
  level: string;
  /** 入黑名单原因 */
  reason: string;
}

/** 下发给列表页的指令数据 */
export interface BlacklistCommandDraft {
  version: string;
  provinceId: string;
  source: string;
  idcId: string;
  /** 操作类型: 0-新增 1-删除 */
  operationType: string;
  blackList: BlacklistItemDraft[];
}

const props = withDefaults(
  defineProps<{
    /** 弹框模式: create=新增 edit=编辑 */
    mode?: "create" | "edit";
    /** 编辑时的回填数据(null 表示新增) */
    initial?: BlacklistCommandDraft | null;
    /** 父组件提交中 */
    loading?: boolean;
  }>(),
  { mode: "create", initial: null, loading: false }
);

const visible = defineModel<boolean>({ default: false });

const emit = defineEmits<{
  (e: "success", draft: BlacklistCommandDraft): void;
}>();

const formRef = ref<FormInstance>();
const submitting = ref(false);

const isEdit = computed(() => props.mode === "edit");

/** 违法网站列表指令新增表单 */
interface BlacklistCommandForm {
  version: string;
  provinceId: string;
  source: string;
  idcId: string;
  operationType: string;
  blackList: BlacklistItemDraft[];
}

const createItem = (): BlacklistItemDraft => ({
  type: "",
  contents: "",
  level: "",
  reason: "",
});

const createForm = (): BlacklistCommandForm => ({
  version: DEFAULT_COMMAND_VERSION,
  provinceId: "",
  source: "",
  idcId: "",
  operationType: DEFAULT_OPERATION_TYPE,
  blackList: [createItem()],
});

const form = reactive(createForm()) as BlacklistCommandForm;

/** 抽屉标题下的元信息(原型中放指令类型/校验等只读提示) */
const drawerMeta = [
  { label: "指令类型", value: "违法网站列表指令" },
  { label: "校验", value: "必填项已校验" },
];

/** 8.10: 违法网站基数为 0, 类型决定唯一优先级 */
const syncLevel = (index: number) => {
  const item = form.blackList[index];
  if (!item) return;
  item.level = BLACKLIST_LEVEL_BY_TYPE[item.type] ?? "";
};

const contentsPlaceholder = (item: BlacklistItemDraft) =>
  item.type === "2"
    ? "请输入违法网站 IP，如 202.96.128.86"
    : "请输入违法网站域名，如 www.example.com";

const handleAddItem = () => {
  if (form.blackList.length >= MAX_LIST_COUNT) return;
  form.blackList.push(createItem());
};

const handleRemoveItem = (index: number) => {
  if (form.blackList.length <= 1) return;
  form.blackList.splice(index, 1);
  nextTick(() => {
    formRef.value?.clearValidate();
  });
};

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
};

/** 列表项校验: 条数动态, 逐项挂在对应 el-form-item 上 */
const itemTypeRules = [
  { required: true, message: "请选择类型", trigger: "change" },
];
const itemLevelRules = [
  { required: true, message: "请选择指令优先级", trigger: "change" },
];
const itemContentsRules = [
  { required: true, message: "请填写列表内容", trigger: "blur" },
  { max: 256, message: "列表内容最长 256 字符", trigger: "blur" },
];
const itemReasonRules = [
  { required: true, message: "请填写入黑名单原因", trigger: "blur" },
  { max: 128, message: "入黑名单原因最长 128 字符", trigger: "blur" },
];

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
      blackList: form.blackList.map((item) => ({
        type: item.type,
        contents: item.contents.trim(),
        level: item.level,
        reason: item.reason.trim(),
      })),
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
          blackList: props.initial.blackList.length
            ? props.initial.blackList.map((item) => ({ ...item }))
            : [createItem()],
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
