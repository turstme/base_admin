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
            <TableTitle text="流采指令列表" />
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
        id="CommandTrafficCollectionV2"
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
              :map="OPERATION_TYPE_MAP"
            />
          </template>
        </vxe-column>
        <vxe-column field="source" title="指令来源" min-width="130">
          <template #default="scope">
            <EnumTag :code="scope.row.source" :map="COMMAND_SOURCE_MAP" />
          </template>
        </vxe-column>
        <vxe-column field="collectType" title="采集方式" min-width="130">
          <template #default="scope">
            <EnumTag :code="scope.row.collectType" :map="COLLECT_TYPE_MAP" />
          </template>
        </vxe-column>
        <vxe-column field="dataArea" title="流量数据使用者" min-width="130">
          <template #default="scope">
            <EnumTag :code="scope.row.dataArea" :map="DATA_AREA_MAP" />
          </template>
        </vxe-column>
        <vxe-column field="cycleType" title="轮巡标示" min-width="130">
          <template #default="scope">
            <EnumTag :code="scope.row.cycleType" :map="CYCLE_TYPE_MAP" />
          </template>
        </vxe-column>
        <vxe-column field="ruleSummary" title="规则" min-width="150">
          <template #default="scope">
            <RuleSummaryCell
              :count="scope.row.ruleCount"
              :cards="toCollectRuleCards(scope.row)"
              :summaries="scope.row.ruleSummaries"
              :summary="scope.row.ruleSummary"
              :width="440"
            />
          </template>
        </vxe-column>
        <vxe-column field="collectWay" title="采集方向" min-width="100">
          <template #default="scope">
            <EnumTag :code="scope.row.collectWay" :map="COLLECT_WAY_MAP" />
          </template>
        </vxe-column>
        <vxe-column field="proportion" title="采集比例" min-width="100">
          <template #default="scope">
            {{ formatProportion(scope.row.proportion) }}
          </template>
        </vxe-column>
        <vxe-column field="storageAmount" title="存储量(MB)" min-width="120" />
        <vxe-column field="saveTime" title="存储时长(天)" min-width="120" />
        <vxe-column field="log" title="日志记录" min-width="160">
          <template #default="scope">
            <EnumTag :code="scope.row.log" :map="LOG_RECORD_MAP" />
          </template>
        </vxe-column>
        <vxe-column field="report" title="日志上传" min-width="100">
          <template #default="scope">
            <EnumTag :code="scope.row.report" :map="UPLOAD_MAP" />
          </template>
        </vxe-column>
        <vxe-column
          field="timeStamp"
          title="指令时间"
          min-width="170"
          show-overflow
          :cell-render="{ name: 'timeSplit' }"
        />
        <vxe-column
          field="startTime"
          title="生效时间"
          min-width="170"
          show-overflow
          :cell-render="{ name: 'timeSplit' }"
        />
        <vxe-column
          field="endTime"
          title="失效时间"
          min-width="170"
          show-overflow
          :cell-render="{ name: 'timeSplit' }"
        />

        <!-- 接口响应字段: 全部默认展示 -->
        <vxe-column field="version" title="接口版本" min-width="90" />
        <vxe-column
          field="idcId"
          title="IDC/ISP经营者ID"
          min-width="160"
          show-overflow
        />
        <vxe-column field="houseId" title="机房编号" min-width="130">
          <template #default="scope">
            <RuleSummaryCell
              :count="scope.row.houseIds.length"
              :summaries="scope.row.houseIds"
              unit="个机房"
              item-label="机房"
              :width="320"
            />
          </template>
        </vxe-column>
        <vxe-column field="userIds" title="用户ID" min-width="140">
          <template #default="scope">
            <RuleSummaryCell
              :count="scope.row.userIds.length"
              :summaries="scope.row.userIds"
              unit="个用户ID"
              item-label="用户"
              :width="320"
            />
          </template>
        </vxe-column>
        <vxe-column
          field="protocolReport"
          title="协议扩展信息报送"
          min-width="150"
        >
          <template #default="scope">
            <EnumTag :code="scope.row.protocolReport" :map="IS_OR_NOT_MAP" />
          </template>
        </vxe-column>
        <vxe-column
          field="protocolReportType"
          title="协议扩展信息报送类型"
          min-width="180"
          show-overflow
        />
        <vxe-column field="dataRecovery" title="数据恢复" min-width="110">
          <template #default="scope">
            <EnumTag :code="scope.row.dataRecovery" :map="IS_OR_NOT_MAP" />
          </template>
        </vxe-column>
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
      title="流采指令详情"
      :meta="detailMeta"
      :sections="detailSections"
      :spec="COLLECT_COMMAND_SPEC"
      :raw-xml="detailRawXml"
      :rule-json="detailRuleJson"
    >
      <template #view-switch>
        <div class="detail-view">
          <div class="detail-view__seg">
            <button
              v-for="item in DETAIL_VIEW_OPTIONS"
              :key="item.value"
              type="button"
              class="detail-view__seg-btn"
              :class="{ 'is-on': detailViewMode === item.value }"
              @click="detailViewMode = item.value"
            >
              {{ item.label }}
            </button>
          </div>
          <span v-if="!hasDeviceInfo" class="detail-view__hint">
            <el-icon><InfoFilled /></el-icon>
            未回传设备信息
          </span>
        </div>
      </template>
    </DetailDrawer>

    <CommandFormDialog
      v-model="createVisible"
      :mode="formMode"
      :initial="formInitial"
      @success="handleFormSuccess"
    />
    <CommandImportDialog
      v-model="importVisible"
      title="导入流采指令"
      template-type="traffic"
      @success="handleImportSuccess"
    />
  </div>
