<template>
  <div class="app-container">
    <div class="search-bar">
      <SearchPlus
        ref="searchPlusRef"
        :tags="fields"
        :preset-conditions="presetConditions"
        @search="
          () => {
            queryParams.pageNo = 1;
            handleQuery();
          }
        "
        @reset="handleResetQuery"
      />
    </div>

    <el-card shadow="never">
      <template #header>
        <div class="btns">
          <div class="preffixBtns">
            <TableTitle text="过滤指令列表" />
            <el-button class="btn-primary" icon="Plus" @click="openCreate()">
              新 增
            </el-button>
            <el-button
              class="btn-success"
              icon="Upload"
              @click="importVisible = true"
            >
              导 入
            </el-button>
            <el-button
              class="btn-danger"
              icon="Delete"
              :disabled="batchDeleteDisabled"
              @click="handleBatchDelete"
            >
              批量删除
            </el-button>
            <el-button
              class="btn-warning"
              icon="Brush"
              :loading="clearing"
              @click="handleClearAll"
            >
              清 库
            </el-button>
          </div>
          <div class="suffixBtns">
            <vxe-toolbar ref="toolbarRef" custom>
              <template #tools>
                <vxe-button class="toolbar-refresh" @click="handleQuery">
                  <el-icon class="toolbar-refresh__icon"><Refresh /></el-icon>
                  刷 新
                </vxe-button>
              </template>
            </vxe-toolbar>
          </div>
        </div>
      </template>

      <!-- id 同时是「自定义列」本地存储的键, 列布局调整后升版以丢弃旧排序 -->
      <vxe-table
        id="CommandFilterV2"
        ref="tableRef"
        v-loading="loading"
        v-adaptive-height="{ bottomOffset: 140 }"
        align="center"
        :row-config="{ keyField: 'id', height: 40 }"
        :custom-config="{ storage: true }"
        :column-config="{ drag: true, resizable: true }"
        :column-drag-config="{
          isCrossDrag: true,
          showGuidesStatus: true,
          showIcon: false,
          trigger: 'cell',
        }"
        border="inner"
        :data="pageData"
        :cell-class-name="cellClassName"
        highlight-hover-row
        :hover-config="{ className: 'custom-hover-row' }"
        @checkbox-change="handleCheckboxChange"
        @checkbox-all="handleSelectAll"
      >
        <vxe-column
          field="checkbox"
          type="checkbox"
          title="全选"
          width="90"
          fixed="left"
        />
        <vxe-column
          field="batchNo"
          title="批次号"
          min-width="170"
          show-overflow
        />
        <vxe-column
          field="commandId"
          title="指令编号"
          min-width="150"
          show-overflow
        />
        <vxe-column field="cmdStatus" title="指令状态" min-width="200">
          <template #default="scope">
            <CmdStatusCell :value="scope.row.cmdStatus" />
          </template>
        </vxe-column>
        <vxe-column field="operationType" title="操作类型" min-width="110">
          <template #default="scope">
            <EnumTag
              :code="scope.row.operationType"
              :map="FILTER_OPERATION_TYPE_MAP"
              :type-of="getOperationTypeTag"
            />
          </template>
        </vxe-column>
        <vxe-column field="provinceId" title="上报省份" min-width="100">
          <template #default="scope">
            <EnumTag :code="scope.row.provinceId" :map="CHINA_PROVINCE_MAP" />
          </template>
        </vxe-column>
        <vxe-column field="area" title="覆盖范围" min-width="110">
          <template #default="scope">
            <EnumTag
              :code="scope.row.area"
              :label="formatArea(scope.row.area)"
              :map="CHINA_PROVINCE_MAP"
            />
          </template>
        </vxe-column>
        <vxe-column field="source" title="指令来源" min-width="130">
          <template #default="scope">
            <EnumTag :code="scope.row.source" :map="COMMAND_SOURCE_MAP" />
          </template>
        </vxe-column>
        <vxe-column field="commandType" title="流量类型" min-width="110">
          <template #default="scope">
            <EnumTag
              :code="scope.row.commandType"
              :map="COMMAND_TRAFFIC_TYPE_MAP"
            />
          </template>
        </vxe-column>
        <vxe-column field="ruleCards" title="规则" min-width="130">
          <template #default="scope">
            <RuleSummaryCell
              :count="scope.row.rules?.length || 1"
              :cards="toRuleCards(scope.row)"
              :width="420"
            />
          </template>
        </vxe-column>
        <vxe-column field="actionBlock" title="处置动作" min-width="140">
          <template #default="scope">
            <EnumTag
              :code="scope.row.actionBlock"
              :map="FILTER_BLOCK_MAP"
              :type-of="getFilterBlockTag"
            />
          </template>
        </vxe-column>
        <vxe-column field="actionLog" title="日志记录" min-width="100">
          <template #default="scope">
            <EnumTag :code="scope.row.actionLog" :map="FILTER_LOG_MAP" />
          </template>
        </vxe-column>
        <vxe-column field="actionReport" title="日志上传" min-width="100">
          <template #default="scope">
            <EnumTag :code="scope.row.actionReport" :map="UPLOAD_MAP" />
          </template>
        </vxe-column>
        <vxe-column field="level" title="指令优先级" min-width="240">
          <template #default="scope">
            <span>{{ formatLevel(scope.row.level) }}</span>
          </template>
        </vxe-column>
        <vxe-column
          field="effectTime"
          title="生效时间"
          min-width="170"
          show-overflow
          :cell-render="{ name: 'timeSplit' }"
        />
        <vxe-column
          field="expiredTime"
          title="失效时间"
          min-width="170"
          show-overflow
          :cell-render="{ name: 'timeSplit' }"
        />

        <!-- 接口响应字段: 全部默认展示 -->
        <vxe-column field="version" title="接口版本" min-width="90" />
        <vxe-column field="batchType" title="是否批量下发" min-width="120">
          <template #default="scope">
            <EnumTag :code="scope.row.batchType" :map="BATCH_TYPE_MAP" />
          </template>
        </vxe-column>
        <vxe-column
          field="batchRuleFile"
          title="批量下发规则文件"
          min-width="200"
          show-overflow
        />
        <vxe-column
          field="ruleSummary"
          title="规则摘要"
          min-width="220"
          show-overflow
        />
        <vxe-column
          field="idcId"
          title="IDC/ISP经营者ID"
          min-width="160"
          show-overflow
        />
        <vxe-column
          field="houseId"
          title="机房编号"
          min-width="130"
          show-overflow
        />
        <vxe-column
          field="owner"
          title="指令所有者"
          min-width="120"
          show-overflow
        />
        <vxe-column field="visible" title="可读标记" min-width="100">
          <template #default="scope">
            <EnumTag :code="scope.row.visible" :map="VISIBLE_MAP" />
          </template>
        </vxe-column>
        <vxe-column
          field="actionReason"
          title="处置原因"
          min-width="140"
          show-overflow
        />
        <vxe-column
          field="actionRedirect"
          title="重定向地址"
          min-width="200"
          show-overflow
        />
        <vxe-column
          field="timeStamp"
          title="指令时间"
          min-width="170"
          show-overflow
          :cell-render="{ name: 'timeSplit' }"
        />
        <vxe-column
          field="createTime"
          title="创建时间"
          min-width="170"
          show-overflow
          :cell-render="{ name: 'timeSplit' }"
        />
        <vxe-column
          field="updateTime"
          title="更新时间"
          min-width="170"
          show-overflow
          :cell-render="{ name: 'timeSplit' }"
        />
        <vxe-column
          field="dispatchTime"
          title="下发时间"
          min-width="170"
          show-overflow
          :cell-render="{ name: 'timeSplit' }"
        />
        <vxe-column
          field="rawXml"
          title="报文原文"
          :visible="false"
          min-width="110"
        >
          <template #default="{ row }">
            <CodeCell
              :value="row.rawXml"
              type="xml"
              title="报文原文 · rawXml"
            />
          </template>
        </vxe-column>
        <vxe-column field="ruleJson" title="规则 JSON" min-width="110">
          <template #default="{ row }">
            <CodeCell
              :value="row.ruleJson"
              type="json"
              title="规则 JSON · ruleJson"
            />
          </template>
        </vxe-column>

        <vxe-column field="op" title="操作" fixed="right" min-width="150">
          <template #default="scope">
            <div class="op-btns">
              <el-tooltip
                class="box-item"
                effect="dark"
                content="详情"
                placement="top-start"
              >
                <el-button
                  type="primary"
                  size="small"
                  link
                  @click="showDetail(scope.row)"
                >
                  <span
                    class="active-hover-wrapper"
                    @mouseenter="handleMouseEnter(scope.row.id, 'detail')"
                    @mouseleave="handleMouseLeave"
                  >
                    <svg-icon
                      :size="
                        isHovered(scope.row.id, 'detail') ? '18px' : '16px'
                      "
                      :color="
                        isHovered(scope.row.id, 'detail')
                          ? 'var(--el-color-primary)'
                          : 'var(--menu-text)'
                      "
                      icon-class="new_info"
                    />
                  </span>
                </el-button>
              </el-tooltip>
              <el-tooltip
                class="box-item"
                effect="dark"
                content="编辑"
                placement="top-start"
              >
                <el-button
                  type="primary"
                  size="small"
                  link
                  @click="openEdit(scope.row)"
                >
                  <span
                    class="active-hover-wrapper"
                    @mouseenter="handleMouseEnter(scope.row.id, 'edit')"
                    @mouseleave="handleMouseLeave"
                  >
                    <svg-icon
                      :size="isHovered(scope.row.id, 'edit') ? '18px' : '16px'"
                      :color="
                        isHovered(scope.row.id, 'edit')
                          ? 'var(--el-color-primary)'
                          : 'var(--menu-text)'
                      "
                      icon-class="new_edit"
                    />
                  </span>
                </el-button>
              </el-tooltip>
              <el-tooltip
                class="box-item"
                effect="dark"
                content="删除"
                placement="top-start"
              >
                <el-button
                  type="danger"
                  size="small"
                  link
                  @click="handleDeleteRow(scope.row)"
                >
                  <span
                    class="active-hover-wrapper"
                    @mouseenter="handleMouseEnter(scope.row.id, 'delete')"
                    @mouseleave="handleMouseLeave"
                  >
                    <svg-icon
                      :size="
                        isHovered(scope.row.id, 'delete') ? '18px' : '16px'
                      "
                      :color="
                        isHovered(scope.row.id, 'delete')
                          ? 'var(--el-color-danger)'
                          : 'var(--menu-text)'
                      "
                      icon-class="new_del"
                    />
                  </span>
                </el-button>
              </el-tooltip>
            </div>
          </template>
        </vxe-column>
      </vxe-table>

      <pagination
        v-if="total > 0"
        v-model:total="total"
        v-model:page="queryParams.pageNo"
        v-model:limit="queryParams.pageSize"
        :page-sizes="[10]"
        @pagination="handleQuery"
      />
    </el-card>

    <DetailDrawer
      v-model="detailVisible"
      title="过滤指令详情"
      :meta="detailMeta"
      :sections="detailSections"
      :spec="FILTER_COMMAND_SPEC"
      :raw-xml="detailRawXml"
      :rule-json="detailRuleJson"
    />

    <CommandFormDialog
      v-model="createVisible"
      :mode="formMode"
      :initial="formInitial"
      @success="handleFormSuccess"
    />
    <CommandImportDialog
      v-model="importVisible"
      title="导入过滤指令"
      template-type="filter"
      @success="handleImportSuccess"
    />
  </div>
