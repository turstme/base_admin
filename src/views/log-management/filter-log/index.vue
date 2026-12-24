<template>
  <div class="app-container">
    <div class="search-bar">
      <SearchPlus
        ref="searchPlusRef"
        :tags="fields"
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
            <TableTitle text="过滤日志列表" />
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

      <vxe-table
        id="LogFilter"
        ref="tableRef"
        v-loading="loading"
        v-adaptive-height="{ bottomOffset: 140 }"
        align="center"
        :row-config="{ keyField: 'logId', height: 40 }"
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
      >
        <vxe-column type="seq" title="序号" width="60" />
        <vxe-column
          field="logId"
          title="日志 ID"
          min-width="200"
          show-overflow
        />
        <vxe-column
          field="commandId"
          title="指令编号"
          min-width="140"
          show-overflow
        />
        <vxe-column field="idcId" title="IDC 编号" min-width="110" />
        <vxe-column field="provinceId" title="上报省份" min-width="100">
          <template #default="scope">
            <EnumTag :code="scope.row.provinceId" :map="CHINA_PROVINCE_MAP" />
          </template>
        </vxe-column>
        <vxe-column field="houseId" title="机房编号" min-width="120" />
        <vxe-column field="srcIp" title="源 IP" min-width="130" show-overflow />
        <vxe-column field="srcPort" title="源端口" min-width="90" />
        <vxe-column
          field="destIp"
          title="目的 IP"
          min-width="130"
          show-overflow
        />
        <vxe-column field="destPort" title="目的端口" min-width="90" />
        <vxe-column
          field="domainName"
          title="域名"
          min-width="180"
          show-overflow
        />
        <vxe-column field="trafficType" title="流量类型" min-width="100">
          <template #default="scope">
            <EnumTag :code="scope.row.trafficType" :map="TRAFFIC_TYPE_MAP" />
          </template>
        </vxe-column>
        <vxe-column field="protocol" title="传输层协议" min-width="110">
          <template #default="scope">
            <EnumTag :code="scope.row.protocol" :map="TRANSPORT_PROTOCOL_MAP" />
          </template>
        </vxe-column>
        <vxe-column
          field="applicationProtocol"
          title="应用层协议"
          min-width="120"
          show-overflow
        >
          <template #default="scope">
            <EnumTag
              :code="scope.row.applicationProtocol"
              :map="APPLICATION_PROTOCOL_MAP"
            />
          </template>
        </vxe-column>
        <vxe-column
          field="businessProtocol"
          title="业务协议"
          min-width="130"
          show-overflow
        >
          <template #default="scope">
            <EnumTag
              :code="scope.row.businessProtocol"
              :map="BUSINESS_PROTOCOL_MAP"
            />
          </template>
        </vxe-column>
        <vxe-column field="proxyType" title="代理类型" min-width="110">
          <template #default="scope">
            <EnumTag :code="scope.row.proxyType" :map="PROXY_TYPE_MAP" />
          </template>
        </vxe-column>
        <vxe-column field="proxyIp" title="代理 IP" min-width="130">
          <template #default="scope">
            {{ scope.row.proxyIp || "-" }}
          </template>
        </vxe-column>
        <vxe-column field="proxyPort" title="代理端口" min-width="100">
          <template #default="scope">
            {{ scope.row.proxyPort || "-" }}
          </template>
        </vxe-column>
        <vxe-column field="title" title="标题" min-width="200" show-overflow />
        <vxe-column
          field="content"
          title="内容"
          min-width="240"
          show-overflow
        />
        <vxe-column field="url" title="URL" min-width="240" show-overflow />
        <vxe-column
          field="attachTitle"
          title="附件标题"
          min-width="180"
          show-overflow
        >
          <template #default="scope">
            {{ scope.row.attachTitle || "-" }}
          </template>
        </vxe-column>
        <vxe-column
          field="attachFile"
          title="附件文件"
          min-width="180"
          show-overflow
        >
          <template #default="scope">
            {{ scope.row.attachFile || "-" }}
          </template>
        </vxe-column>
        <vxe-column field="virusOs" title="病毒主机操作系统" min-width="140">
          <template #default="scope">
            <EnumTag :code="scope.row.virusOs" :map="VIRUS_OS_MAP" />
          </template>
        </vxe-column>
        <vxe-column
          field="gatherTime"
          title="取证时间"
          min-width="170"
          show-overflow
          :cell-render="{ name: 'timeSplit' }"
        />
        <vxe-column
          field="timeStamp"
          title="指令时间"
          min-width="170"
          show-overflow
          :cell-render="{ name: 'timeSplit' }"
        />

        <vxe-column field="op" title="操作" fixed="right" min-width="100">
          <template #default="scope">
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
                  @mouseenter="handleMouseEnter(scope.row.logId, 'detail')"
                  @mouseleave="handleMouseLeave"
                >
                  <svg-icon
                    :size="
                      isHovered(scope.row.logId, 'detail') ? '18px' : '16px'
                    "
                    :color="
                      isHovered(scope.row.logId, 'detail')
                        ? 'var(--el-color-primary)'
                        : 'var(--menu-text)'
                    "
                    icon-class="new_info"
                  />
                </span>
              </el-button>
            </el-tooltip>
          </template>
        </vxe-column>
      </vxe-table>

      <pagination
        v-if="total > 0"
        v-model:total="total"
        v-model:page="queryParams.pageNo"
        v-model:limit="queryParams.pageSize"
        @pagination="handleQuery"
      />
    </el-card>

    <DetailDrawer
      v-model="detailVisible"
      title="过滤日志详情"
      badge="filter"
      :meta="detailMeta"
      tip="字段口径与上报内容一致, 空值字段不展示"
      :sections="detailSections"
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
import type { DetailSection } from "@/components/DetailDrawer/index.vue";
import type { DrawerMetaItem } from "@/components/AppDrawer/index.vue";
import EnumTag from "@/components/EnumTag/index.vue";
import { createFields } from "./fields";
import { CHINA_PROVINCE_MAP, getProvinceName } from "@/constant/province";
import {
  getApplicationProtocolLabel,
  getBusinessProtocolLabel,
  getProxyTypeLabel,
  getTrafficTypeLabel,
  getTransportProtocolLabel,
  getVirusOsLabel,
  APPLICATION_PROTOCOL_MAP,
  BUSINESS_PROTOCOL_MAP,
  PROXY_TYPE_MAP,
  TRAFFIC_TYPE_MAP,
  TRANSPORT_PROTOCOL_MAP,
  VIRUS_OS_MAP,
} from "@/constant/command";
import { getLogAdvancedPage, getLogDetail } from "@/api/log-management/logs";
import type { FilterLogRow } from "@/api/log-management/logs";
import { toQueryConditions } from "@/utils/queryCondition";
import {
  toDateTime,
  toLongText,
  toText,
} from "@/views/log-management/shared/adapter";
import { ElMessage } from "element-plus";

