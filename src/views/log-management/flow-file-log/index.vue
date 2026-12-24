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
            <TableTitle text="流量文件列表" />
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
        id="LogFlowFile"
        ref="tableRef"
        v-loading="loading"
        v-adaptive-height="{ bottomOffset: 140 }"
        align="center"
        :row-config="{ keyField: 'rowKey', height: 40 }"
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
          field="flowFileName"
          title="流量文件名称"
          min-width="260"
          show-overflow
        />
        <vxe-column field="houseId" title="机房编号" min-width="120" />
        <vxe-column field="dataType" title="数据类型" min-width="140">
          <template #default="scope">
            <EnumTag :code="scope.row.dataType" :map="DATA_STATE_TYPE_MAP" />
          </template>
        </vxe-column>
        <vxe-column
          field="reportDate"
          title="上报日期"
          min-width="130"
          show-overflow
        />
        <vxe-column
          field="commandId"
          title="指令编号"
          min-width="140"
          show-overflow
        />
        <vxe-column field="provinceId" title="上报省份" min-width="100">
          <template #default="scope">
            <EnumTag :code="scope.row.provinceId" :map="CHINA_PROVINCE_MAP" />
          </template>
        </vxe-column>
        <vxe-column field="vendorId" title="厂商编号" min-width="110" />
        <vxe-column field="deviceType" title="设备类型" min-width="140">
          <template #default="scope">
            <EnumTag
              :code="scope.row.deviceType"
              :map="DEVICE_MODULE_TYPE_MAP"
            />
          </template>
        </vxe-column>
        <vxe-column
          field="deviceId"
          title="设备编号"
          min-width="160"
          show-overflow
        />
        <vxe-column
          field="filePath"
          title="文件存放路径"
          min-width="320"
          show-overflow
        />
        <vxe-column
          field="insertTime"
          title="插入时间"
          min-width="170"
          show-overflow
          :cell-render="{ name: 'timeSplit' }"
        />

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
                    @mouseenter="handleMouseEnter(scope.row.rowKey, 'detail')"
                    @mouseleave="handleMouseLeave"
                  >
                    <svg-icon
                      :size="
                        isHovered(scope.row.rowKey, 'detail') ? '18px' : '16px'
                      "
                      :color="
                        isHovered(scope.row.rowKey, 'detail')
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
                content="下载文件"
                placement="top-start"
              >
                <el-button
                  type="primary"
                  size="small"
                  link
                  :disabled="downloadingKey === scope.row.rowKey"
                  @click="downloadFlowFile(scope.row)"
                >
                  <span
                    class="active-hover-wrapper"
                    @mouseenter="handleMouseEnter(scope.row.rowKey, 'download')"
                    @mouseleave="handleMouseLeave"
                  >
                    <svg-icon
                      :size="
                        isHovered(scope.row.rowKey, 'download')
                          ? '18px'
                          : '16px'
                      "
                      :color="
                        isHovered(scope.row.rowKey, 'download')
                          ? 'var(--el-color-primary)'
                          : 'var(--menu-text)'
                      "
                      icon-class="new_download"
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
        @pagination="handleQuery"
      />
    </el-card>

    <DetailDrawer
      v-model="detailVisible"
      title="流量文件详情"
      badge="flow-file"
      :meta="detailMeta"
      tip="字段口径按取证文件台账接口, 空值字段不展示"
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
  DATA_STATE_TYPE_MAP,
  DEVICE_MODULE_TYPE_MAP,
  getDataStateTypeLabel,
  getDeviceModuleTypeLabel,
} from "@/constant/command";
import {
  getFlowFileAdvancedPage,
  getFlowFileBlob,
} from "@/api/log-management/logs";
import type { FlowFileRecord } from "@/api/log-management/logs";
import { toQueryConditions } from "@/utils/queryCondition";
import { toDateTime, toText } from "@/views/log-management/shared/adapter";
import { ElMessage } from "element-plus";
import { downloadByHelfAndName } from "@/utils";
import { useDownloadLoading } from "@/hooks/useDownloadLoading";
import { useFileStore } from "@/store/modules/file";
import { startDownloadProgress } from "@/utils/downloadProgress";

/** 高级检索字段(取证文件台账) */
const fields = ref(createFields());

defineOptions({ name: "LogFlowFile" });

/** 列表行 */
interface FlowFileRow {
  /** 行主键: 台账无唯一 ID, 用业务字段拼一个稳定键 */
  rowKey: string;
  flowFileName: string;
  houseId: string;
  dataType: string;
  reportDate: string;
  commandId: string;
  provinceId: string;
  vendorId: string;
  deviceType: string;
  deviceId: string;
  filePath: string;
  insertTime: string;
}