</template>

<script setup lang="ts">
import { isRequestAborted } from "@/utils/routeRequest";
import { notifyRequestError } from "@/utils/requestNotify";
import type { VxeTableInstance, VxeToolbarInstance } from "vxe-table";
import SearchPlus from "@/components/SearchPlus/index.vue";
import TableTitle from "@/components/TableTitle/Index.vue";
import DetailDrawer from "@/components/DetailDrawer/index.vue";
import CommandFormDialog from "./components/CommandFormDialog.vue";
import CommandImportDialog from "@/views/command-management/components/CommandImportDialog.vue";
import CmdStatusCell from "@/views/command-management/components/CmdStatusCell.vue";
import CodeCell from "@/views/command-management/components/CodeCell.vue";
import RuleSummaryCell from "@/views/command-management/components/RuleSummaryCell.vue";
import type { RuleSummaryCard } from "@/views/command-management/components/RuleSummaryCell.vue";
import type { DetailSection } from "@/components/DetailDrawer/index.vue";
import type { DrawerMetaItem } from "@/components/AppDrawer/index.vue";
import type {
  FilterCommandDraft,
  FilterRuleDraft,
} from "./components/CommandFormDialog.vue";
import type { CommandImportPayload } from "@/views/command-management/components/CommandImportDialog.vue";
import { createFields } from "./fields";
import { useCommandDelete } from "../shared/useCommandDelete";
import { useBatchNoFilter } from "../shared/useBatchNoFilter";
import { CHINA_PROVINCE_MAP, getProvinceName } from "@/constant/province";
import {
  BATCH_TYPE_MAP,
  COMMAND_SOURCE_MAP,
  COMMAND_TRAFFIC_TYPE_MAP,
  FILTER_BLOCK_MAP,
  FILTER_LOG_MAP,
  FILTER_OPERATION_TYPE_MAP,
  UPLOAD_MAP,
  VISIBLE_MAP,
  getCommandLevelText,
  getCommandSourceLabel,
  getCommandTrafficTypeLabel,
  getBatchTypeLabel,
  getFilterBlockLabel,
  getFilterBlockTag,
  getFilterLogLabel,
  getFilterOperationTypeLabel,
  getKeywordRangeLabel,
  getOperationTypeTag,
  getPositiveLabel,
  getRuleSubtypeLabel,
  getUploadLabel,
  getVisibleLabel,
} from "@/constant/command";
import { FILTER_COMMAND_SPEC } from "@/constant/commandSpec";
import { notifyImportResult } from "@/utils/importResult";
import { fromBase64, toBase64 } from "@/utils/specCodec";
import {
  createFilterCommand,
  formatCmdStatusText,
  getCommandAdvancedPage,
  getCommandXml,
  updateFilterCommand,
} from "@/api/command-management/command";
import type {
  CommandListRow,
  FilterCommandDTO,
  RuleDTO,
} from "@/api/command-management/command";
import {
  nowText,
  toIdList,
  toNumber,
  toQueryConditions,
  toText,
  toTextList,
} from "../shared/adapter";
import { ElMessage } from "element-plus";

