<template>
  <AppDrawer
    v-model="visible"
    :title="isEdit ? '编辑过滤指令' : '新增过滤指令'"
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
        <SubTitle title="基础信息" class="sub-title" />
        <div class="fgrid">
          <el-row>
            <el-col :span="12">
              <el-form-item label="版本号" prop="version">
                <el-input
                  v-model="form.version"
                  maxlength="32"
                  placeholder="如 3.2"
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
              <el-form-item label="覆盖范围(最多8个)" prop="area">
                <el-select
                  v-model="form.area"
                  multiple
                  collapse-tags
                  :multiple-limit="8"
                  placeholder="1=全国, 否则填 GB/T 2260 码"
                >
                  <el-option
                    v-for="item in AREA_OPTIONS"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                    :disabled="
                      item.value === '1'
                        ? form.area.length > 0 && !form.area.includes('1')
                        : form.area.includes('1')
                    "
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
              <el-form-item label="流量类型" prop="commandType">
                <el-select
                  v-model="form.commandType"
                  placeholder="请选择流量类型"
                >
                  <el-option
                    v-for="item in COMMAND_TRAFFIC_TYPE_OPTIONS"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="指令属主" prop="owner">
                <el-input
                  v-model="form.owner"
                  maxlength="32"
                  placeholder="请输入指令属主"
                />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="IDC/ISP经营者ID" prop="idcId">
                <el-input
                  v-model="form.idcId"
                  maxlength="128"
                  placeholder="如 粤B1-20230115"
                />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="机房ID" prop="houseId">
                <el-input
                  v-model="form.houseId"
                  placeholder="选填, 如 44010001"
                />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="可读标记" prop="visible">
                <el-select v-model="form.visible" placeholder="请选择可读标记">
                  <el-option
                    v-for="item in VISIBLE_OPTIONS"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="批量类型" prop="batchType">
                <el-select
                  v-model="form.batchType"
                  clearable
                  placeholder="选填, 0-否 1-是"
                >
                  <el-option
                    v-for="item in BATCH_TYPE_OPTIONS"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col v-if="isBatch" :span="24">
              <el-form-item label="批量规则文件(CSV)" prop="batchRuleFile">
                <el-input
                  v-model="form.batchRuleFile"
                  type="textarea"
                  :rows="3"
                  placeholder="规则类型|起始值|结束值|操作类型，每行一条"
                />
                <div class="field-hint">
                  下发时按 base64 编码，此处填明文即可
                </div>
              </el-form-item>
            </el-col>
          </el-row>
        </div>
      </div>

      <div class="fgroup">
        <SubTitle title="规则信息" class="sub-title">
          <template #btn>
            <el-button
              link
              type="primary"
              :disabled="form.rules.length >= MAX_RULE_COUNT"
              @click="handleAddRule"
            >
              添加规则
            </el-button>
          </template>
        </SubTitle>
        <div class="fgrid">
          <div
            v-for="(rule, index) in form.rules"
            :key="index"
            class="rule-item"
          >
            <div class="rule-item__header">
              <span class="rule-item__title">规则 {{ index + 1 }}</span>
              <el-button
                v-if="form.rules.length > 1"
                link
                type="danger"
                @click="handleRemoveRule(index)"
              >
                删除
              </el-button>
            </div>
            <el-row>
              <el-col :span="12">
                <el-form-item
                  label="规则类型"
                  :prop="`rules.${index}.subtype`"
                  :rules="ruleSubtypeRules"
                >
                  <el-select
                    v-model="rule.subtype"
                    placeholder="请选择规则类型"
                    @change="handleRuleSubtypeChange(rule)"
                  >
                    <el-option
                      v-for="item in RULE_SUBTYPE_OPTIONS"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item
                  label="匹配方向"
                  :prop="`rules.${index}.positive`"
                  :rules="positiveRules"
                >
                  <el-select
                    v-model="rule.positive"
                    placeholder="请选择匹配方向"
                  >
                    <el-option
                      v-for="item in positiveOptions(rule)"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col v-if="isSnortRule(rule)" :span="24">
                <el-form-item
                  label="Snort 规则"
                  :prop="`rules.${index}.valueStart`"
                  :rules="ruleValueRules"
                >
                  <el-input
                    v-model="rule.valueStart"
                    type="textarea"
                    :rows="2"
                    maxlength="2048"
                    placeholder='alert tcp any any -> any 80 (msg:"demo"; sid:2000001;)'
                  />
                </el-form-item>
              </el-col>
              <template v-else>
                <el-col :span="12">
                  <el-form-item
                    label="规则取值"
                    :prop="`rules.${index}.valueStart`"
                    :rules="ruleValueRules"
                  >
                    <el-input
                      v-model="rule.valueStart"
                      maxlength="2048"
                      :placeholder="ruleValuePlaceholder(rule)"
                    />
                  </el-form-item>
                </el-col>
                <el-col v-if="isRangeRule(rule)" :span="12">
                  <el-form-item
                    label="规则取值结束值"
                    :prop="`rules.${index}.valueEnd`"
                    :rules="ruleValueEndRules"
                  >
                    <el-input
                      v-model="rule.valueEnd"
                      maxlength="128"
                      placeholder="区间规则需填写结束值"
                    />
                  </el-form-item>
                </el-col>
              </template>
              <el-col v-if="isKeywordRule(rule)" :span="24">
                <el-form-item
                  label="关键词匹配范围"
                  :prop="`rules.${index}.keywordRange`"
                >
                  <el-select
                    v-model="rule.keywordRange"
                    clearable
                    placeholder="单选 0/1/2"
                  >
                    <el-option
                      v-for="item in KEYWORD_RANGE_OPTIONS"
                      :key="item.value"
                      :label="`${item.value} ${item.label}`"
                      :value="item.value"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
          </div>

          <el-row>
            <el-col :span="12">
              <el-form-item label="指令优先级" prop="level">
                <el-select
                  v-model="form.level"
                  placeholder="选择规则类型后自动带出, 可修改"
                >
                  <el-option
                    v-for="item in levelOptions"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
                <div class="field-hint">
                  挂多条规则时以低 9 位逐位或自动改写，出现 「NNNN
                  组合规则」即表示已自动计算，无需手工填写
                </div>
              </el-form-item>
            </el-col>
          </el-row>
        </div>
      </div>

      <div class="fgroup">
        <SubTitle title="处置动作" class="sub-title" />
        <div class="fgrid">
          <el-row>
            <el-col :span="12">
              <el-form-item label="处置动作" prop="actionBlock">
                <el-select
                  v-model="form.actionBlock"
                  placeholder="请选择处置动作"
                >
                  <el-option
                    v-for="item in FILTER_BLOCK_OPTIONS"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="过滤原因" prop="actionReason">
                <el-input
                  v-model="form.actionReason"
                  maxlength="128"
                  placeholder="选填"
                />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="日志记录" prop="actionLog">
                <el-select
                  v-model="form.actionLog"
                  placeholder="请选择日志记录"
                >
                  <el-option
                    v-for="item in FILTER_LOG_OPTIONS"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="日志上传" prop="actionReport">
                <el-select
                  v-model="form.actionReport"
                  placeholder="请选择是否上传"
                >
                  <el-option
                    v-for="item in UPLOAD_OPTIONS"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col v-if="isRedirect" :span="24">
              <el-form-item label="重定向地址" prop="actionRedirect">
                <el-input
                  v-model="form.actionRedirect"
                  maxlength="128"
                  placeholder="请输入重定向跳转地址"
                />
                <div class="field-hint">
                  处置动作选「重定向」或「弹窗预警」时必填，下发时 base64 编码
                </div>
              </el-form-item>
            </el-col>
          </el-row>
        </div>
      </div>

      <div class="fgroup">
        <SubTitle title="生效时间" class="sub-title" />
        <div class="fgrid">
          <el-row>
            <el-col :span="12">
              <el-form-item label="生效时间" prop="effectTime">
                <el-date-picker
                  v-model="form.effectTime"
                  type="datetime"
                  placeholder="yyyy-MM-dd HH:mm:ss"
                  value-format="YYYY-MM-DD HH:mm:ss"
                />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="失效时间" prop="expiredTime">
                <el-date-picker
                  v-model="form.expiredTime"
                  type="datetime"
                  placeholder="yyyy-MM-dd HH:mm:ss"
                  value-format="YYYY-MM-DD HH:mm:ss"
                />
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

