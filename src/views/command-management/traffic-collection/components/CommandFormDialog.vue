<template>
  <AppDrawer
    v-model="visible"
    :title="isEdit ? '编辑流采指令' : '新增流采指令'"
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
              <el-form-item label="采集方式" prop="collectType">
                <el-select
                  v-model="form.collectType"
                  placeholder="请选择采集方式"
                >
                  <el-option
                    v-for="item in COLLECT_TYPE_OPTIONS"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
                <div class="field-hint">采集方式指上报报文格式</div>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="流量数据使用者" prop="dataArea">
                <el-select
                  v-model="form.dataArea"
                  placeholder="请选择流量数据使用者"
                >
                  <el-option
                    v-for="item in DATA_AREA_OPTIONS"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="指令轮巡标示" prop="cycleType">
                <el-select
                  v-model="form.cycleType"
                  placeholder="请选择指令轮巡标示"
                >
                  <el-option
                    v-for="item in CYCLE_TYPE_OPTIONS"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
        </div>
      </div>

      <div class="fgroup">
        <SubTitle title="采集规则（rule）" class="sub-title">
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
                  :prop="`rules.${index}.ruleType`"
                >
                  <el-select
                    v-model="rule.ruleType"
                    placeholder="请选择规则类型"
                  >
                    <el-option
                      v-for="item in RULE_TYPE_OPTIONS"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item
                  label="生效时间"
                  :prop="`rules.${index}.startTime`"
                  :rules="ruleStartTimeRules"
                >
                  <el-date-picker
                    v-model="rule.startTime"
                    type="datetime"
                    value-format="YYYY-MM-DD HH:mm:ss"
                    placeholder="yyyy-MM-dd HH:mm:ss"
                    style="width: 100%"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item
                  label="失效时间"
                  :prop="`rules.${index}.endTime`"
                  :rules="ruleEndTimeRules(rule)"
                >
                  <el-date-picker
                    v-model="rule.endTime"
                    type="datetime"
                    value-format="YYYY-MM-DD HH:mm:ss"
                    placeholder="yyyy-MM-dd HH:mm:ss"
                    style="width: 100%"
                  />
                </el-form-item>
              </el-col>
              <el-col v-if="isSnortRule(rule)" :span="24">
                <el-form-item
                  label="Snort 规则"
                  :prop="`rules.${index}.snortRule`"
                  :rules="snortRuleRules(rule)"
                >
                  <el-input
                    v-model="rule.snortRule"
                    type="textarea"
                    :rows="3"
                    placeholder='alert tcp any any -> any 80 (msg:"demo"; sid:1000001;)'
                  />
                  <div class="field-hint">
                    按 snort 2.9 语法填写，下发报文中以 base64 编码该节点
                  </div>
                </el-form-item>
              </el-col>
              <template v-else>
                <el-col :span="24">
                  <el-form-item
                    label="域名"
                    :prop="`rules.${index}.domain`"
                    :rules="domainRules"
                  >
                    <el-input
                      v-model="rule.domain"
                      maxlength="256"
                      placeholder="如 *.fast-tunnel.net，不涉及留空"
                    />
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="域名正向匹配">
                    <el-select v-model="rule.domainPositive">
                      <el-option
                        v-for="item in POSITIVE_OPTIONS"
                        :key="item.value"
                        :label="item.label"
                        :value="item.value"
                      />
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item
                    label="URL"
                    :prop="`rules.${index}.url`"
                    :rules="urlRules"
                  >
                    <el-input
                      v-model="rule.url"
                      maxlength="2732"
                      placeholder="精确匹配的完整 URL，不涉及留空"
                    />
                    <div class="field-hint">下发报文中以 base64 编码该节点</div>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="URL正向匹配">
                    <el-select v-model="rule.urlPositive">
                      <el-option
                        v-for="item in POSITIVE_OPTIONS"
                        :key="item.value"
                        :label="item.label"
                        :value="item.value"
                      />
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="源 IP 段">
                    <el-input
                      v-model="rule.srcIp"
                      placeholder="如 10.1.0.0-10.1.0.255"
                    />
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="源 IP 正向匹配">
                    <el-select v-model="rule.srcIpPositive">
                      <el-option
                        v-for="item in POSITIVE_OPTIONS"
                        :key="item.value"
                        :label="item.label"
                        :value="item.value"
                      />
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="源端口">
                    <el-input-number
                      v-model="rule.srcPort"
                      :min="1"
                      :max="65535"
                      :step="1"
                      :precision="0"
                      controls-position="right"
                      placeholder="源 IP 为空时不可填"
                    />
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="目的 IP 段">
                    <el-input
                      v-model="rule.destIp"
                      placeholder="如 45.132.88.0-45.132.88.255"
                    />
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="目的 IP 正向匹配">
                    <el-select v-model="rule.destIpPositive">
                      <el-option
                        v-for="item in POSITIVE_OPTIONS"
                        :key="item.value"
                        :label="item.label"
                        :value="item.value"
                      />
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="目的端口">
                    <el-input-number
                      v-model="rule.destPort"
                      :min="1"
                      :max="65535"
                      :step="1"
                      :precision="0"
                      controls-position="right"
                      placeholder="目的 IP 为空时不可填"
                    />
                  </el-form-item>
                </el-col>
              </template>
              <el-col :span="24">
                <el-form-item label="传输层协议">
                  <el-select
                    v-model="rule.protocolType"
                    clearable
                    placeholder="请选择传输层协议"
                  >
                    <el-option
                      v-for="item in TRANSPORT_PROTOCOL_OPTIONS"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="应用层协议">
                  <el-select
                    v-model="rule.applicationProtocol"
                    clearable
                    placeholder="不涉及留空"
                  >
                    <el-option
                      v-for="item in APPLICATION_PROTOCOL_OPTIONS"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="业务协议">
                  <el-select
                    v-model="rule.businessProtocol"
                    clearable
                    placeholder="不涉及留空"
                  >
                    <el-option
                      v-for="item in BUSINESS_PROTOCOL_OPTIONS"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
          </div>
        </div>
      </div>

      <div class="fgroup">
        <SubTitle title="采集参数" class="sub-title" />
        <div class="fgrid">
          <el-row>
            <el-col :span="12">
              <el-form-item label="采集方向" prop="collectWay">
                <el-select
                  v-model="form.collectWay"
                  placeholder="请选择采集方向"
                >
                  <el-option
                    v-for="item in COLLECT_WAY_OPTIONS"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="采集比例(%)" prop="proportion">
                <el-input-number
                  v-model="form.proportion"
                  :min="1"
                  :max="100"
                  :step="1"
                  :precision="0"
                  controls-position="right"
                />
                <div class="field-hint">
                  按百分比填写，下发时换算为小数（如 25 → 0.25）
                </div>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="存储量(MB)">
                <el-input-number
                  v-model="form.storageAmount"
                  :min="0"
                  :max="MAX_STORAGE_AMOUNT"
                  :step="1024"
                  :precision="0"
                  controls-position="right"
                  placeholder="不填为持续采集"
                />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="存储时长(天)">
                <el-input-number
                  v-model="form.saveTime"
                  :min="0"
                  :max="MAX_SAVE_TIME"
                  :step="30"
                  :precision="0"
                  controls-position="right"
                  placeholder="不填默认 6 个月"
                />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="日志记录" prop="log">
                <el-select v-model="form.log" placeholder="请选择日志记录方式">
                  <el-option
                    v-for="item in LOG_RECORD_OPTIONS"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="日志上传" prop="report">
                <el-select
                  v-model="form.report"
                  placeholder="请选择是否上传日志"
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
          </el-row>
        </div>
      </div>

      <div class="fgroup">
        <SubTitle title="日志与还原" class="sub-title" />
        <div class="fgrid">
          <el-row>
            <el-col :span="12">
              <el-form-item label="文件还原" prop="dataRecovery">
                <el-select
                  v-model="form.dataRecovery"
                  placeholder="请选择是否支持文件还原"
                >
                  <el-option
                    v-for="item in IS_OR_NOT_OPTIONS"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="协议扩展信息报送" prop="protocolReport">
                <el-select
                  v-model="form.protocolReport"
                  placeholder="请选择是否报送"
                >
                  <el-option
                    v-for="item in IS_OR_NOT_OPTIONS"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col v-if="isProtocolReport" :span="24">
              <el-form-item
                label="协议扩展信息报送类型"
                prop="protocolReportType"
                required
              >
                <el-input
                  v-model="form.protocolReportType"
                  maxlength="512"
                  placeholder="如 1|2|3|4|12"
                />
                <div class="field-hint">多值以 | 分隔，报送时拼成字符串</div>
              </el-form-item>
            </el-col>
          </el-row>
        </div>
      </div>

      <div class="fgroup">
        <SubTitle title="生效范围" class="sub-title" />
        <div class="fgrid">
          <el-row>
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
                  placeholder="如 44010001，多个以逗号分隔"
                />
                <div class="field-hint">
                  下发报文中拆分为可重复的 houseId 节点
                </div>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="用户ID">
                <el-input
                  v-model="form.userId"
                  placeholder="选填，多个以逗号分隔"
                />
                <div class="field-hint">
                  下发报文中拆分为可重复的 userid 节点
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

