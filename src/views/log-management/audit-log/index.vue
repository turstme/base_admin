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
            <TableTitle text="日志审计列表" />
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
        id="LogAudit"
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
          field="idcId"
          title="IDC 编号"
          min-width="150"
          show-overflow
        />
        <vxe-column field="houseId" title="机房编号" min-width="120" />
        <vxe-column field="logType" title="日志类型" min-width="180">
          <template #default="scope">
            <EnumTag :code="scope.row.logType" :map="LOG_TYPE_MAP" />
          </template>
        </vxe-column>
        <vxe-column field="deviceType" title="设备(模块)类型" min-width="150">
          <template #default="scope">
            <EnumTag
              :code="scope.row.deviceType"
              :map="DEVICE_MODULE_TYPE_MAP"
            />
          </template>
        </vxe-column>
        <vxe-column field="deviceId" title="设备编号" min-width="110">
          <template #default="scope">
            {{ scope.row.deviceId || "-" }}
          </template>
        </vxe-column>
        <vxe-column field="userName" title="用户名称" min-width="110">
          <template #default="scope">
            {{ scope.row.userName || "-" }}
          </template>
        </vxe-column>
        <vxe-column
          field="operateContent"
          title="操作内容"
          min-width="240"
          show-overflow
        >
          <template #default="scope">
            {{ scope.row.operateContent || "-" }}
          </template>
        </vxe-column>
        <vxe-column
          field="ipAddress"
          title="服务器 IP"
          min-width="130"
          show-overflow
        />
        <vxe-column field="operIp" title="操作 IP" min-width="130">
          <template #default="scope">
            {{ scope.row.operIp || "-" }}
          </template>
        </vxe-column>
        <vxe-column
          field="fileName"
          title="文件名称"
          min-width="240"
          show-overflow
        >
          <template #default="scope">
            {{ scope.row.fileName || "-" }}
          </template>
        </vxe-column>
        <vxe-column
          field="fileType"
          title="文件类型"
          min-width="190"
          show-overflow
        >
          <template #default="scope">
            <EnumTag :code="scope.row.fileType" :map="FILE_TYPE_MAP" />
          </template>
        </vxe-column>
        <vxe-column field="operateType" title="操作类型" min-width="100">
          <template #default="scope">
            <EnumTag
              :code="scope.row.operateType"
              :map="AUDIT_OPERATE_TYPE_MAP"
              :type-of="getAuditOperateTypeTag"
            />
          </template>
        </vxe-column>
        <vxe-column
          field="operateTime"
          title="操作时间"
          min-width="170"
          show-overflow
          :cell-render="{ name: 'timeSplit' }"
        />
        <vxe-column
          field="timeStamp"
          title="生成时间"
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
      title="日志审计详情"
      badge="audit"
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
import { createFields } from "./fields";
import {
  AUDIT_OPERATE_TYPE_MAP,
  DEVICE_MODULE_TYPE_MAP,
  FILE_TYPE_MAP,
  LOG_TYPE_MAP,
  getAuditOperateTypeLabel,
  getAuditOperateTypeTag,
  getDeviceModuleTypeLabel,
  getFileTypeLabel,
  getLogTypeLabel,
} from "@/constant/command";
import { getLogAdvancedPage, getLogDetail } from "@/api/log-management/logs";
import type { AuditLogRow } from "@/api/log-management/logs";
import { toQueryConditions } from "@/utils/queryCondition";
import { toDateTime, toText } from "@/views/log-management/shared/adapter";
import { ElMessage } from "element-plus";

/** 高级检索字段(接口规范 9.4 日志审计) */
const fields = ref(createFields());

defineOptions({ name: "LogAudit" });

interface LogAuditItem {
  /** 接口版本 */
  version: string;
  /** IDC/ISP 经营者 ID(许可证号) */
  idcId: string;
  /** 机房编号 */
  houseId: string;
  /** 日志记录 ID */
  logId: string;
  /** 日志类型: 0-控制单元操作日志 1-数据日志文件 */
  logType: string;
  /** 设备(模块)类型(8.26) */
  deviceType: string;
  /** 设备编号 */
  deviceId: string;
  /** 用户名称(logType=0 必填) */
  userName: string;
  /** 操作内容(logType=0 必填) */
  operateContent: string;
  /** 服务器 IP */
  ipAddress: string;
  /** 操作 IP(logType=0 必填) */
  operIp: string;
  /** 文件名称(logType=1 必填) */
  fileName: string;
  /** 日志文件类型(表 6-4-1, logType=1 必填) */
  fileType: string;
  /** 操作类型: 1-新增 2-删除 3-上报(logType=1 必填) */
  operateType: string;
  /** 操作时间 */
  operateTime: string;
  /** 生成时间 */
  timeStamp: string;
}