/** 高级检索字段(接口规范 9.4 过滤指令) */
const fields = ref(createFields());

defineOptions({ name: "CommandFilter" });

interface FilterCommandItem {
  id: number;
  /** 接口版本 */
  version: string;
  /** 上报省份(6 位省码) */
  provinceId: string;
  /** 覆盖范围: 1-全国, 其余为 GB/T 2260 省级行政区划代码 */
  area: string;
  /** 指令编号 */
  commandId: string;
  /** 指令状态: 纯状态码, 或按设备回传 "设备IP=状态码"(多台设备逗号分隔) */
  cmdStatus: string;
  /** 指令来源(8.25) */
  source: string;
  /** 流量类型: 1-入向 2-出向 3-双向 */
  commandType: string;
  /** 是否批量下发: 0-否 1-是 */
  batchType: string;
  /** 批量下发规则文件 */
  batchRuleFile: string;
  /** 规则子类型(8.7) */
  ruleSubtype: string;
  /** 规则取值起始值 */
  valueStart: string;
  /** 规则取值结束值(区间规则时有值) */
  valueEnd: string;
  /** 关键词匹配范围: 0-正文标题及正文 1-附件文件题目 2-附件正文(可多值) */
  keywordRange: string;
  /** 正负向: 1-正向 0-负向 */
  positive: string;
  /** 处置动作: 0-不过滤 1-过滤 2-重定向 3-弹窗预警页面跳转 */
  actionBlock: string;
  /** 处置原因 */
  actionReason: string;
  /** 处置日志记录: 0-不记录 1-记录 */
  actionLog: string;
  /** 处置日志上报: 0-不上报 1-上报 */
  actionReport: string;
  /** 重定向地址(actionBlock=2 时有值) */
  actionRedirect: string;
  /** 生效时间 */
  effectTime: string;
  /** 失效时间 */
  expiredTime: string;
  /** IDC 编号 */
  idcId: string;
  /** 机房编号 */
  houseId: string;
  /** 指令所有者 */
  owner: string;
  /** 可读标记: 0-不可读 1-可读 */
  visible: string;
  /** 操作类型: 0-新增 1-删除 2-解除处置 */
  operationType: string;
  /** 指令优先级(8.10) */
  level: string;
  /** 指令时间 */
  timeStamp: string;
  /** 批次号 */
  batchNo: string;
  /** 规则摘要(后端 ruleSummary 原文) */
  ruleSummary: string;
  /** 创建时间 */
  createTime: string;
  /** 下发时间 */
  dispatchTime: string;
  /** 更新时间 */
  updateTime: string;
  /** 多规则指令的完整规则列表(仅新增数据带此字段) */
  rules?: FilterRuleDraft[];
  /** 后端返回的原始 XML 报文 */
  rawXml: string;
  /** 后端返回的规则 JSON 原文 */
  ruleJson: string;
}