<script setup lang="ts" name="CollectCommandForm">
/**
 * 流采指令「新增」表单(接口规范 9.4 表 9-4-31 流量采集指令)
 * 点「下发」后由父组件调用后端接口创建指令。
 */
import type { FormInstance, FormRules } from "element-plus";
import {
  APPLICATION_PROTOCOL_OPTIONS,
  BUSINESS_PROTOCOL_OPTIONS,
  COLLECT_TYPE_OPTIONS,
  COLLECT_WAY_OPTIONS,
  COMMAND_SOURCE_OPTIONS,
  CYCLE_TYPE_OPTIONS,
  DATA_AREA_OPTIONS,
  DEFAULT_COMMAND_VERSION,
  DEFAULT_POSITIVE,
  IS_OR_NOT_OPTIONS,
  LOG_RECORD_OPTIONS,
  POSITIVE_OPTIONS,
  RULE_TYPE_OPTIONS,
  TRANSPORT_PROTOCOL_OPTIONS,
  UPLOAD_OPTIONS,
} from "@/constant/command";
import SubTitle from "@/components/TableTitle/InfoTitle.vue";
import AppDrawer from "@/components/AppDrawer/index.vue";
import { endOfDayAfter, startOfToday } from "@/utils/datetime";

/** 规范中的 rule 节点(表 9-4-31: 起止时间属 rule 级, 每条规则单独配置) */
export interface CollectRuleDraft {
  ruleType: string;
  /** yyyy-MM-dd HH:mm:ss, 规范 rule.startTime(必填) */
  startTime: string;
  /** yyyy-MM-dd HH:mm:ss, 规范 rule.endTime(必填) */
  endTime: string;
  snortRule: string;
  domain: string;
  domainPositive: string;
  url: string;
  urlPositive: string;
  srcIp: string;
  srcIpPositive: string;
  srcPort?: number;
  destIp: string;
  destIpPositive: string;
  destPort?: number;
  protocolType: string;
  applicationProtocol: string;
  businessProtocol: string;
}