<script setup lang="ts" name="FilterCommandForm">
/**
 * 过滤指令「新增」表单(接口规范 9.4 过滤指令 filterCommand)
 * 点「下发」后由父组件调用后端接口创建指令。
 */
import type { FormInstance, FormRules } from "element-plus";
import { ElMessage } from "element-plus";
import {
  BATCH_TYPE_OPTIONS,
  COMMAND_SOURCE_OPTIONS,
  COMMAND_TRAFFIC_TYPE_OPTIONS,
  DEFAULT_BATCH_TYPE,
  DEFAULT_COMMAND_VERSION,
  DEFAULT_POSITIVE,
  DEFAULT_VISIBLE,
  FILTER_BLOCK_OPTIONS,
  FILTER_LEVEL_BY_RULE_SUBTYPE,
  FILTER_LEVEL_OPTIONS,
  FILTER_LOG_OPTIONS,
  KEYWORD_RANGE_OPTIONS,
  POSITIVE_OPTIONS,
  RULE_SUBTYPE_OPTIONS,
  UPLOAD_OPTIONS,
  VISIBLE_OPTIONS,
} from "@/constant/command";
import { PROVINCE_OPTIONS } from "@/constant/province";
import SubTitle from "@/components/TableTitle/InfoTitle.vue";
import AppDrawer from "@/components/AppDrawer/index.vue";
import { endOfDayAfter, startOfToday } from "@/utils/datetime";
import { useUserStore } from "@/store";