/** 覆盖范围: 1-全国, 其余按省级行政区划代码转名称(支持多值以 | 分隔) */
const formatArea = (area: string) =>
  area
    ? area
        .split("|")
        .map((code) => (code === "1" ? "全国" : getProvinceName(code)))
        .join("、")
    : "—";

/** 单条规则取值: 区间规则展示为「起始值 ~ 结束值」 */
const formatSingleRuleValue = (rule: {
  valueStart: string;
  valueEnd: string;
}) =>
  rule.valueEnd && rule.valueEnd !== rule.valueStart
    ? `${rule.valueStart} ~ ${rule.valueEnd}`
    : rule.valueStart;

/** 列表「规则」列: 多规则逐条铺开(单条规则同样按一条展示) */
const toRuleCards = (row: FilterCommandItem): RuleSummaryCard[] => {
  const ruleList: FilterRuleDraft[] = row.rules?.length
    ? row.rules
    : [
        {
          subtype: row.ruleSubtype,
          positive: row.positive,
          valueStart: row.valueStart,
          valueEnd: row.valueEnd,
          keywordRange: row.keywordRange,
        },
      ];
  return ruleList.map((rule) => ({
    fields: [
      { label: "规则类型", value: getRuleSubtypeLabel(rule.subtype) },
      { label: "规则取值", value: formatSingleRuleValue(rule) },
      {
        label: "关键词范围",
        value: rule.keywordRange
          ? getKeywordRangeLabel(rule.keywordRange)
          : "—",
      },
      { label: "匹配方向", value: getPositiveLabel(rule.positive) },
    ],
  }));
};