/** 下发给列表页的指令数据(列表展示所需字段) */
export interface CollectCommandDraft {
  version: string;
  source: string;
  collectType: string;
  dataArea: string;
  cycleType: string;
  rules: CollectRuleDraft[];
  collectWay: string;
  /** 小数形式, 0.01 表示 1% */
  proportion: number;
  storageAmount?: number;
  saveTime?: number;
  log: string;
  report: string;
  /** 0-是 1-否 */
  dataRecovery: string;
  /** 0-是 1-否 */
  protocolReport: string;
  protocolReportType: string;
  idcId: string;
  houseId: string;
  userIds: string[];
}

const visible = defineModel<boolean>({ default: false });

const props = withDefaults(
  defineProps<{
    mode?: "create" | "edit";
    initial?: CollectCommandDraft | null;
    loading?: boolean;
  }>(),
  { mode: "create", initial: null, loading: false }
);

const isEdit = computed(() => props.mode === "edit");

const emit = defineEmits<{
  (e: "success", draft: CollectCommandDraft): void;
}>();

const formRef = ref<FormInstance>();
const submitting = ref(false);

/** 单条指令最多可挂的采集规则数 */
const MAX_RULE_COUNT = 100;

/** 规范 storageAmount 长整型长 20, 受 JS 安全整数上限约束 */
const MAX_STORAGE_AMOUNT = Number.MAX_SAFE_INTEGER;