/** 高级检索字段(接口规范 9.4 过滤日志) */
const fields = ref(createFields());

defineOptions({ name: "LogFilter" });

interface FilterResultItem {
  /** 接口版本 */
  version: string;
  /** 上报省份(6 位省码) */
  provinceId: string;
  /** IDC 编号 */
  idcId: string;
  /** 日志 ID */
  logId: string;
  /** 指令编号 */
  commandId: string;
  /** 机房编号 */
  houseId: string;
  /** 源 IP */
  srcIp: string;
  /** 目的 IP */
  destIp: string;
  /** 源端口 */
  srcPort: string;
  /** 目的端口 */
  destPort: string;
  /** 域名 */
  domainName: string;
  /** 流量类型: 1-入向 2-出向 */
  trafficType: string;
  /** 传输层协议 */
  protocol: string;
  /** 应用层协议(8.12) */
  applicationProtocol: string;
  /** 业务协议(8.13) */
  businessProtocol: string;
  /** 代理类型(8.5) */
  proxyType: string;
  /** 代理 IP */
  proxyIp: string;
  /** 代理端口 */
  proxyPort: string;
  /** 标题 */
  title: string;
  /** 内容 */
  content: string;
  /** URL */
  url: string;
  /** 附件标题 */
  attachTitle: string;
  /** 附件文件 */
  attachFile: string;
  /** 病毒主机操作系统(8.x) */
  virusOs: string;
  /** 取证时间 */
  gatherTime: string;
  /** 指令时间 */
  timeStamp: string;
}

/** 后端行 → 列表行 */
const toFilterItem = (row: any): FilterResultItem => ({
  version: toText(row?.version),
  provinceId: toText(row?.provinceId),
  idcId: toText(row?.idcId),
  logId: toText(row?.logId ?? row?.logid ?? row?.log_id),
  commandId: toText(row?.commandId),
  houseId: toText(row?.houseId),
  srcIp: toText(row?.srcIp),
  destIp: toText(row?.destIp),
  srcPort: toText(row?.srcPort),
  destPort: toText(row?.destPort),
  domainName: toText(row?.domainName ?? row?.domain),
  trafficType: toText(row?.trafficType),
  protocol: toText(row?.protocol ?? row?.protocolType),
  applicationProtocol: toText(row?.applicationProtocol),
  businessProtocol: toText(row?.businessProtocol),
  proxyType: toText(row?.proxyType),
  proxyIp: toText(row?.proxyIp),
  proxyPort: toText(row?.proxyPort),
  title: toText(row?.title),
  content: toText(row?.content),
  url: toText(row?.url),
  attachTitle: toText(row?.attachTitle),
  attachFile: toText(row?.attachFile),
  virusOs: toText(row?.virusOs),
  gatherTime: toDateTime(row?.gatherTime),
  timeStamp: toDateTime(row?.timeStamp),
});