/** 「覆盖范围」可选值: 1-全国, 其余为省级行政区划代码 */
const AREA_OPTIONS = [{ label: "全国", value: "1" }, ...PROVINCE_OPTIONS];

/** 单条过滤规则(表9-4-13 rule, 可重复) */
export interface FilterRuleDraft {
  /** 规则类型(8.7) */
  subtype: string;
  /** 匹配方向: 1-正向 0-负向(仅 6/7/8/9 支持负向) */
  positive: string;
  valueStart: string;
  valueEnd: string;
  /** 关键词匹配范围: 整型 0/1/2, 单选 */
  keywordRange: string;
}

/** 下发给列表页的指令数据 */
export interface FilterCommandDraft {
  version: string;
  provinceId: string;
  /** 覆盖范围: 1 表示全国, 否则 GB/T 2260 码, 最多 8 个 */
  area: string[];
  source: string;
  commandType: string;
  batchType: string;
  batchRuleFile: string;
  rules: FilterRuleDraft[];
  actionBlock: string;
  actionReason: string;
  actionLog: string;
  actionReport: string;
  actionRedirect: string;
  idcId: string;
  houseId: string;
  owner: string;
  visible: string;
  level: string;
  /** 生效时间 yyyy-MM-dd HH:mm:ss */
  effectTime: string;
  /** 失效时间 yyyy-MM-dd HH:mm:ss */
  expiredTime: string;
}

const visible = defineModel<boolean>({ default: false });

const props = withDefaults(
  defineProps<{
    mode?: "create" | "edit";
    initial?: FilterCommandDraft | null;
    loading?: boolean;
  }>(),
  { mode: "create", initial: null, loading: false }
);

const isEdit = computed(() => props.mode === "edit");

const emit = defineEmits<{
  (e: "success", draft: FilterCommandDraft): void;
}>();

const formRef = ref<FormInstance>();
const submitting = ref(false);
/** 规范中「指令属主」即下发指令的 SMMS 用户名, 新增时默认取当前登录账号 */
const userStore = useUserStore();

/** 表9-4-13 脚注 a: 规则为空时必填可重复, 上限 100 条 */
const MAX_RULE_COUNT = 100;
/** 8.10 备注: 优先级取低 9 位逐位或, 过滤指令基数 1024 */
const FILTER_LEVEL_BASE = 1024;

const createRule = (): FilterRuleDraft => ({
  subtype: "",
  positive: DEFAULT_POSITIVE,
  valueStart: "",
  valueEnd: "",
  keywordRange: "",
});

/** 过滤指令新增表单 */
interface FilterCommandForm {
  version: string;
  provinceId: string;
  area: string[];
  source: string;
  commandType: string;
  owner: string;
  idcId: string;
  houseId: string;
  visible: string;
  batchType: string;
  batchRuleFile: string;
  rules: FilterRuleDraft[];
  actionBlock: string;
  actionReason: string;
  actionLog: string;
  actionReport: string;
  actionRedirect: string;
  level: string;
  effectTime: string;
  expiredTime: string;
}

const createForm = (): FilterCommandForm => ({
  version: DEFAULT_COMMAND_VERSION,
  provinceId: "",
  area: [],
  source: "",
  commandType: "",
  owner: userStore.userInfo.username ?? "",
  idcId: "",
  houseId: "",
  visible: DEFAULT_VISIBLE,
  batchType: DEFAULT_BATCH_TYPE,
  batchRuleFile: "",
  rules: [createRule()],
  actionBlock: "",
  actionReason: "",
  actionLog: "",
  actionReport: "",
  actionRedirect: "",
  level: "",
  effectTime: startOfToday(),
  expiredTime: endOfDayAfter(30),
});

const form = reactive(createForm()) as FilterCommandForm;

/** 抽屉标题下的元信息(原型中放校验/版本等只读提示) */
const drawerMeta = [
  { label: "指令类型", value: "过滤指令" },
  { label: "校验", value: "必填项已校验" },
];