/** saveTime 后端为 int32(天), 上限取 2^31-1 */
const MAX_SAVE_TIME = 2147483647;

const createRule = (): CollectRuleDraft => ({
  ruleType: "2",
  startTime: startOfToday(),
  endTime: endOfDayAfter(30),
  snortRule: "",
  domain: "",
  domainPositive: DEFAULT_POSITIVE,
  url: "",
  urlPositive: DEFAULT_POSITIVE,
  srcIp: "",
  srcIpPositive: DEFAULT_POSITIVE,
  srcPort: undefined,
  destIp: "",
  destIpPositive: DEFAULT_POSITIVE,
  destPort: undefined,
  protocolType: "1",
  applicationProtocol: "",
  businessProtocol: "",
});

const createForm = () => ({
  version: DEFAULT_COMMAND_VERSION,
  source: "200",
  collectType: "1",
  dataArea: "1",
  cycleType: "2",
  rules: [createRule()],
  collectWay: "3",
  proportion: 100,
  storageAmount: undefined as number | undefined,
  saveTime: undefined as number | undefined,
  log: "1",
  report: "1",
  dataRecovery: "0",
  protocolReport: "0",
  protocolReportType: "",
  idcId: "",
  houseId: "",
  userId: "",
});

const form = reactive(createForm());

const drawerMeta = [
  { label: "指令类型", value: "流量采集指令" },
  { label: "校验", value: "必填项已校验" },
];

/** ruleType: 1-snort规则 2-一般规则 */
const isSnortRule = (rule: CollectRuleDraft) => rule.ruleType === "1";

/** protocolReport: 0-是 1-否, 报送类型仅在「是」时填写并必填 */
const isProtocolReport = computed(() => form.protocolReport === "0");

const requiredIf = (condition: () => boolean, message: string) => ({
  validator: (
    _rule: unknown,
    value: unknown,
    callback: (error?: Error) => void
  ) => {
    if (!condition()) return callback();
    const empty =
      value === undefined ||
      value === null ||
      value === "" ||
      (Array.isArray(value) && value.length === 0);
    return empty ? callback(new Error(message)) : callback();
  },
  trigger: "change" as const,
});

const ruleStartTimeRules = [
  { required: true, message: "请选择生效时间", trigger: "change" },
];

/** 规范长度: rule.domain 256 / rule.url 2732 */
const domainRules = [
  { max: 256, message: "域名长度不能超过 256", trigger: "blur" },
];

const urlRules = [
  { max: 2732, message: "URL 长度不能超过 2732", trigger: "blur" },
];

/** 每行独立校验: 失效时间必填且晚于生效时间(时间串可直接按字典序比较) */
const ruleEndTimeRules = (rule: CollectRuleDraft) => [
  { required: true, message: "请选择失效时间", trigger: "change" },
  {
    validator: (
      _rule: unknown,
      value: unknown,
      callback: (error?: Error) => void
    ) => {
      if (!value || !rule.startTime) return callback();
      return String(value) <= rule.startTime
        ? callback(new Error("失效时间需晚于生效时间"))
        : callback();
    },
    trigger: "change" as const,
  },
];

/** 每行独立校验: 仅 snort 规则需要填 Snort 报文 */
const snortRuleRules = (rule: CollectRuleDraft) => [
  requiredIf(() => isSnortRule(rule), "请输入 Snort 规则"),
];