</template>

<script setup lang="ts">
import { isRequestAborted } from "@/utils/routeRequest";
import { notifyRequestError } from "@/utils/requestNotify";
import { InfoFilled } from "@element-plus/icons-vue";
import type { VxeTableInstance, VxeToolbarInstance } from "vxe-table";
import SearchPlus from "@/components/SearchPlus/index.vue";
import TableTitle from "@/components/TableTitle/Index.vue";
import DetailDrawer from "@/components/DetailDrawer/index.vue";
import CommandFormDialog from "./components/CommandFormDialog.vue";
import CommandImportDialog from "@/views/command-management/components/CommandImportDialog.vue";
import CmdStatusCell from "@/views/command-management/components/CmdStatusCell.vue";
import CodeCell from "@/views/command-management/components/CodeCell.vue";
import RuleSummaryCell from "@/views/command-management/components/RuleSummaryCell.vue";
import type {
  RuleSummaryCard,
  RuleSummaryField,
} from "@/views/command-management/components/RuleSummaryCell.vue";
import type {
  CollectCommandDraft,
  CollectRuleDraft,
} from "./components/CommandFormDialog.vue";
import type { CommandImportPayload } from "@/views/command-management/components/CommandImportDialog.vue";
import EnumTag from "@/components/EnumTag/index.vue";
import type {
  DetailItem,
  DetailSection,
} from "@/components/DetailDrawer/index.vue";
import type { DrawerMetaItem } from "@/components/AppDrawer/index.vue";
import { createFields } from "./fields";
import { useCommandDelete } from "../shared/useCommandDelete";
import { useBatchNoFilter } from "../shared/useBatchNoFilter";
import {
  getApplicationProtocolLabel,
  getBusinessProtocolLabel,
  getCollectTypeLabel,
  getCollectWayLabel,
  getCommandSourceLabel,
  getCycleTypeLabel,
  getDataAreaLabel,
  getIsOrNotLabel,
  getLogRecordLabel,
  getOperationTypeLabel,
  getPositiveLabel,
  getRuleTypeLabel,
  getTransportProtocolLabel,
  getUploadLabel,
  IS_OR_NOT_MAP,
  COLLECT_TYPE_MAP,
  COLLECT_WAY_MAP,
  COMMAND_SOURCE_MAP,
  CYCLE_TYPE_MAP,
  DATA_AREA_MAP,
  LOG_RECORD_MAP,
  OPERATION_TYPE_MAP,
  UPLOAD_MAP,
} from "@/constant/command";
import { COLLECT_COMMAND_SPEC } from "@/constant/commandSpec";
import { encodeOrUndefined, fromBase64 } from "@/utils/specCodec";
import { notifyImportResult } from "@/utils/importResult";
import {
  createCollectCommand,
  formatCmdStatusText,
  getCmdStatusTag,
  getCommandAdvancedPage,
  getCommandXml,
  parseCmdStatus,
  pickRuleDeviceText,
  updateCollectCommand,
} from "@/api/command-management/command";
import type {
  CollectCommandDTO,
  CollectRuleDTO,
  CommandListRow,
} from "@/api/command-management/command";
import {
  nowText,
  toIdList,
  toIpSegment,
  toNumber,
  toQueryConditions,
  toText,
  toTextList,
} from "../shared/adapter";
import { ElMessage } from "element-plus";

/** 高级检索字段(接口规范 9.4 流量采集指令) */
const fields = ref(createFields());

defineOptions({ name: "CommandTrafficCollection" });