/** 指令优先级: 码值 + 中文含义 */
const formatLevel = (level: string) => getCommandLevelText(level);

const searchPlusRef = ref();
const toolbarRef = ref<VxeToolbarInstance>();
const tableRef = ref<VxeTableInstance>();

/** 单条删除 / 批量删除(≤10) / 全局清库 */
const {
  batchDeleteDisabled,
  clearing,
  handleCheckboxChange,
  handleSelectAll,
  handleDeleteRow,
  handleBatchDelete,
  handleClearAll,
} = useCommandDelete({
  type: "filter",
  tableRef,
  label: "过滤指令",
  refresh: () => handleQuery(),
});

/** 从「批量导入任务管理」下钻时按批次号过滤 */
const { presetConditions } = useBatchNoFilter(() => {
  queryParams.pageNo = 1;
  handleQuery();
});

/** 时间列统一配色(与其它列表保持一致) */
function cellClassName({ column }: any) {
  if (column.field?.includes("Time") || column.field?.includes("time")) {
    return "custom-time-style";
  }
  return "";
}

const loading = ref(false);
const total = ref(0);
const pageData = ref<FilterCommandItem[]>([]);

const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
});

/** 后端 ruleJson → 过滤规则列表 */
const parseRules = (ruleJson: unknown): FilterRuleDraft[] => {
  if (!ruleJson) return [];
  try {
    const parsed = JSON.parse(String(ruleJson));
    if (!Array.isArray(parsed)) return [];
    return parsed.map((rule: Record<string, any>) => ({
      subtype: toText(rule.subtype),
      valueStart: fromBase64(toText(rule.valueStart)),
      valueEnd: toText(rule.valueEnd),
      keywordRange: Array.isArray(rule.keywordRange)
        ? rule.keywordRange.join(",")
        : toText(rule.keywordRange),
      positive: toText(rule.positive) || "1",
    }));
  } catch {
    return [];
  }
};