/** 是否批量下发: 0-否 1-是(表9-4-13 batchType) */
const isBatch = computed(() => form.batchType === "1");
/** 规则类型 3-关键字 */
const isKeywordRule = (rule: FilterRuleDraft) => rule.subtype === "3";
/** 规则类型 14-Snort规则 */
const isSnortRule = (rule: FilterRuleDraft) => rule.subtype === "14";
/** 源/目的 IP、源/目的端口为区间取值 */
const isRangeRule = (rule: FilterRuleDraft) =>
  ["4", "5", "6", "7"].includes(rule.subtype);
/** 规范: 仅规则类型 6/7/8/9 支持负向匹配 */
const NEGATIVE_SUBTYPES = ["6", "7", "8", "9"];

/** 匹配方向按规则类型收敛: 其他类型只允许正向 */
const positiveOptions = (rule: FilterRuleDraft) =>
  NEGATIVE_SUBTYPES.includes(rule.subtype)
    ? POSITIVE_OPTIONS
    : POSITIVE_OPTIONS.filter((item) => item.value === "1");

/** 处置动作 2-重定向 3-弹窗预警 时, 重定向地址必填(9-4-13) */
const isRedirect = computed(() => ["2", "3"].includes(form.actionBlock));

const ruleValuePlaceholder = (rule: FilterRuleDraft) => {
  const label = RULE_SUBTYPE_OPTIONS.find(
    (item) => item.value === rule.subtype
  )?.label;
  return label ? `请输入${label}` : "请输入规则取值";
};

/** 组合规则会算出字典外的优先级, 动态补一个选项 */
const levelOptions = computed(() => {
  if (!form.level) return FILTER_LEVEL_OPTIONS;
  if (FILTER_LEVEL_OPTIONS.some((item) => item.value === form.level)) {
    return FILTER_LEVEL_OPTIONS;
  }
  return [
    ...FILTER_LEVEL_OPTIONS,
    { value: form.level, label: `${form.level} 组合规则` },
  ].sort((a, b) => Number(a.value) - Number(b.value));
});

/** 8.10 备注: 多个规则组合按低 9 位逐位或计算 */
const syncLevel = () => {
  const mask = form.rules.reduce((acc, rule) => {
    const code = Number(FILTER_LEVEL_BY_RULE_SUBTYPE[rule.subtype] ?? 0);
    return code ? acc | (code - FILTER_LEVEL_BASE) : acc;
  }, 0);
  const next = mask ? String(FILTER_LEVEL_BASE + mask) : "";
  const changed = next !== form.level;
  form.level = next;
  // 组合规则算出的优先级不在标准字典内, 明确告知已被自动改写
  if (
    changed &&
    next &&
    !FILTER_LEVEL_OPTIONS.some((item) => item.value === next)
  ) {
    ElMessage.info(`已由多条规则组合计算出指令优先级：${next} 组合规则`);
  }
};

const handleAddRule = () => {
  if (form.rules.length >= MAX_RULE_COUNT) return;
  form.rules.push(createRule());
};

const handleRemoveRule = (index: number) => {
  if (form.rules.length <= 1) return;
  form.rules.splice(index, 1);
  syncLevel();
  formRef.value?.clearValidate();
};

/** 规则类型切换后清空不再适用的取值, 并重算指令优先级 */
const handleRuleSubtypeChange = (rule: FilterRuleDraft) => {
  rule.valueStart = "";
  rule.valueEnd = "";
  rule.keywordRange = "";
  if (!NEGATIVE_SUBTYPES.includes(rule.subtype)) rule.positive = "1";
  syncLevel();
};

const isEmptyValue = (value: unknown) =>
  value === "" ||
  value === null ||
  value === undefined ||
  (Array.isArray(value) && value.length === 0);

const requiredIf = (
  condition: () => boolean,
  message: string,
  trigger: "blur" | "change" = "blur"
) => ({
  validator: (
    _rule: unknown,
    value: unknown,
    callback: (e?: Error) => void
  ) => {
    if (condition() && isEmptyValue(value)) {
      callback(new Error(message));
      return;
    }
    callback();
  },
  trigger,
});

const ruleSubtypeRules = [
  { required: true, message: "请选择规则类型", trigger: "change" as const },
];
const positiveRules = [
  { required: true, message: "请选择匹配方向", trigger: "change" as const },
];
const ruleValueRules = [
  { required: true, message: "请输入规则取值", trigger: "blur" as const },
  { max: 2048, message: "规则取值长度不能超过 2048", trigger: "blur" as const },
];
/** 规范 rule.valueEnd 长 128 */
const ruleValueEndRules = [
  {
    max: 128,
    message: "规则取值结束值长度不能超过 128",
    trigger: "blur" as const,
  },
];