interface CollectCommandItem {
  id: number;
  /** 指令编号 */
  commandId: string;
  /** 导入批次号 */
  batchNo: string;
  /** 指令状态: 纯状态码, 或按设备回传 "设备IP=状态码"(多台设备逗号分隔) */
  cmdStatus: string;
  /** 接口版本 */
  version: string;
  /** 指令来源(8.25) */
  source: string;
  /** 采集方式: 1-PCAP格式上报 2-原始流量上报 */
  collectType: string;
  /** 流量数据使用者: 1-基础设施 2-数安 3-网安 4-车联网 */
  dataArea: string;
  /** 指令轮巡标示 */
  cycleType: string;
  /** 报文特征规则类型: 1-snort规则 2-一般规则(rule.ruleType) */
  ruleType: string;
  /** 列表展示用的规则内容摘要(多条规则时合并展示) */
  ruleSummary: string;
  /** 规则条数(ruleJson 数组长度) */
  ruleCount: number;
  /** 逐条规则摘要(多规则时悬浮展示) */
  ruleSummaries: string[];
  /** 逐条规则完整视图(详情抽屉按条分段展示) */
  ruleList: CollectRuleView[];
  /** snort 规则内容(ruleType=1 时有值, 报文内为 base64) */
  snortRule: string;
  /** 域名(rule.domain) */
  domain: string;
  /** 域名正向匹配: 0-负向 1-正向(rule.domainPositive) */
  domainPositive: string;
  /** URL(rule.url, 报文内为 base64) */
  url: string;
  /** URL 正向匹配(rule.urlPositive) */
  urlPositive: string;
  /** 源 IP 段(rule.srcIp) */
  srcIp: string;
  /** 源 IP 正向匹配(rule.srcIpPositive) */
  srcIpPositive: string;
  /** 源端口(rule.srcPort, 源 IP 为空时不可填) */
  srcPort?: number;
  /** 目的 IP 段(rule.destIp) */
  destIp: string;
  /** 目的 IP 正向匹配(rule.destIpPositive) */
  destIpPositive: string;
  /** 目的端口(rule.destPort, 目的 IP 为空时不可填) */
  destPort?: number;
  /** 传输层协议类型 */
  protocolType: string;
  /** 应用层协议类型(8.12) */
  applicationProtocol: string;
  /** 业务协议类型(8.13) */
  businessProtocol: string;
  /** 采集方向: 1-入向 2-出向 3-双向 */
  collectWay: string;
  /** 采集比例(0.01 表示 1%) */
  proportion: number;
  /** 存储量(MB), 选填: 不填为持续采集 */
  storageAmount?: number;
  /** 存储时长(天), 选填: 不填默认保留 6 个月 */
  saveTime?: number;
  /** 日志记录: 0-都不记录 1-都记录 2-只记录采集日志 3-只记录协议扩展信息 */
  log: string;
  /** 日志上传: 0-不上传 1-上传 */
  report: string;
  /** 数据恢复(文件还原): 0-是 1-否 */
  dataRecovery: string;
  /** 协议扩展信息报送: 0-是 1-否 */
  protocolReport: string;
  /** 协议扩展信息报送类型, 形如 "1|2|3"; protocolReport=0 时必填 */
  protocolReportType: string;
  /** IDC/ISP经营者ID(range.idcId) */
  idcId: string;
  /** 机房 ID(range.houseId), 报文可多值 */
  houseId: string;
  /** 机房 ID 列表, 列表按多值展开 */
  houseIds: string[];
  /** 用户 ID(range.userid, 可重复, 报文中为数组) */
  userIds: string[];
  /** 指令时间 */
  timeStamp: string;
  /** 创建时间 */
  createTime: string;
  /** 下发时间 */
  dispatchTime: string;
  /** 更新时间 */
  updateTime: string;
  /** 操作类型: 0-新增 1-删除 */
  operationType: string;
  /** 规则起始时间(rule.startTime) */
  startTime?: string;
  /** 规则终止时间(rule.endTime) */
  endTime?: string;
  /** 后端返回的原始 XML 报文 */
  rawXml: string;
  /** 后端返回的规则 JSON 原文 */
  ruleJson: string;
}

/** 采集比例展示: 0.01 → 1% */
const formatProportion = (proportion: number) => {
  if (proportion === undefined || proportion === null) return "-";
  return `${Number((proportion * 100).toFixed(2))}%`;
};

/** 规则内容摘要(列表「规则内容」列与 LIKE 检索共用) */
const formatRuleSummary = (rule: {
  snortRule: string;
  domain: string;
  url: string;
  srcIp: string;
  destIp: string;
  srcPort?: number;
  destPort?: number;
}) => {
  if (rule.snortRule) return rule.snortRule;
  const withPort = (ip: string, port?: number) =>
    ip && port ? `${ip}:${port}` : ip;
  const parts = [
    rule.domain ? `域名 ${rule.domain}` : "",
    rule.url ? `URL ${rule.url}` : "",
    rule.srcIp ? `源 ${withPort(rule.srcIp, rule.srcPort)}` : "",
    rule.destIp ? `目的 ${withPort(rule.destIp, rule.destPort)}` : "",
  ].filter(Boolean);
  return parts.length ? parts.join(" · ") : "—";
};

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
  type: "collect",
  tableRef,
  label: "流量采集指令",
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
const pageData = ref<CollectCommandItem[]>([]);

const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
});

/** 后端 ruleJson → 规则数组(单条规则时后端可能直接给对象) */
const parseRuleList = (ruleJson: unknown): Record<string, any>[] => {
  if (!ruleJson) return [];
  try {
    const parsed = JSON.parse(String(ruleJson));
    if (Array.isArray(parsed)) return parsed.filter(Boolean);
    return parsed ? [parsed] : [];
  } catch {
    return [];
  }
};

/** 后端 IP 段 { startIp, endIp } → 展示用的 "start-end" */
const joinIpSegment = (value: unknown): string => {
  if (!value) return "";
  if (typeof value === "string") return value;
  const segment = value as { startIp?: string; endIp?: string };
  if (!segment.startIp) return "";
  return segment.endIp && segment.endIp !== segment.startIp
    ? `${segment.startIp}-${segment.endIp}`
    : segment.startIp;
};

