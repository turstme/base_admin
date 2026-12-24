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
            <TableTitle text="访问日志列表" />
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
        id="LogAccess"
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
          title="日志ID"
          min-width="150"
          show-overflow
        />
        <vxe-column field="idcId" title="IDC编号" min-width="110" />
        <vxe-column field="houseId" title="机房编号" min-width="120" />
        <vxe-column field="srcIp" title="源IP" min-width="140" show-overflow />
        <vxe-column
          field="destIp"
          title="目的IP"
          min-width="140"
          show-overflow
        />
        <vxe-column field="srcPort" title="源端口" min-width="90" />
        <vxe-column field="destPort" title="目的端口" min-width="100" />
        <vxe-column field="domain" title="域名" min-width="180" show-overflow />
        <vxe-column field="url" title="URL" min-width="220" show-overflow />
        <vxe-column field="protocolType" title="传输层协议" min-width="120">
          <template #default="scope">
            <EnumTag
              :code="scope.row.protocolType"
              :map="TRANSPORT_PROTOCOL_MAP"
            />
          </template>
        </vxe-column>
        <vxe-column
          field="applicationProtocol"
          title="应用层协议"
          min-width="120"
        >
          <template #default="scope">
            <EnumTag
              :code="scope.row.applicationProtocol"
              :map="APPLICATION_PROTOCOL_MAP"
            />
          </template>
        </vxe-column>
        <vxe-column field="businessProtocol" title="业务协议" min-width="120">
          <template #default="scope">
            <EnumTag
              :code="scope.row.businessProtocol"
              :map="BUSINESS_PROTOCOL_MAP"
            />
          </template>
        </vxe-column>
        <vxe-column
          field="accessTime"
          title="访问时间"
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
        :page-sizes="[10]"
        @pagination="handleQuery"
      />
    </el-card>

    <DetailDrawer
      v-model="detailVisible"
      title="访问日志详情"
      badge="access"
      :meta="detailMeta"
      tip="字段口径按后端访问日志(CSV)上报内容, 空值字段不展示"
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
import {
  getApplicationProtocolLabel,
  getBusinessProtocolLabel,
  getTransportProtocolLabel,
  APPLICATION_PROTOCOL_MAP,
  BUSINESS_PROTOCOL_MAP,
  TRANSPORT_PROTOCOL_MAP,
} from "@/constant/command";
import { getLogAdvancedPage, getLogDetail } from "@/api/log-management/logs";
import type { AccessLogRow } from "@/api/log-management/logs";
import { toQueryConditions } from "@/utils/queryCondition";
import { toDateTime, toText } from "@/views/log-management/shared/adapter";
import { ElMessage } from "element-plus";

/** 高级检索字段(访问日志) */
const fields = ref(createFields());

defineOptions({ name: "LogAccess" });

interface AccessLogItem {
  /** 日志ID(后端字段 logId) */
  logId: string;
  /** 接口版本 */
  version: string;
  /** IDC 编号 */
  idcId: string;
  /** 机房编号 */
  houseId: string;
  /** 源IP */
  srcIp: string;
  /** 目的IP */
  destIp: string;
  /** 源端口 */
  srcPort: string;
  /** 目的端口 */
  destPort: string;
  /** 域名 */
  domain: string;
  /** URL */
  url: string;
  /** 传输层协议类型 */
  protocolType: string;
  /** 应用层协议类型(8.12) */
  applicationProtocol: string;
  /** 业务协议类型(8.13) */
  businessProtocol: string;
  /** 访问时间 */
  accessTime: string;
  /** 上报时间(后端访问日志白名单不含该字段, 有值时在详情展示) */
  timeStamp: string;
}

/** 后端行 → 列表行 */
const toLogItem = (row: any): AccessLogItem => ({
  logId: toText(row?.logId ?? row?.logid ?? row?.log_id),
  version: toText(row?.version),
  idcId: toText(row?.idcId),
  houseId: toText(row?.houseId),
  srcIp: toText(row?.srcIp),
  destIp: toText(row?.destIp),
  srcPort: toText(row?.srcPort),
  destPort: toText(row?.destPort),
  domain: toText(row?.domain),
  url: toText(row?.url),
  protocolType: toText(row?.protocolType),
  applicationProtocol: toText(row?.applicationProtocol),
  businessProtocol: toText(row?.businessProtocol),
  accessTime: toDateTime(row?.accessTime),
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
const pageData = ref<AccessLogItem[]>([]);

const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
});

/** 日志列表查询: 走后端高级检索接口 */
async function handleQuery() {
  loading.value = true;
  try {
    const conditions = searchPlusRef.value?.getConditions?.() || [];
    const page = await getLogAdvancedPage<AccessLogRow>("access", {
      basePageParam: {
        pageNo: queryParams.pageNo,
        pageSize: queryParams.pageSize,
      },
      conditions: toQueryConditions(conditions),
    });
    total.value = page.total ?? 0;
    pageData.value = (page.list || []).map(toLogItem);
  } catch (error: any) {
    if (isRequestAborted(error)) return;
    console.error("[日志管理] 访问日志列表查询失败", error);
    notifyRequestError(error, "访问日志查询失败");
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

const buildDetailMeta = (row: AccessLogItem): DrawerMetaItem[] => [
  { label: "日志ID", value: row.logId },
  { label: "访问时间", value: row.accessTime },
  { label: "机房编号", value: row.houseId },
];

/** 行数据 → 分组详情(接口失败时的兜底) */
const buildDetailSections = (row: AccessLogItem): DetailSection[] => [
  {
    title: "日志标识",
    items: [
      { label: "日志ID", value: row.logId, span: 2 },
      { label: "接口版本", value: row.version },
      { label: "IDC编号", value: row.idcId },
      { label: "机房编号", value: row.houseId },
    ],
  },
  {
    title: "访问链路",
    items: [
      { label: "源IP", value: row.srcIp },
      { label: "源端口", value: row.srcPort },
      { label: "目的IP", value: row.destIp },
      { label: "目的端口", value: row.destPort },
      { label: "域名", value: row.domain },
      { label: "URL", value: row.url, span: 2 },
    ],
  },
  {
    title: "协议类型",
    items: [
      {
        label: "传输层协议",
        value: getTransportProtocolLabel(row.protocolType),
      },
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
    title: "时间信息",
    items: [
      { label: "访问时间", value: row.accessTime },
      { label: "上报时间", value: row.timeStamp },
    ],
  },
];

/** 详情: 优先取后端详情接口, 失败时用列表行兜底 */
async function showDetail(row: AccessLogItem) {
  detailMeta.value = buildDetailMeta(row);
  detailSections.value = buildDetailSections(row);
  detailVisible.value = true;
  if (!row.logId) return;
  try {
    const detail = await getLogDetail<AccessLogRow>("access", row.logId);
    if (detail) {
      const item = toLogItem(detail);
      detailMeta.value = buildDetailMeta(item);
      detailSections.value = buildDetailSections(item);
    }
  } catch (error) {
    console.warn(
      "[日志管理] 访问日志详情接口调用失败, 已回退列表行数据",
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