/** 后端列表行 → 过滤指令展示结构 */
const toFilterItem = (raw: CommandListRow): FilterCommandItem => {
  const rules = parseRules(raw.ruleJson);
  const first = rules[0];
  const houseIds = toTextList(raw.houseIds).join(",");
  return {
    id: Number(raw.commandId) || 0,
    version: toText(raw.version),
    provinceId: toText(raw.provinceId),
    area: Array.isArray(raw.areas)
      ? raw.areas.join("|")
      : toText(raw.areas).replace(/,/g, "|"),
    commandId: toText(raw.commandId),
    cmdStatus: toText(raw.cmdStatus),
    source: toText(raw.source),
    commandType: toText(raw.commandType),
    batchType: toText(raw.batchType),
    batchRuleFile: fromBase64(toText(raw.batchRuleFile)),
    rules,
    ruleSubtype: first?.subtype || "",
    valueStart: first?.valueStart || "",
    valueEnd: first?.valueEnd || "",
    keywordRange: first?.keywordRange || "",
    positive: first?.positive || "",
    actionBlock: toText(raw.block),
    actionReason: toText(raw.reason),
    actionLog: toText(raw.logFlag),
    actionReport: toText(raw.reportFlag),
    actionRedirect: fromBase64(toText(raw.redirect)),
    effectTime: toText(raw.effectTime),
    expiredTime: toText(raw.expiredTime),
    idcId: toText(raw.idcId),
    houseId: houseIds,
    owner: toText(raw.owner),
    visible: toText(raw.visible),
    operationType: toText(raw.operationType),
    level: toText(raw.level),
    timeStamp: toText(raw.timestamp) || toText(raw.createTime),
    batchNo: toText(raw.batchNo),
    ruleSummary: toText(raw.ruleSummary),
    createTime: toText(raw.createTime),
    dispatchTime: toText(raw.dispatchTime),
    updateTime: toText(raw.updateTime),
    rawXml: toText(raw.rawXml),
    ruleJson: toText(raw.ruleJson),
  };
};

/** 表单规则 → 后端 RuleDTO */
const toRuleDTO = (rule: FilterRuleDraft): RuleDTO => ({
  subtype: toNumber(rule.subtype),
  valueStart: toBase64(rule.valueStart),
  valueEnd: rule.valueEnd || undefined,
  keywordRange: rule.keywordRange ? [Number(rule.keywordRange)] : [],
  positive: toNumber(rule.positive),
});

/** 表单草稿 → 新增过滤指令请求体 */
const toFilterCommandDTO = (draft: FilterCommandDraft): FilterCommandDTO => ({
  version: draft.version,
  provinceId: toNumber(draft.provinceId),
  areas: (draft.area || []).filter(Boolean),
  source: toNumber(draft.source) ?? 100,
  commandType: toNumber(draft.commandType) ?? 1,
  batchType: toNumber(draft.batchType),
  batchRuleFile: draft.batchRuleFile
    ? toBase64(draft.batchRuleFile)
    : undefined,
  rules: (draft.rules || []).map(toRuleDTO),
  block: toNumber(draft.actionBlock) ?? 1,
  reason: draft.actionReason || undefined,
  log: toNumber(draft.actionLog) ?? 1,
  report: toNumber(draft.actionReport) ?? 1,
  redirect: draft.actionRedirect ? toBase64(draft.actionRedirect) : undefined,
  effectTime: draft.effectTime,
  expiredTime: draft.expiredTime || "",
  idcId: draft.idcId,
  houseIds: toIdList(draft.houseId),
  owner: draft.owner,
  visible: toNumber(draft.visible) ?? 1,
  operationType: 0,
  level: draft.level,
  timestamp: nowText(),
});

/** 指令列表查询: 走后端高级检索接口, 失败时清空列表并提示 */
async function handleQuery() {
  loading.value = true;
  const conditions = searchPlusRef.value?.getConditions?.() || [];
  try {
    const page = await getCommandAdvancedPage("filter", {
      basePageParam: {
        pageNo: queryParams.pageNo,
        pageSize: queryParams.pageSize,
      },
      conditions: toQueryConditions(conditions),
    });
    total.value = page.total;
    pageData.value = (page.list || []).map(toFilterItem);
  } catch (error) {
    if (isRequestAborted(error)) return;
    console.error("[指令管理] 过滤指令列表查询失败", error);
    total.value = 0;
    pageData.value = [];
    notifyRequestError(error, "过滤指令列表查询失败");
  } finally {
    loading.value = false;
  }
}

function handleResetQuery() {
  queryParams.pageNo = 1;
  queryParams.pageSize = 10;
  handleQuery();
}

//#region 详情抽屉
const detailVisible = ref(false);
const detailMeta = ref<DrawerMetaItem[]>([]);
const detailSections = ref<DetailSection[]>([]);
const detailRawXml = ref("");
const detailRuleJson = ref("");
/** 详情抽屉中的规则明细: 多规则时按条分组展示 */
const buildRuleSections = (row: FilterCommandItem): DetailSection[] => {
  const ruleList: FilterRuleDraft[] = row.rules?.length
    ? row.rules
    : [
        {
          subtype: row.ruleSubtype,
          positive: row.positive,
          valueStart: row.valueStart,
          valueEnd: row.valueEnd,
          keywordRange: row.keywordRange,
        },
      ];
  return ruleList.map((rule, index) => ({
    title:
      ruleList.length > 1
        ? `规则信息 ${index + 1} / ${ruleList.length}`
        : "规则信息",
    items: [
      { label: "规则类型", value: getRuleSubtypeLabel(rule.subtype) },
      { label: "规则取值", value: formatSingleRuleValue(rule), span: 2 },
      {
        label: "关键词匹配范围",
        value: rule.keywordRange
          ? getKeywordRangeLabel(rule.keywordRange)
          : "—",
      },
      { label: "匹配方向", value: getPositiveLabel(rule.positive) },
    ],
  }));
};