/** 后端行 → 列表行 */
const toAuditItem = (row: any): LogAuditItem => ({
  version: toText(row?.version),
  idcId: toText(row?.idcId),
  houseId: toText(row?.houseId),
  logId: toText(row?.logId ?? row?.logid ?? row?.log_id),
  logType: toText(row?.logType),
  deviceType: toText(row?.deviceType),
  deviceId: toText(row?.deviceId),
  userName: toText(row?.userName),
  operateContent: toText(row?.operateContent),
  ipAddress: toText(row?.ipAddress),
  operIp: toText(row?.operIp),
  fileName: toText(row?.fileName),
  fileType: toText(row?.fileType),
  operateType: toText(row?.operateType),
  operateTime: toDateTime(row?.operateTime),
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
const pageData = ref<LogAuditItem[]>([]);

const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
});

/** 日志列表查询: 走后端高级检索接口 */
async function handleQuery() {
  loading.value = true;
  try {
    const conditions = searchPlusRef.value?.getConditions?.() || [];
    const page = await getLogAdvancedPage<AuditLogRow>("audit", {
      basePageParam: {
        pageNo: queryParams.pageNo,
        pageSize: queryParams.pageSize,
      },
      conditions: toQueryConditions(conditions),
    });
    total.value = page.total ?? 0;
    pageData.value = (page.list || []).map(toAuditItem);
  } catch (error: any) {
    if (isRequestAborted(error)) return;
    console.error("[日志管理] 日志审计列表查询失败", error);
    notifyRequestError(error, "日志审计查询失败");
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

const buildDetailMeta = (row: LogAuditItem): DrawerMetaItem[] => [
  { label: "日志 ID", value: row.logId },
  { label: "操作时间", value: row.operateTime },
];

/** 行数据 → 分组详情(接口失败时的兜底) */
const buildDetailSections = (row: LogAuditItem): DetailSection[] => [
  {
    title: "日志标识",
    items: [
      { label: "日志 ID", value: row.logId, span: 2 },
      { label: "接口版本", value: row.version },
      { label: "IDC/ISP 经营者 ID", value: row.idcId },
      { label: "机房编号", value: row.houseId },
      { label: "生成时间", value: row.timeStamp },
    ],
  },
  {
    title: "日志与设备类型",
    items: [
      { label: "日志类型", value: getLogTypeLabel(row.logType) },
      {
        label: "设备(模块)类型",
        value: getDeviceModuleTypeLabel(row.deviceType),
      },
      { label: "设备编号", value: row.deviceId },
    ],
  },
  {
    title: "操作信息",
    items: [
      { label: "用户名称", value: row.userName },
      { label: "操作类型", value: getAuditOperateTypeLabel(row.operateType) },
      { label: "服务器 IP", value: row.ipAddress },
      { label: "操作 IP", value: row.operIp },
      { label: "操作时间", value: row.operateTime },
      { label: "操作内容", value: row.operateContent, span: 2 },
    ],
  },
  {
    title: "日志文件",
    items: [
      { label: "文件类型", value: getFileTypeLabel(row.fileType) },
      { label: "文件名称", value: row.fileName, span: 2 },
    ],
  },
];

/** 详情: 优先取后端详情接口, 失败时用列表行兜底 */
async function showDetail(row: LogAuditItem) {
  detailMeta.value = buildDetailMeta(row);
  detailSections.value = buildDetailSections(row);
  detailVisible.value = true;
  if (!row.logId) return;
  try {
    const detail = await getLogDetail<AuditLogRow>("audit", row.logId);
    if (detail) {
      const item = toAuditItem(detail);
      detailMeta.value = buildDetailMeta(item);
      detailSections.value = buildDetailSections(item);
    }
  } catch (error) {
    console.warn(
      "[日志管理] 日志审计详情接口调用失败, 已回退列表行数据",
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