const rules: FormRules = {
  version: [
    { required: true, message: "请输入版本号", trigger: "blur" },
    { max: 32, message: "版本号长度不能超过 32", trigger: "blur" },
  ],
  source: [{ required: true, message: "请选择指令来源", trigger: "change" }],
  collectType: [
    { required: true, message: "请选择采集方式", trigger: "change" },
  ],
  dataArea: [
    { required: true, message: "请选择流量数据使用者", trigger: "change" },
  ],
  cycleType: [
    { required: true, message: "请选择指令轮巡标示", trigger: "change" },
  ],
  collectWay: [
    { required: true, message: "请选择采集方向", trigger: "change" },
  ],
  proportion: [{ required: true, message: "请填写采集比例", trigger: "blur" }],
  log: [{ required: true, message: "请选择日志记录方式", trigger: "change" }],
  report: [
    { required: true, message: "请选择是否上传日志", trigger: "change" },
  ],
  dataRecovery: [
    { required: true, message: "请选择是否支持文件还原", trigger: "change" },
  ],
  protocolReport: [
    {
      required: true,
      message: "请选择是否报送协议扩展信息",
      trigger: "change",
    },
  ],
  protocolReportType: [
    requiredIf(() => isProtocolReport.value, "请填写协议扩展信息报送类型"),
    {
      pattern: /^\d+(\|\d+)*$/,
      message: "报送类型为数字, 多值以 | 分隔",
      trigger: "blur",
    },
    { max: 512, message: "报送类型长度不能超过 512", trigger: "blur" },
  ],
  idcId: [
    { required: true, message: "请填写 IDC/ISP经营者ID", trigger: "blur" },
    { max: 128, message: "IDC/ISP经营者ID 长度不能超过 128", trigger: "blur" },
  ],
  houseId: [{ required: true, message: "请填写机房ID", trigger: "blur" }],
};

const buildRule = (rule: CollectRuleDraft): CollectRuleDraft => {
  const isSnort = isSnortRule(rule);
  return {
    ruleType: rule.ruleType,
    startTime: rule.startTime,
    endTime: rule.endTime,
    snortRule: isSnort ? rule.snortRule : "",
    domain: isSnort ? "" : rule.domain,
    domainPositive: rule.domainPositive,
    url: isSnort ? "" : rule.url,
    urlPositive: rule.urlPositive,
    srcIp: isSnort ? "" : rule.srcIp,
    srcIpPositive: rule.srcIpPositive,
    srcPort: isSnort ? undefined : rule.srcPort,
    destIp: isSnort ? "" : rule.destIp,
    destIpPositive: rule.destIpPositive,
    destPort: isSnort ? undefined : rule.destPort,
    protocolType: rule.protocolType,
    applicationProtocol: rule.applicationProtocol,
    businessProtocol: rule.businessProtocol,
  };
};

const handleAddRule = () => {
  if (form.rules.length >= MAX_RULE_COUNT) return;
  form.rules.push(createRule());
};

const handleRemoveRule = (index: number) => {
  if (form.rules.length <= 1) return;
  form.rules.splice(index, 1);
};

const handleSubmit = async () => {
  const valid = await formRef.value?.validate().catch(() => false);
  if (!valid) return;
  submitting.value = true;
  try {
    emit("success", {
      version: form.version,
      source: form.source,
      collectType: form.collectType,
      dataArea: form.dataArea,
      cycleType: form.cycleType,
      rules: form.rules.map(buildRule),
      collectWay: form.collectWay,
      proportion: Number((form.proportion / 100).toFixed(4)),
      storageAmount: form.storageAmount,
      saveTime: form.saveTime,
      log: form.log,
      report: form.report,
      dataRecovery: form.dataRecovery,
      protocolReport: form.protocolReport,
      protocolReportType: isProtocolReport.value ? form.protocolReportType : "",
      idcId: form.idcId,
      houseId: form.houseId,
      userIds: form.userId
        .split(/[,，\s]+/)
        .map((item: string) => item.trim())
        .filter(Boolean),
    });
    visible.value = false;
  } finally {
    submitting.value = false;
  }
};

/** 编辑态: 用列表行回填表单(采集比例表单按百分比, 回填时由小数放大 100 倍) */
const applyInitial = (draft: CollectCommandDraft) => {
  Object.assign(form, {
    version: draft.version,
    source: draft.source,
    collectType: draft.collectType,
    dataArea: draft.dataArea,
    cycleType: draft.cycleType,
    rules:
      draft.rules.length > 0
        ? draft.rules.map((rule) => ({ ...rule }))
        : [createRule()],
    collectWay: draft.collectWay,
    proportion: Math.min(
      100,
      Math.max(1, Math.round(Number(draft.proportion || 0) * 100))
    ),
    storageAmount: draft.storageAmount,
    saveTime: draft.saveTime,
    log: draft.log,
    report: draft.report,
    dataRecovery: draft.dataRecovery,
    protocolReport: draft.protocolReport,
    protocolReportType: draft.protocolReportType,
    idcId: draft.idcId,
    houseId: draft.houseId,
    userId: draft.userIds.join(","),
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