const searchPlusRef = ref();
const toolbarRef = ref<VxeToolbarInstance>();
const tableRef = ref<VxeTableInstance>();

/** 时间列统一配色(与其它列表保持一致) */
function cellClassName({ column }: any) {
  if (column.field?.includes("Time") || column.field?.includes("time")) {
    return "custom-time-style";
  }
  return "";
}

const loading = ref(false);
const total = ref(0);
const pageData = ref<FilterResultItem[]>([]);

const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
});

/** 日志列表查询: 走后端高级检索接口 */
async function handleQuery() {
  loading.value = true;
  try {
    const conditions = searchPlusRef.value?.getConditions?.() || [];
    const page = await getLogAdvancedPage<FilterLogRow>("filter", {
      basePageParam: {
        pageNo: queryParams.pageNo,
        pageSize: queryParams.pageSize,
      },
      conditions: toQueryConditions(conditions),
    });
    total.value = page.total ?? 0;
    pageData.value = (page.list || []).map(toFilterItem);
  } catch (error: any) {
    if (isRequestAborted(error)) return;
    console.error("[日志管理] 过滤日志列表查询失败", error);
    notifyRequestError(error, "过滤日志查询失败");
    total.value = 0;
    pageData.value = [];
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

const buildDetailMeta = (row: FilterResultItem): DrawerMetaItem[] => [
  { label: "日志 ID", value: row.logId },
  { label: "上报省份", value: getProvinceName(row.provinceId) },
  { label: "取证时间", value: row.gatherTime },
];

/** 行数据 → 分组详情(接口失败时的兜底) */
const buildDetailSections = (row: FilterResultItem): DetailSection[] => [
  {
    title: "日志标识",
    items: [
      { label: "日志 ID", value: row.logId, span: 2 },
      { label: "接口版本", value: row.version },
      { label: "上报省份", value: getProvinceName(row.provinceId) },
      { label: "IDC 编号", value: row.idcId },
      { label: "机房编号", value: row.houseId },
      { label: "指令编号", value: row.commandId },
    ],
  },
  {
    title: "五元组与域名",
    items: [
      { label: "源 IP", value: row.srcIp },
      { label: "源端口", value: row.srcPort },
      { label: "目的 IP", value: row.destIp },
      { label: "目的端口", value: row.destPort },
      { label: "域名", value: row.domainName },
      { label: "流量类型", value: getTrafficTypeLabel(row.trafficType) },
    ],
  },
  {
    title: "协议类型",
    items: [
      { label: "传输层协议", value: getTransportProtocolLabel(row.protocol) },
      {
        label: "应用层协议",
        value: getApplicationProtocolLabel(row.applicationProtocol),
      },
      {
        label: "业务协议",
        value: getBusinessProtocolLabel(row.businessProtocol),
      },
    ],
  },
  {
    title: "代理信息",
    items: [
      { label: "代理类型", value: getProxyTypeLabel(row.proxyType) },
      { label: "代理 IP", value: row.proxyIp },
      { label: "代理端口", value: row.proxyPort },
    ],
  },
  {
    title: "取证内容",
    items: [
      { label: "标题", value: toLongText(row.title), span: 2 },
      { label: "内容", value: toLongText(row.content), span: 2 },
      { label: "URL", value: row.url, span: 2 },
    ],
  },
  {
    title: "附件与取证",
    items: [
      { label: "附件标题", value: row.attachTitle },
      { label: "附件文件", value: row.attachFile },
      { label: "病毒主机操作系统", value: getVirusOsLabel(row.virusOs) },
      { label: "取证时间", value: row.gatherTime },
      { label: "指令时间", value: row.timeStamp },
    ],
  },
];

/** 详情: 优先取后端详情接口, 失败时用列表行兜底 */
async function showDetail(row: FilterResultItem) {
  detailMeta.value = buildDetailMeta(row);
  detailSections.value = buildDetailSections(row);
  detailVisible.value = true;
  if (!row.logId) return;
  try {
    const detail = await getLogDetail<FilterLogRow>("filter", row.logId);
    if (detail) {
      const item = toFilterItem(detail);
      detailMeta.value = buildDetailMeta(item);
      detailSections.value = buildDetailSections(item);
    }
  } catch (error) {
    console.warn(
      "[日志管理] 过滤日志详情接口调用失败, 已回退列表行数据",
      error
    );
  }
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
</style>