/** 后端行 → 列表行 */
const toFlowFileItem = (row?: FlowFileRecord | null): FlowFileRow => {
  const item = {
    flowFileName: toText(row?.flowFileName),
    houseId: toText(row?.houseId),
    dataType: toText(row?.dataType),
    reportDate: toText(row?.reportDate),
    commandId: toText(row?.commandId),
    provinceId: toText(row?.provinceId),
    vendorId: toText(row?.vendorId),
    deviceType: toText(row?.deviceType),
    deviceId: toText(row?.deviceId),
    filePath: toText(row?.filePath),
    insertTime: toDateTime(row?.insertTime),
  };
  return {
    ...item,
    rowKey: [
      item.flowFileName,
      item.houseId,
      item.deviceId,
      item.commandId,
      item.insertTime,
    ].join("|"),
  };
};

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
const pageData = ref<FlowFileRow[]>([]);

const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
});

/** 列表查询: 走后端高级检索接口(单页上限 200 条) */
async function handleQuery() {
  loading.value = true;
  try {
    const conditions = searchPlusRef.value?.getConditions?.() || [];
    const page = await getFlowFileAdvancedPage({
      basePageParam: {
        pageNo: queryParams.pageNo,
        pageSize: queryParams.pageSize,
      },
      conditions: toQueryConditions(conditions),
    });
    total.value = page.total ?? 0;
    pageData.value = (page.list || []).map(toFlowFileItem);
  } catch (error: any) {
    if (isRequestAborted(error)) return;
    console.error("[日志管理] 流量文件列表查询失败", error);
    notifyRequestError(error, "流量文件查询失败");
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

const buildDetailMeta = (row: FlowFileRow): DrawerMetaItem[] => [
  { label: "流量文件名称", value: row.flowFileName },
  { label: "数据类型", value: getDataStateTypeLabel(row.dataType) },
  { label: "插入时间", value: row.insertTime },
];

const buildDetailSections = (row: FlowFileRow): DetailSection[] => [
  {
    title: "文件信息",
    items: [
      { label: "流量文件名称", value: row.flowFileName, span: 2 },
      { label: "数据类型", value: getDataStateTypeLabel(row.dataType) },
      { label: "上报日期", value: row.reportDate },
      { label: "文件存放路径", value: row.filePath, span: 2 },
    ],
  },
  {
    title: "归属信息",
    items: [
      { label: "上报省份", value: getProvinceName(row.provinceId) },
      { label: "机房编号", value: row.houseId },
      { label: "厂商编号", value: row.vendorId },
      { label: "设备类型", value: getDeviceModuleTypeLabel(row.deviceType) },
      { label: "设备编号", value: row.deviceId },
      { label: "指令编号", value: row.commandId },
    ],
  },
  {
    title: "入库信息",
    items: [{ label: "插入时间", value: row.insertTime }],
  },
];

/** 详情: 该台账没有详情接口, 直接用列表行渲染 */
function showDetail(row: FlowFileRow) {
  detailMeta.value = buildDetailMeta(row);
  detailSections.value = buildDetailSections(row);
  detailVisible.value = true;
}
//#endregion

//#region 下载流量文件
/** 正在下载的行主键, 只锁当前行, 不阻塞其它行 */
const downloadingKey = ref<string | null>(null);

const fileStore = useFileStore();
// 挂载全屏下载进度遮罩: 百分比由接口 onDownloadProgress 写入 store
useDownloadLoading();

/**
 * 下载流量文件
 *
 * 后端原样下发台账里的 zip(zip 内是含 16 位密钥加密的 PCAP), 前端不解密不解压、不改名。
 * 文件名优先用后端 Content-Disposition, 取不到时回退台账的 flowFileName。
 */
async function downloadFlowFile(row: FlowFileRow) {
  if (!row.filePath) {
    ElMessage.warning("该行没有文件存放路径, 无法下载");
    return;
  }
  if (downloadingKey.value) return;

  downloadingKey.value = row.rowKey;
  // 先亮遮罩, 避免服务端寻址/读盘期间没有反馈
  startDownloadProgress(fileStore);
  try {
    const { blob, fileName } = await getFlowFileBlob(row.filePath);
    downloadByHelfAndName(
      URL.createObjectURL(blob),
      fileName || row.flowFileName || "流量文件.zip"
    );
    ElMessage.success("下载成功");
  } catch (error: any) {
    if (isRequestAborted(error)) return;
    notifyRequestError(error, "流量文件下载失败");
  } finally {
    fileStore.setFileDownloadProgress("");
    downloadingKey.value = null;
  }
}
//#endregion

// hover 状态管理
const hoveredState = ref<{
  rowId: string | null;
  type: string | null;
}>({
  rowId: null,
  type: null,
});

const handleMouseEnter = (rowId: string, type: string) => {
  hoveredState.value = { rowId, type };
};

const handleMouseLeave = () => {
  hoveredState.value = { rowId: null, type: null };
};

const isHovered = (rowId: string, type: string): boolean => {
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

/* 操作列: 详情 / 下载 两个图标按钮等距排列 */
.op-btns {
  display: flex;
  gap: 6px;
  align-items: center;
  justify-content: center;

  :deep(.el-button + .el-button) {
    margin-left: 0;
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