function showDetail(row: FilterCommandItem) {
  detailMeta.value = [
    { label: "指令编号", value: row.commandId },
    { label: "省ID", value: getProvinceName(row.provinceId) },
    { label: "覆盖范围", value: formatArea(row.area) },
  ];
  detailSections.value = [
    {
      title: "指令标识",
      items: [
        { label: "指令编号", value: row.commandId },
        { label: "批次号", value: row.batchNo || "—" },
        { label: "指令状态", value: formatCmdStatusText(row.cmdStatus) },
        { label: "版本号", value: row.version },
        { label: "省ID", value: getProvinceName(row.provinceId) },
        { label: "覆盖范围", value: formatArea(row.area) },
        { label: "指令时间", value: row.timeStamp },
        {
          label: "操作类型",
          value: getFilterOperationTypeLabel(row.operationType),
        },
      ],
    },
    {
      title: "来源与类型",
      items: [
        { label: "指令来源", value: getCommandSourceLabel(row.source) },
        {
          label: "流量类型",
          value: getCommandTrafficTypeLabel(row.commandType),
        },
        { label: "批量类型", value: getBatchTypeLabel(row.batchType) },
        { label: "批量规则文件", value: row.batchRuleFile, span: 2 },
      ],
    },
    ...buildRuleSections(row),
    {
      title: "处置动作",
      items: [
        { label: "是否过滤", value: getFilterBlockLabel(row.actionBlock) },
        { label: "日志记录", value: getFilterLogLabel(row.actionLog) },
        { label: "日志上传", value: getUploadLabel(row.actionReport) },
        { label: "指令优先级", value: formatLevel(row.level) },
        { label: "过滤原因", value: row.actionReason, span: 2 },
        { label: "重定向地址", value: row.actionRedirect, span: 2 },
      ],
    },
    {
      title: "生效范围",
      items: [
        { label: "生效时间", value: row.effectTime },
        { label: "过期时间", value: row.expiredTime || "长期有效" },
      ],
    },
    {
      title: "平台归属",
      items: [
        { label: "可读标记", value: getVisibleLabel(row.visible) },
        { label: "指令属主", value: row.owner },
        { label: "IDC/ISP经营者ID", value: row.idcId },
        { label: "机房ID", value: row.houseId },
      ],
    },
    {
      title: "时间信息",
      items: [
        { label: "生成时间", value: row.timeStamp || "—" },
        { label: "下发时间", value: row.dispatchTime || "—" },
        { label: "创建时间", value: row.createTime || "—" },
        { label: "更新时间", value: row.updateTime || "—" },
      ],
    },
  ];
  detailRawXml.value = row.rawXml;
  detailRuleJson.value = row.ruleJson;
  detailVisible.value = true;
  void loadRawXml(row.commandId);
}

/** 报文原文优先取后端 /xml 接口, 行内字段仅作兜底 */
let rawXmlToken = 0;
async function loadRawXml(commandId: string) {
  const token = ++rawXmlToken;
  if (!commandId) return;
  try {
    const xml = await getCommandXml("filter", commandId);
    if (token === rawXmlToken && xml) detailRawXml.value = xml;
  } catch {
    /* 后端未提供报文时保留行内字段 */
  }
}
//#endregion

//#region 新增 / 导入
const createVisible = ref(false);
const importVisible = ref(false);
const formMode = ref<"create" | "edit">("create");
const editingRow = ref<FilterCommandItem | null>(null);

