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
            <TableTitle text="活跃URL资源统计信息" />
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
        id="LogActiveUrl"
        ref="tableRef"
        v-loading="loading"
        v-adaptive-height="{ bottomOffset: 140 }"
        align="center"
        :row-config="{ height: 40 }"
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
          field="version"
          title="版本号"
          min-width="90"
          :visible="false"
        />
        <vxe-column field="provinceId" title="省 ID" min-width="110">
          <template #default="scope">
            {{ getProvinceName(scope.row.provinceId) }}
          </template>
        </vxe-column>
        <vxe-column
          field="idcId"
          title="IDC/ISP 经营者 ID"
          min-width="180"
          show-overflow
        />
        <vxe-column field="houseId" title="机房 ID" min-width="120" />
        <vxe-column
          field="ip"
          title="对应 IP 地址"
          min-width="150"
          show-overflow
        />
        <vxe-column field="url" title="在线活跃的 URL" min-width="260">
          <template #default="scope">
            <el-tooltip
              v-if="scope.row.url"
              effect="dark"
              placement="top"
              popper-class="log-text-tip"
            >
              <template #content>
                <div class="log-text-tip__body">{{ scope.row.url }}</div>
              </template>
              <span class="cell-ellipsis">{{ scope.row.url }}</span>
            </el-tooltip>
            <span v-else>-</span>
          </template>
        </vxe-column>
        <vxe-column field="trafficType" title="流量类型" min-width="110">
          <template #default="scope">
            <EnumTag :code="scope.row.trafficType" :map="TRAFFIC_TYPE_MAP" />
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
        <vxe-column field="referer" title="来源 URL" min-width="220">
          <template #default="scope">
            <el-tooltip
              v-if="scope.row.referer"
              effect="dark"
              placement="top"
              popper-class="log-text-tip"
            >
              <template #content>
                <div class="log-text-tip__body">{{ scope.row.referer }}</div>
              </template>
              <span class="cell-ellipsis">{{ scope.row.referer }}</span>
            </el-tooltip>
            <span v-else>-</span>
          </template>
        </vxe-column>
        <vxe-column field="location" title="重定向 URL" min-width="220">
          <template #default="scope">
            <el-tooltip
              v-if="scope.row.location"
              effect="dark"
              placement="top"
              popper-class="log-text-tip"
            >
              <template #content>
                <div class="log-text-tip__body">{{ scope.row.location }}</div>
              </template>
              <span class="cell-ellipsis">{{ scope.row.location }}</span>
            </el-tooltip>
            <span v-else>-</span>
          </template>
        </vxe-column>
        <vxe-column field="title" title="标题" min-width="180" show-overflow />
        <vxe-column field="content" title="内容" min-width="150">
          <template #default="scope">
            <el-tooltip
              v-if="scope.row.content"
              effect="dark"
              placement="top"
              popper-class="log-text-tip"
            >
              <template #content>
                <div class="log-text-tip__body">
                  {{ previewText(scope.row.content) }}
                </div>
              </template>
              <span class="cell-link">{{ scope.row.content.length }} 字符</span>
            </el-tooltip>
            <span v-else>-</span>
          </template>
        </vxe-column>
        <vxe-column
          field="findIpListFirstTime"
          title="首次采集时间"
          min-width="170"
          show-overflow
          :cell-render="{ name: 'timeSplit' }"
        />
        <vxe-column
          field="findIpListLastTime"
          title="最后活跃时间"
          min-width="170"
          show-overflow
          :cell-render="{ name: 'timeSplit' }"
        />
        <vxe-column field="visitsCount" title="访问量" min-width="110" />
        <vxe-column
          field="day"
          title="分区日期"
          min-width="120"
          :visible="false"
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
                  @mouseenter="handleMouseEnter(scope.rowIndex, 'detail')"
                  @mouseleave="handleMouseLeave"
                >
                  <svg-icon
                    :size="
                      isHovered(scope.rowIndex, 'detail') ? '18px' : '16px'
                    "
                    :color="
                      isHovered(scope.rowIndex, 'detail')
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
      title="活跃URL资源统计信息详情"
      badge="active-url"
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
import {
  getApplicationProtocolLabel,
  getTrafficTypeLabel,
  APPLICATION_PROTOCOL_MAP,
  TRAFFIC_TYPE_MAP,
} from "@/constant/command";
import { getProvinceName } from "@/constant/province";
import { getLogAdvancedPage, getLogDetail } from "@/api/log-management/logs";
import type { ActiveUrlLogRow } from "@/api/log-management/logs";
import { toQueryConditions } from "@/utils/queryCondition";
import {
  toDateTime,
  toLongText,
  toSpecText,
  toText,
} from "@/views/log-management/shared/adapter";
import { ElMessage } from "element-plus";

/** 高级检索字段(接口规范 9.4.1.10 表 9-4-12) */
const fields = ref(createFields());

defineOptions({ name: "LogActiveUrl" });

/** 悬浮提示里长文本的最大展示长度 */
const PREVIEW_LIMIT = 300;

const previewText = (text: string) =>
  text.length > PREVIEW_LIMIT ? `${text.slice(0, PREVIEW_LIMIT)}…` : text;