/** ruleJson 中单条规则 → 展示摘要(报文内 base64 字段先解码) */
const summarizeRule = (rule: Record<string, any>): string =>
  formatRuleSummary({
    snortRule: fromBase64(toText(rule.snortRule)),
    domain: fromBase64(toText(rule.domain)),
    url: fromBase64(toText(rule.url)),
    srcIp: joinIpSegment(rule.srcIp),
    destIp: joinIpSegment(rule.destIp),
    srcPort: toNumber(rule.srcPort),
    destPort: toNumber(rule.destPort),
  });

/** 详情抽屉用的单条规则视图(报文内 base64 字段已解码) */
interface CollectRuleView {
  /** 规则ID, 报文字段 ruleId */
  ruleId: string;
  ruleType: string;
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
  startTime: string;
  endTime: string;
  /** 设备原始串: "ip=状态,ip=状态" */
  deviceText: string;
  summary: string;
}

/** ruleJson 中单条规则 → 详情视图 */
const toRuleView = (
  rule: Record<string, any>,
  fallbackStart = "",
  fallbackEnd = ""
): CollectRuleView => ({
  ruleId: toText(rule.ruleId),
  ruleType: toText(rule.ruleType) || "2",
  snortRule: fromBase64(toText(rule.snortRule)),
  domain: fromBase64(toText(rule.domain)),
  domainPositive: toText(rule.domainPositive) || "1",
  url: fromBase64(toText(rule.url)),
  urlPositive: toText(rule.urlPositive) || "1",
  srcIp: joinIpSegment(rule.srcIp),
  srcIpPositive: toText(rule.srcIpPositive) || "1",
  srcPort: toNumber(rule.srcPort),
  destIp: joinIpSegment(rule.destIp),
  destIpPositive: toText(rule.destIpPositive) || "1",
  destPort: toNumber(rule.destPort),
  protocolType: toText(rule.protocolType),
  applicationProtocol: toText(rule.applicationProtocol),
  businessProtocol: toText(rule.businessProtocol),
  startTime: toText(rule.startTime) || fallbackStart,
  endTime: toText(rule.endTime) || fallbackEnd,
  deviceText: pickRuleDeviceText(rule),
  summary: summarizeRule(rule),
});

/** 多条规则合并为一行摘要(列表兜底展示) */
const ruleSummaryOf = (summaries: string[]): string => {
  if (!summaries.length) return "—";
  if (summaries.length === 1) return summaries[0];
  return `共 ${summaries.length} 条：${summaries.join("；")}`;
};

/** 列表「规则」列: 逐条规则按字段铺开(规则类型 / 规则内容 / 生效区间) */
const toCollectRuleCards = (row: CollectCommandItem): RuleSummaryCard[] =>
  row.ruleList.map((rule) => {
    const fields: RuleSummaryField[] = [
      { label: "规则类型", value: getRuleTypeLabel(rule.ruleType) },
      { label: "规则内容", value: rule.summary },
    ];
    // 规范表 9-4-31: 每条规则各有独立的生效 / 失效时间
    if (rule.startTime || rule.endTime) {
      fields.push({
        label: "生效区间",
        value:
          rule.startTime && rule.endTime
            ? `${rule.startTime} ~ ${rule.endTime}`
            : rule.startTime || rule.endTime,
      });
    }
    return { fields };
  });

/** 后端列表行 → 列表展示结构 */
const toCollectItem = (raw: CommandListRow): CollectCommandItem => {
  const rules = parseRuleList(raw.ruleJson);
  const rule = rules[0] || {};
  const item = {
    version: toText(raw.version),
    commandId: toText(raw.commandId),
    batchNo: toText(raw.batchNo),
    cmdStatus: toText(raw.cmdStatus),
    source: toText(raw.source),
    collectType: toText(raw.collectType),
    dataArea: toText(raw.dataArea),
    cycleType: toText(raw.cycleType),
    ruleType: toText(rule.ruleType),
    // 报文内 snortRule / domain / url 按规范为 base64, 回显需解码
    snortRule: fromBase64(toText(rule.snortRule)),
    domain: fromBase64(toText(rule.domain)),
    domainPositive: toText(rule.domainPositive) || "1",
    url: fromBase64(toText(rule.url)),
    urlPositive: toText(rule.urlPositive) || "1",
    srcIp: joinIpSegment(rule.srcIp),
    srcIpPositive: toText(rule.srcIpPositive) || "1",
    srcPort: toNumber(rule.srcPort),
    destIp: joinIpSegment(rule.destIp),
    destIpPositive: toText(rule.destIpPositive) || "1",
    destPort: toNumber(rule.destPort),
    protocolType: toText(rule.protocolType),
    applicationProtocol: toText(rule.applicationProtocol),
    businessProtocol: toText(rule.businessProtocol),
    collectWay: toText(raw.collectWay),
    proportion: toNumber(raw.proportion) ?? 0,
    // 存储量(MB) / 存储时长(天): 后端列表与详情均回传, 未填时为 null
    storageAmount: toNumber(raw.storageAmount),
    saveTime: toNumber(raw.saveTime),
    log: toText(raw.logFlag),
    report: toText(raw.reportFlag),
    dataRecovery: toText(raw.dataRecovery),
    protocolReport: toText(raw.protocolReport),
    protocolReportType: toText(raw.protocolReportType),
    idcId: toText(raw.idcId),
    houseId: toTextList(raw.houseIds).join(","),
    houseIds: toTextList(raw.houseIds),
    userIds: toTextList(raw.userIds),
    // 后端无 timeStamp 列, 用创建时间兜底
    timeStamp: toText(raw.timeStamp) || toText(raw.createTime),
    createTime: toText(raw.createTime),
    dispatchTime: toText(raw.dispatchTime),
    updateTime: toText(raw.updateTime),
    rawXml: toText(raw.rawXml),
    ruleJson: toText(raw.ruleJson),
    operationType: toText(raw.opType),
    startTime: toText(rule.startTime) || toText(raw.startTime),
    endTime: toText(rule.endTime) || toText(raw.endTime),
  };
  // 后端 ruleSummary 用的是报文里的 base64 原值, 这里统一按解码后的字段重新拼
  const ruleSummaries = rules
    .map(summarizeRule)
    .filter((text) => text && text !== "—");
  const commandStart = toText(raw.startTime);
  const commandEnd = toText(raw.endTime);
  return {
    id: Number(raw.commandId) || 0,
    ...item,
    ruleCount: rules.length,
    ruleSummaries,
    ruleSummary: ruleSummaryOf(ruleSummaries),
    ruleList: rules.map((rule) => toRuleView(rule, commandStart, commandEnd)),
  };
};