const rules: FormRules = {
  version: [
    { required: true, message: "请输入版本号", trigger: "blur" },
    { max: 32, message: "版本号长度不能超过 32", trigger: "blur" },
  ],
  area: [{ required: true, message: "请选择覆盖范围", trigger: "change" }],
  source: [{ required: true, message: "请选择指令来源", trigger: "change" }],
  commandType: [
    { required: true, message: "请选择流量类型", trigger: "change" },
  ],
  owner: [
    { required: true, message: "请输入指令属主", trigger: "blur" },
    { max: 32, message: "指令属主长度不能超过 32", trigger: "blur" },
  ],
  idcId: [
    { required: true, message: "请填写 IDC/ISP 经营者ID", trigger: "blur" },
    { max: 128, message: "IDC/ISP 经营者ID 长度不能超过 128", trigger: "blur" },
  ],
  visible: [{ required: true, message: "请选择可读标记", trigger: "change" }],
  batchRuleFile: [requiredIf(() => isBatch.value, "请填写批量规则文件")],
  level: [{ required: true, message: "请选择指令优先级", trigger: "change" }],
  actionBlock: [
    { required: true, message: "请选择处置动作", trigger: "change" },
  ],
  actionReason: [
    { max: 128, message: "过滤原因长度不能超过 128", trigger: "blur" },
  ],
  actionRedirect: [
    requiredIf(() => isRedirect.value, "请输入重定向地址"),
    { max: 128, message: "重定向地址长度不能超过 128", trigger: "blur" },
  ],
  actionLog: [{ required: true, message: "请选择日志记录", trigger: "change" }],
  actionReport: [
    { required: true, message: "请选择是否上传日志", trigger: "change" },
  ],
  effectTime: [
    { required: true, message: "请选择生效时间", trigger: "change" },
  ],
  expiredTime: [
    { required: true, message: "请选择失效时间", trigger: "change" },
  ],
};

const handleSubmit = async () => {
  const valid = await formRef.value?.validate().catch(() => false);
  if (!valid) return;
  submitting.value = true;
  try {
    emit("success", {
      version: form.version,
      provinceId: form.provinceId,
      area: form.area,
      source: form.source,
      commandType: form.commandType,
      batchType: form.batchType,
      batchRuleFile: isBatch.value ? form.batchRuleFile : "",
      rules: form.rules.map((rule) => ({
        subtype: rule.subtype,
        positive: rule.positive,
        valueStart: rule.valueStart,
        valueEnd: isRangeRule(rule) ? rule.valueEnd : "",
        keywordRange: isKeywordRule(rule) ? rule.keywordRange : "",
      })),
      actionBlock: form.actionBlock,
      actionReason: form.actionReason,
      actionLog: form.actionLog,
      actionReport: form.actionReport,
      actionRedirect: isRedirect.value ? form.actionRedirect : "",
      idcId: form.idcId,
      houseId: form.houseId,
      owner: form.owner,
      visible: form.visible,
      level: form.level,
      effectTime: form.effectTime,
      expiredTime: form.expiredTime,
    });
    visible.value = false;
  } finally {
    submitting.value = false;
  }
};

/** 编辑态: 用列表行回填表单 */
const applyInitial = (draft: FilterCommandDraft) => {
  Object.assign(form, {
    version: draft.version,
    provinceId: draft.provinceId,
    area: [...(draft.area || [])],
    source: draft.source,
    commandType: draft.commandType,
    owner: draft.owner,
    idcId: draft.idcId,
    houseId: draft.houseId,
    visible: draft.visible,
    batchType: draft.batchType,
    batchRuleFile: draft.batchRuleFile,
    rules:
      draft.rules.length > 0
        ? draft.rules.map((rule) => ({ ...rule }))
        : [createRule()],
    actionBlock: draft.actionBlock,
    actionReason: draft.actionReason,
    actionLog: draft.actionLog,
    actionReport: draft.actionReport,
    actionRedirect: draft.actionRedirect,
    level: draft.level,
    effectTime: draft.effectTime,
    expiredTime: draft.expiredTime,
  });
};

watch(visible, (val: boolean) => {
  if (!val) return;
  if (isEdit.value && props.initial) {
    applyInitial(props.initial);
  } else {
    Object.assign(form, createForm());
  }
  nextTick(() => {
    formRef.value?.clearValidate();
  });
});
</script>

<style scoped lang="scss">
@use "@/styles/command-form";
</style>