const formInitial = computed<FilterCommandDraft | null>(() => {
  const row = editingRow.value;
  if (!row) return null;
  return {
    version: row.version,
    provinceId: row.provinceId,
    area: row.area ? row.area.split("|").filter(Boolean) : [],
    source: row.source,
    commandType: row.commandType,
    batchType: row.batchType,
    batchRuleFile: row.batchRuleFile,
    rules: row.rules.map((rule) => ({ ...rule })),
    actionBlock: row.actionBlock,
    actionReason: row.actionReason,
    actionLog: row.actionLog,
    actionReport: row.actionReport,
    actionRedirect: row.actionRedirect,
    idcId: row.idcId,
    houseId: row.houseId,
    owner: row.owner,
    visible: row.visible,
    level: row.level,
    effectTime: row.effectTime,
    expiredTime: row.expiredTime,
  };
});

function openCreate() {
  editingRow.value = null;
  formMode.value = "create";
  createVisible.value = true;
}

function openEdit(row: FilterCommandItem) {
  editingRow.value = row;
  formMode.value = "edit";
  createVisible.value = true;
}

/** 新增 / 编辑弹框「下发 / 保存」: 走后端接口 */
async function handleFormSuccess(draft: FilterCommandDraft) {
  const target = formMode.value === "edit" ? editingRow.value : null;
  try {
    if (target) {
      await updateFilterCommand(target.commandId, toFilterCommandDTO(draft));
      ElMessage.success("过滤指令已更新");
    } else {
      await createFilterCommand(toFilterCommandDTO(draft));
      queryParams.pageNo = 1;
      ElMessage.success("过滤指令已下发");
    }
    createVisible.value = false;
    editingRow.value = null;
    formMode.value = "create";
    await handleQuery();
  } catch (error: any) {
    if (isRequestAborted(error)) return;
    console.error("[指令管理] 过滤指令提交失败", error);
    notifyRequestError(error, "过滤指令提交失败");
  }
}

/** 导入弹框「导入」: 后端解析入库后刷新列表 */
async function handleImportSuccess(payload: CommandImportPayload) {
  queryParams.pageNo = 1;
  await handleQuery();
  notifyImportResult(payload.result, payload.fileName);
}
//#endregion

// hover 状态管理
const hoveredState = ref<{
  rowId: number | string | null;
  type: string | null;
}>({
  rowId: null,
  type: null,
});

const handleMouseEnter = (rowId: number | string, type: string) => {
  hoveredState.value = { rowId, type };
};

const handleMouseLeave = () => {
  hoveredState.value = { rowId: null, type: null };
};

const isHovered = (rowId: number | string, type: string): boolean => {
  return hoveredState.value.rowId === rowId && hoveredState.value.type === type;
};

onMounted(() => {
  const $table = tableRef.value;
  const $toolbar = toolbarRef.value;
  if ($table && $toolbar) {
    $table.connect($toolbar);
  }
  handleQuery();
});
</script>

<style scoped lang="scss">
.btns {
  display: flex;
  align-items: center;
  justify-content: space-between;

  .preffixBtns {
    display: flex;
    gap: 10px;
    align-items: center;

    :deep(.el-button + .el-button) {
      margin-left: 0;
    }
  }

  .suffixBtns {
    display: flex;
    align-items: center;
  }
}

.op-btns {
  display: flex;
  gap: 6px;
  align-items: center;
  justify-content: center;

  :deep(.el-button + .el-button) {
    margin-left: 0;
  }
}

/* 表格行悬停样式/* 鼠标移入行样式 - 使用 vxe-table 内置的 .row--hover 类名 */
:deep(.vxe-table--render-default .vxe-body--row.row--hover) {
  position: relative;

  &::after {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 0;
    z-index: 1;
    width: 2px;
    content: "";
    background-color: #3748d3;
  }
}

/* 同时覆盖 vxe-cell--wrapper 上的 row--hover 类（vxe-table 4.10.6+ 版本） */
:deep(.vxe-table--render-default .vxe-cell--wrapper.row--hover) {
  .vxe-body--column {
    background-color: transparent !important;
  }
}

.vxe-table .vxe-body--row.row--hover,
.vxe-table .vxe-body--row.row--hover .vxe-body--column {
  background-color: transparent !important;
}

/* 鼠标指针 */
:deep(.vxe-table--body-wrapper .vxe-body--row) {
  cursor: pointer;
}

.active-hover-wrapper {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  transition: all 0.2s ease;
}

.active-hover-wrapper:hover {
  background: #fff;
  border-radius: 50%;
}

.active-hover-wrapper:hover :deep(.svg-icon) {
  font-size: 18px;
  color: var(--el-color-primary);
}

/* 表头统一高度, 与其它列表保持一致 */
:deep(.vxe-table--header-wrapper th.vxe-header--column) {
  height: 60px;
}
</style>