/** 表单规则 → 后端 CollectRuleDTO(起止时间按规范属 rule 级, 逐条带入) */
const toCollectRuleDTO = (rule: CollectRuleDraft): CollectRuleDTO => ({
  ruleType: toNumber(rule.ruleType) ?? 2,
  snortRule: encodeOrUndefined(rule.snortRule),
  url: encodeOrUndefined(rule.url),
  urlPositive: rule.url ? toNumber(rule.urlPositive) : undefined,
  domain: rule.domain || undefined,
  domainPositive: rule.domain ? toNumber(rule.domainPositive) : undefined,
  startTime: rule.startTime,
  endTime: rule.endTime,
  srcIp: toIpSegment(rule.srcIp),
  srcIpPositive: rule.srcIp ? toNumber(rule.srcIpPositive) : undefined,
  srcPort: rule.srcPort,
  srcPortPositive: rule.srcIp ? 1 : undefined,
  destIp: toIpSegment(rule.destIp),
  destIpPositive: rule.destIp ? toNumber(rule.destIpPositive) : undefined,
  destPort: rule.destPort,
  destPortPositive: rule.destIp ? 1 : undefined,
  protocolType: toNumber(rule.protocolType),
  protocolTypePositive: rule.protocolType ? 1 : undefined,
  applicationProtocol: toNumber(rule.applicationProtocol),
  applicationProtocolPositive: rule.applicationProtocol ? 1 : undefined,
  businessProtocol: toNumber(rule.businessProtocol),
  businessProtocolPositive: rule.businessProtocol ? 1 : undefined,
});

/** 表单草稿 → 新增流量采集指令请求体 */
const toCollectCommandDTO = (
  draft: CollectCommandDraft
): CollectCommandDTO => ({
  version: draft.version,
  source: toNumber(draft.source) ?? 200,
  collectType: toNumber(draft.collectType) ?? 1,
  dataArea: toNumber(draft.dataArea) ?? 1,
  cycleType: toNumber(draft.cycleType) ?? 0,
  rules: draft.rules.map(toCollectRuleDTO),
  idcId: draft.idcId,
  houseIds: toIdList(draft.houseId),
  userIds: toIdList(draft.userIds),
  proportion: draft.proportion,
  collectWay: toNumber(draft.collectWay) ?? 1,
  storageAmount: draft.storageAmount,
  saveTime: draft.saveTime,
  log: toNumber(draft.log),
  report: toNumber(draft.report),
  dataRecovery: toNumber(draft.dataRecovery),
  protocolReport: toNumber(draft.protocolReport),
  protocolReportType:
    draft.protocolReport === "0" ? draft.protocolReportType : undefined,
  timeStamp: nowText(),
  operationType: 0,
});