/** 列表行(全部转成字符串展示, 空值由表格显示占位符) */
interface ActiveUrlLogItem {
  /** 后端返回的日志ID(不在检索白名单内, 存在时才可调详情接口) */
  logId: string;
  version: string;
  provinceId: string;
  idcId: string;
  houseId: string;
  ip: string;
  url: string;
  trafficType: string;
  applicationProtocol: string;
  referer: string;
  location: string;
  title: string;
  content: string;
  findIpListFirstTime: string;
  findIpListLastTime: string;
  visitsCount: string;
  day: string;
}

/** 后端行 → 列表行(规范要求 base64 的文本字段统一解码) */
const toLogItem = (row: any): ActiveUrlLogItem => ({
  logId: toText(row?.logId ?? row?.logid ?? row?.log_id),
  version: toText(row?.version),
  provinceId: toText(row?.provinceId),
  idcId: toText(row?.idcId),
  houseId: toText(row?.houseId),
  ip: toText(row?.ip),
  url: toSpecText(row?.url),
  trafficType: toText(row?.trafficType),
  applicationProtocol: toText(row?.applicationProtocol),
  referer: toSpecText(row?.referer),
  location: toSpecText(row?.location),
  title: toSpecText(row?.title),
  content: toSpecText(row?.content),
  findIpListFirstTime: toDateTime(row?.findIpListFirstTime),
  findIpListLastTime: toDateTime(row?.findIpListLastTime),
  visitsCount: toText(row?.visitsCount),
  day: toText(row?.day),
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
const pageData = ref<ActiveUrlLogItem[]>([]);

const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
});

/** 日志列表查询: 走后端高级检索接口 */
async function handleQuery() {
  loading.value = true;
  try {
    const conditions = searchPlusRef.value?.getConditions?.() || [];
    const page = await getLogAdvancedPage<ActiveUrlLogRow>("active-url", {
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
    console.error("[日志管理] 活跃URL资源统计信息查询失败", error);
    notifyRequestError(error, "活跃URL资源统计信息查询失败");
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

const buildDetailMeta = (row: ActiveUrlLogItem): DrawerMetaItem[] => [
  { label: "对应 IP", value: row.ip },
  { label: "省 ID", value: getProvinceName(row.provinceId) },
  { label: "分区日期", value: row.day },
];

/** 行数据 → 分组详情(该日志类型无 logId 白名单, 只能以列表行为准) */
const buildDetailSections = (row: ActiveUrlLogItem): DetailSection[] => [
  {
    title: "上报标识",
    items: [
      { label: "版本号", value: row.version },
      { label: "省 ID", value: getProvinceName(row.provinceId) },
      { label: "IDC/ISP 经营者 ID", value: row.idcId },
      { label: "机房 ID", value: row.houseId },
      { label: "分区日期", value: row.day },
    ],
  },
  {
    title: "资源与访问",
    items: [
      { label: "对应 IP 地址", value: row.ip },
      { label: "流量类型", value: getTrafficTypeLabel(row.trafficType) },
      {
        label: "应用层协议",
        value: getApplicationProtocolLabel(row.applicationProtocol),
      },
      { label: "访问量", value: row.visitsCount },
    ],
  },
  {
    title: "时间信息",
    items: [
      { label: "首次采集时间", value: row.findIpListFirstTime },
      { label: "最后活跃时间", value: row.findIpListLastTime },
    ],
  },
  {
    title: "URL 与页面内容",
    items: [
      { label: "在线活跃的 URL", value: row.url, span: 2 },
      { label: "来源 URL", value: row.referer, span: 2 },
      { label: "重定向 URL", value: row.location, span: 2 },
      { label: "标题", value: toLongText(row.title), span: 2 },
      { label: "内容", value: toLongText(row.content), span: 2 },
    ],
  },
];

/** 详情: 先渲染列表行, 后端回了 logId 时再用详情接口覆盖 */
async function showDetail(row: ActiveUrlLogItem) {
  detailMeta.value = buildDetailMeta(row);
  detailSections.value = buildDetailSections(row);
  detailVisible.value = true;
  if (!row.logId) return;
  try {
    const detail = await getLogDetail<ActiveUrlLogRow>("active-url", row.logId);
    if (detail) {
      const item = toLogItem(detail);
      detailMeta.value = buildDetailMeta(item);
      detailSections.value = buildDetailSections(item);
    }
  } catch (error) {
    console.warn(
      "[日志管理] 活跃URL资源统计信息详情接口调用失败, 已回退列表行数据",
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

/* 长文本单元格单行省略, 完整内容悬浮查看 */
.cell-ellipsis {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cell-link {
  color: var(--el-color-primary);
  cursor: pointer;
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

<style lang="scss">
/* 长文本悬浮提示: 限宽 + 自动换行, 避免超长 URL 撑破气泡 */
.log-text-tip {
  max-width: 520px;

  .log-text-tip__body {
    max-height: 260px;
    overflow-y: auto;
    line-height: 1.6;
    word-break: break-all;
    white-space: pre-wrap;
  }
}
</style>