/** 指令列表查询: 走后端高级检索接口, 失败时清空列表并提示 */
async function handleQuery() {
  loading.value = true;
  try {
    const conditions = searchPlusRef.value?.getConditions?.() || [];
    const page = await getCommandAdvancedPage("collect", {
      basePageParam: {
        pageNo: queryParams.pageNo,
        pageSize: queryParams.pageSize,
      },
      conditions: toQueryConditions(conditions),
    });
    total.value = page.total;
    pageData.value = (page.list || []).map(toCollectItem);
  } catch (error) {
    if (isRequestAborted(error)) return;
    console.error("[指令管理] 流采指令列表接口调用失败", error);
    total.value = 0;
    pageData.value = [];
    notifyRequestError(error, "流采指令列表查询失败");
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
type DetailViewMode = "rule" | "device";

/** 详情展示方式选项: 默认按规则 */
const DETAIL_VIEW_OPTIONS: { value: DetailViewMode; label: string }[] = [
  { value: "rule", label: "按规则" },
  { value: "device", label: "按设备" },
];

const detailVisible = ref(false);
const detailMeta = ref<DrawerMetaItem[]>([]);
const detailRow = ref<CollectCommandItem | null>(null);
/** 详情展示方式: 默认按规则, 可切换为按设备 */
const detailViewMode = ref<DetailViewMode>("rule");
const detailRawXml = ref("");
const detailRuleJson = ref("");

/** ruleList 为空时用行内字段兜出一条规则, 保证详情不出现空段 */
function ruleListOf(row: CollectCommandItem): CollectRuleView[] {
  if (row.ruleList.length) return row.ruleList;
  return [
    toRuleView(
      {
        ruleType: row.ruleType,
        snortRule: row.snortRule,
        domain: row.domain,
        url: row.url,
        srcPort: row.srcPort,
        destPort: row.destPort,
        protocolType: row.protocolType,
        applicationProtocol: row.applicationProtocol,
        businessProtocol: row.businessProtocol,
      },
      row.startTime,
      row.endTime
    ),
  ];
}

/**
 * 规则实际生效的设备串
 *
 * 优先用 ruleJson 里的 `device`; 单规则指令下, 后端若只在行级 `cmdStatus`
 * 回传多设备状态("ip=状态,ip=状态"), 则回落到该字段。
 * 多规则指令无法把行级设备状态归属到具体规则, 因此不做回落。
 */
function ruleDeviceTextOf(
  row: CollectCommandItem,
  list: CollectRuleView[],
  rule: CollectRuleView
): string {
  if (rule.deviceText) return rule.deviceText;
  if (list.length !== 1) return "";
  const raw = String(row.cmdStatus ?? "");
  if (!raw) return "";
  return parseCmdStatus(raw).some((item) => item.deviceIp) ? raw : "";
}

/** 单条规则在各设备上的下发状态(规则级状态, 同一规则在不同设备可能不同) */
function ruleDeviceItems(deviceText: string): DetailItem[] {
  return parseCmdStatus(deviceText)
    .filter((item) => item.deviceIp)
    .map<DetailItem>((item) => ({
      label: "设备",
      labelCode: item.deviceIp,
      value: item.label,
      tag: getCmdStatusTag(item.code),
    }));
}

/** 采集规则段: 单条用一段, 多条按「采集规则 + 规则ID + i / N」逐段铺开, 避免只看到第一条 */
function buildRuleSections(row: CollectCommandItem): DetailSection[] {
  const list = ruleListOf(row);
  return list.map((rule, index) => ({
    title: "采集规则",
    titleCode: rule.ruleId,
    titleSuffix: list.length > 1 ? `${index + 1} / ${list.length}` : "",
    items: [
      { label: "规则 ID", value: rule.ruleId, code: true },
      { label: "规则类型", value: getRuleTypeLabel(rule.ruleType) },
      { label: "规则内容", value: rule.summary, span: 2 },
      ...ruleDeviceItems(ruleDeviceTextOf(row, list, rule)),
      { label: "生效时间", value: rule.startTime },
      { label: "失效时间", value: rule.endTime },
      { label: "Snort 规则", value: rule.snortRule, span: 2 },
      { label: "域名", value: rule.domain },
      { label: "域名匹配方向", value: getPositiveLabel(rule.domainPositive) },
      { label: "URL", value: rule.url, span: 2 },
      { label: "URL 匹配方向", value: getPositiveLabel(rule.urlPositive) },
      { label: "源 IP 段", value: rule.srcIp },
      { label: "源 IP 匹配方向", value: getPositiveLabel(rule.srcIpPositive) },
      { label: "源端口", value: rule.srcPort },
      { label: "目的 IP 段", value: rule.destIp },
      {
        label: "目的 IP 匹配方向",
        value: getPositiveLabel(rule.destIpPositive),
      },
      { label: "目的端口", value: rule.destPort },
      {
        label: "传输层协议",
        value: getTransportProtocolLabel(rule.protocolType),
      },
      {
        label: "应用层协议",
        value: getApplicationProtocolLabel(rule.applicationProtocol),
      },
      {
        label: "业务协议",
        value: getBusinessProtocolLabel(rule.businessProtocol),
      },
    ],
  }));
}

/**
 * 设备规则段(按设备视图): 把 ruleJson 里每条规则的「设备」串(ip=状态,ip=状态)
 * 反向归并成 设备 → 规则列表, 便于按设备核对下发了哪些规则
 *
 * 设备本身没有状态, 状态属于「该规则下发到该设备」的结果, 因此逐条规则展示各自状态。
 */
function buildDeviceSections(row: CollectCommandItem): DetailSection[] {
  const list = ruleListOf(row);
  type DeviceRule = {
    rule: CollectRuleView;
    index: number;
    code: string;
    status: string;
  };
  const groups = new Map<string, DeviceRule[]>();
  const unassigned: DeviceRule[] = [];

  list.forEach((rule, index) => {
    const parsed = parseCmdStatus(ruleDeviceTextOf(row, list, rule));
    const devices = parsed.filter((item) => item.deviceIp);
    if (!devices.length) {
      // 只有状态码没有设备 IP 时, 该状态即规则级状态
      const plain = parsed.find((item) => !item.deviceIp);
      unassigned.push({
        rule,
        index,
        code: plain?.code || "",
        status: plain?.label || "",
      });
      return;
    }
    devices.forEach((item) => {
      const ip = String(item.deviceIp);
      const entries = groups.get(ip) || [];
      entries.push({ rule, index, code: item.code, status: item.label });
      groups.set(ip, entries);
    });
  });

  /** 单条规则行: 规则ID 放字段名后, 状态用标签, 规则内容跟在其后 */
  const ruleItem = (entry: DeviceRule): DetailItem => ({
    label: `规则 ${entry.index + 1} / ${list.length}`,
    labelCode: entry.rule.ruleId,
    value: entry.rule.summary,
    tag: entry.code ? getCmdStatusTag(entry.code) : undefined,
    tagLabel: entry.status || undefined,
    span: 2,
  });

  const sections: DetailSection[] = [];
  groups.forEach((entries, ip) => {
    sections.push({
      title: "设备",
      titleCode: ip,
      titleSuffix: `关联 ${entries.length} 条规则`,
      items: [
        { label: "设备 IP", value: ip, code: true },
        {
          label: "关联规则数",
          value: `${entries.length} / ${list.length}`,
        },
        ...entries.map<DetailItem>((entry) => ruleItem(entry)),
      ],
    });
  });

  // 部分规则有设备、部分没有时, 未标注设备的规则单独成段
  if (unassigned.length && groups.size) {
    sections.push({
      title: "未标注设备",
      titleSuffix: `${unassigned.length} 条规则`,
      items: unassigned.map<DetailItem>((entry) => ruleItem(entry)),
    });
  }

  // 完全没有设备信息(指令尚未下发)时给出提示, 避免整屏空白
  if (!groups.size) {
    sections.push({
      title: "设备",
      titleSuffix: "暂无关联设备",
      items: [
        {
          label: "下发情况",
          value: "该指令尚未下发到具体设备, 暂无按设备的状态信息",
          span: 2,
        },
      ],
    });
  }

  return sections;
}

/** 详情内是否带「设备」信息(规则级 device 或行级 cmdStatus 回传的多设备状态) */
const hasDeviceInfo = computed(() => {
  const row = detailRow.value;
  if (!row) return false;
  const list = ruleListOf(row);
  return list.some((rule) => ruleDeviceTextOf(row, list, rule));
});

/** 详情分段: 默认按规则, 切到按设备时按设备归并规则 */
function buildDetailSections(row: CollectCommandItem): DetailSection[] {
  const ruleSections =
    detailViewMode.value === "device"
      ? buildDeviceSections(row)
      : buildRuleSections(row);
  return [
    {
      title: "指令标识",
      items: [
        { label: "指令编号", value: row.commandId },
        { label: "批次号", value: row.batchNo || "—" },
        { label: "指令状态", value: formatCmdStatusText(row.cmdStatus) },
        { label: "版本号", value: row.version },
        { label: "指令时间", value: row.timeStamp },
        { label: "操作类型", value: getOperationTypeLabel(row.operationType) },
      ],
    },
    {
      title: "采集配置",
      items: [
        { label: "指令来源", value: getCommandSourceLabel(row.source) },
        { label: "采集方式", value: getCollectTypeLabel(row.collectType) },
        { label: "流量数据使用者", value: getDataAreaLabel(row.dataArea) },
        { label: "轮巡标示", value: getCycleTypeLabel(row.cycleType) },
      ],
    },
    // 视图切换器贴在规则段上方
    { title: "", items: [], slot: "view-switch" },
    ...ruleSections,
    {
      title: "采集参数",
      items: [
        { label: "采集方向", value: getCollectWayLabel(row.collectWay) },
        { label: "采集比例", value: formatProportion(row.proportion) },
        { label: "存储量(MB)", value: row.storageAmount ?? "—" },
        { label: "存储时长(天)", value: row.saveTime ?? "—" },
        { label: "日志记录", value: getLogRecordLabel(row.log) },
        { label: "日志上传", value: getUploadLabel(row.report) },
        { label: "文件还原", value: getIsOrNotLabel(row.dataRecovery) },
        {
          label: "协议扩展信息报送",
          value: getIsOrNotLabel(row.protocolReport),
        },
        {
          label: "报送类型",
          value: row.protocolReportType || "—",
        },
      ],
    },
    {
      title: "生效范围",
      items: [
        { label: "IDC/ISP经营者ID", value: row.idcId },
        {
          label: "机房ID",
          value: row.houseIds.length ? row.houseIds.join("、") : "—",
        },
        {
          label: "用户ID",
          value: row.userIds.length ? row.userIds.join("、") : "—",
          span: 2,
        },
      ],
    },
    {
      title: "时间信息",
      items: [
        { label: "生成时间", value: row.timeStamp || "—" },
        { label: "下发时间", value: row.dispatchTime || "—" },
        { label: "创建时间", value: row.createTime || "—" },
        { label: "更新时间", value: row.updateTime || "—" },
        { label: "生效时间", value: row.startTime || "—" },
        { label: "失效时间", value: row.endTime || "—" },
      ],
    },
  ];
}

const detailSections = computed<DetailSection[]>(() =>
  detailRow.value ? buildDetailSections(detailRow.value) : []
);

function showDetail(row: CollectCommandItem) {
  detailMeta.value = [
    { label: "指令编号", value: row.commandId },
    { label: "操作类型", value: getOperationTypeLabel(row.operationType) },
    { label: "指令时间", value: row.timeStamp },
  ];
  detailRow.value = row;
  detailViewMode.value = "rule";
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
    const xml = await getCommandXml("collect", commandId);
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
const editingRow = ref<CollectCommandItem | null>(null);

const toRuleDraft = (rule: CollectRuleView): CollectRuleDraft => ({
  ruleType: rule.ruleType || "2",
  startTime: rule.startTime,
  endTime: rule.endTime,
  snortRule: rule.snortRule,
  domain: rule.domain,
  domainPositive: rule.domainPositive,
  url: rule.url,
  urlPositive: rule.urlPositive,
  srcIp: rule.srcIp,
  srcIpPositive: rule.srcIpPositive,
  srcPort: rule.srcPort,
  destIp: rule.destIp,
  destIpPositive: rule.destIpPositive,
  destPort: rule.destPort,
  protocolType: rule.protocolType,
  applicationProtocol: rule.applicationProtocol,
  businessProtocol: rule.businessProtocol,
});

const formInitial = computed<CollectCommandDraft | null>(() => {
  const row = editingRow.value;
  if (!row) return null;
  return {
    version: row.version,
    source: row.source,
    collectType: row.collectType,
    dataArea: row.dataArea,
    cycleType: row.cycleType,
    rules: row.ruleList.map(toRuleDraft),
    collectWay: row.collectWay,
    proportion: row.proportion,
    storageAmount: row.storageAmount,
    saveTime: row.saveTime,
    log: row.log,
    report: row.report,
    dataRecovery: row.dataRecovery,
    protocolReport: row.protocolReport,
    protocolReportType: row.protocolReportType,
    idcId: row.idcId,
    houseId: row.houseIds.join(","),
    userIds: row.userIds,
  };
});

function openCreate() {
  editingRow.value = null;
  formMode.value = "create";
  createVisible.value = true;
}

function openEdit(row: CollectCommandItem) {
  editingRow.value = row;
  formMode.value = "edit";
  createVisible.value = true;
}

/** 新增 / 编辑表单「下发 / 保存」: 表单按规范分了 rule 节点, 后端按扁平字段接收 */
async function handleFormSuccess(draft: CollectCommandDraft) {
  const target = formMode.value === "edit" ? editingRow.value : null;
  try {
    if (target) {
      await updateCollectCommand(target.commandId, toCollectCommandDTO(draft));
      ElMessage.success("流采指令已更新");
    } else {
      await createCollectCommand(toCollectCommandDTO(draft));
      queryParams.pageNo = 1;
      ElMessage.success("流采指令已下发");
    }
    createVisible.value = false;
    editingRow.value = null;
    formMode.value = "create";
    await handleQuery();
  } catch (error: any) {
    if (isRequestAborted(error)) return;
    console.error("[指令管理] 流采指令提交失败", error);
    notifyRequestError(error, "流采指令提交失败");
  }
}

/** 导入弹框「导入」: 后端已解析入库, 这里只负责提示与刷新 */
async function handleImportSuccess(payload: CommandImportPayload) {
  const result = payload.result;
  if (result) {
    queryParams.pageNo = 1;
    await handleQuery();
    notifyImportResult(result, payload.fileName);
    return;
  }
  ElMessage.warning(`导入未返回结果: ${payload.fileName}`);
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
/* 规则段上方的视图切换条 */
.detail-view {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
  margin-bottom: 12px;
}

/* 分段控件: 浅底槽 + 选中项白底投影, 与全局按钮语言一致 */
.detail-view__seg {
  display: inline-flex;
  gap: 2px;
  padding: 2px;
  background: #eef1fa;
  border: 1px solid #e3e8f5;
  border-radius: 8px;
}

.detail-view__seg-btn {
  min-width: 64px;
  height: 26px;
  padding: 0 12px;
  font-size: 12.5px;
  color: #6b7396;
  cursor: pointer;
  background: transparent;
  border: none;
  border-radius: 6px;
  transition:
    color 0.18s ease,
    background 0.18s ease,
    box-shadow 0.18s ease;

  &:hover {
    color: #3748d3;
  }

  &.is-on {
    font-weight: 600;
    color: #3748d3;
    background: #fff;
    box-shadow: 0 1px 4px rgb(55 72 211 / 18%);
  }
}

.detail-view__hint {
  display: inline-flex;
  gap: 4px;
  align-items: center;
  padding: 2px 8px;
  font-size: 11.8px;
  color: #8d95b8;
  background: #f5f7fd;
  border: 1px solid #e8ecf7;
  border-radius: 10px;
}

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

/* 鼠标移入行样式 - 使用 vxe-table 内置的 .row--hover 类名 */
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

/* 操作列: 详情 / 编辑 / 删除 三个图标按钮等距排列 */
.op-btns {
  display: flex;
  gap: 6px;
  align-items: center;
  justify-content: center;

  :deep(.el-button + .el-button) {
    margin-left: 0;
  }
}
</style>
