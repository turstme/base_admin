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
            <TableTitle text="批量导入任务列表" />
            <el-button
              class="btn-warning"
              icon="CircleClose"
              :loading="invalidating"
              @click="handleInvalidateBatch"
            >
              批次失效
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

      <vxe-table
        id="CommandImportTask"
        ref="tableRef"
        v-loading="loading"
        v-adaptive-height="{ bottomOffset: 140 }"
        align="center"
        :row-config="{ keyField: 'batchNo', height: 40 }"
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
        <vxe-column
          field="batchNo"
          title="批次号"
          min-width="200"
          show-overflow
        />
        <vxe-column field="cmdType" title="指令类型" min-width="180">
          <template #default="scope">
            <el-tag effect="plain" round>
              {{ getCommandTypeLabel(scope.row.cmdType) }}
            </el-tag>
          </template>
        </vxe-column>
        <vxe-column field="total" title="指令数量" min-width="120">
          <template #default="scope">
            <el-link
              v-if="scope.row.total"
              type="primary"
              underline="never"
              @click="handleJump(scope.row)"
            >
              {{ scope.row.total }}
            </el-link>
            <span v-else>-</span>
            <el-tooltip
              v-if="scope.row.failedCount"
              :content="`导入阶段失败 ${scope.row.failedCount} 条`"
              placement="top"
            >
              <el-tag type="danger" size="small" effect="plain" round>
                失败 {{ scope.row.failedCount }}
              </el-tag>
            </el-tooltip>
          </template>
        </vxe-column>
        <vxe-column field="cmdStatus" title="指令状态" min-width="200">
          <template #default="scope">
            <CmdStatusCell :value="scope.row.cmdStatus" />
          </template>
        </vxe-column>
        <vxe-column
          field="createTime"
          title="创建时间"
          min-width="170"
          show-overflow
          :cell-render="{ name: 'timeSplit' }"
        />
        <vxe-column field="op" title="操作" fixed="right" min-width="120">
          <template #default="scope">
            <div class="op-btns">
              <el-tooltip
                class="box-item"
                effect="dark"
                content="手动同步"
                placement="top-start"
              >
                <el-button
                  type="primary"
                  size="small"
                  link
                  @click="handleSync(scope.row)"
                >
                  <span
                    class="active-hover-wrapper"
                    @mouseenter="handleOpMouseEnter(scope.row.batchNo, 'sync')"
                    @mouseleave="handleOpMouseLeave"
                  >
                    <svg-icon
                      :size="
                        isOpHovered(scope.row.batchNo, 'sync') ? '18px' : '16px'
                      "
                      :color="
                        isOpHovered(scope.row.batchNo, 'sync')
                          ? 'var(--el-color-primary)'
                          : 'var(--menu-text)'
                      "
                      icon-class="refresh"
                    />
                  </span>
                </el-button>
              </el-tooltip>
              <el-tooltip
                class="box-item"
                effect="dark"
                content="手动失效"
                placement="top-start"
              >
                <el-button
                  type="danger"
                  size="small"
                  link
                  :disabled="invalidating"
                  @click="handleInvalidateRow(scope.row)"
                >
                  <span
                    class="active-hover-wrapper"
                    @mouseenter="
                      handleOpMouseEnter(scope.row.batchNo, 'invalidate')
                    "
                    @mouseleave="handleOpMouseLeave"
                  >
                    <svg-icon
                      :size="
                        isOpHovered(scope.row.batchNo, 'invalidate')
                          ? '18px'
                          : '16px'
                      "
                      :color="
                        isOpHovered(scope.row.batchNo, 'invalidate')
                          ? 'var(--el-color-danger)'
                          : 'var(--menu-text)'
                      "
                      icon-class="close"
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
  </div>
</template>

<script setup lang="ts">
import { isRequestAborted } from "@/utils/routeRequest";
import { notifyRequestError } from "@/utils/requestNotify";
import type { VxeTableInstance, VxeToolbarInstance } from "vxe-table";
import SearchPlus from "@/components/SearchPlus/index.vue";
import TableTitle from "@/components/TableTitle/Index.vue";
import { createFields } from "./fields";
import { toQueryConditions } from "../shared/adapter";
import {
  getImportTaskPage,
  syncImportTask,
} from "@/api/command-management/import-task";
import type { ImportTaskRow } from "@/api/command-management/import-task";
import CmdStatusCell from "@/views/command-management/components/CmdStatusCell.vue";
import { useBatchInvalidate } from "../shared/useBatchInvalidate";
import { COMMAND_TYPE_ROUTE, getCommandTypeLabel } from "@/constant/command";
import { ElMessage, ElMessageBox } from "element-plus";

const router = useRouter();

/** 高级检索字段 */
const fields = ref(createFields());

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
const pageData = ref<ImportTaskRow[]>([]);
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
});

async function handleQuery() {
  loading.value = true;
  const conditions = searchPlusRef.value?.getConditions?.() || [];
  try {
    const page = await getImportTaskPage({
      basePageParam: {
        pageNo: queryParams.pageNo,
        pageSize: queryParams.pageSize,
      },
      conditions: toQueryConditions(conditions),
    });
    total.value = page.total;
    pageData.value = page.list || [];
  } catch (error) {
    if (isRequestAborted(error)) return;
    console.error("[指令管理] 批量导入任务列表查询失败", error);
    total.value = 0;
    pageData.value = [];
    notifyRequestError(error, "批量导入任务列表查询失败");
  } finally {
    loading.value = false;
  }
}

function handleResetQuery() {
  queryParams.pageNo = 1;
  queryParams.pageSize = 10;
  handleQuery();
}

/** 指令数量下钻: 跳到对应指令页并按批次号过滤 */
function handleJump(row: ImportTaskRow) {
  const target = COMMAND_TYPE_ROUTE[row.cmdType || ""];
  if (!target) {
    ElMessage.warning("暂不支持跳转到该指令类型页面");
    return;
  }
  router.push({ path: target, query: { batchNo: row.batchNo || "" } });
}

/** 手动同步该批次指令 */
async function handleSync(row: ImportTaskRow) {
  if (!row.batchNo) {
    ElMessage.warning("批次号缺失, 无法同步");
    return;
  }
  try {
    await ElMessageBox.confirm(
      `确认手动同步批次「${row.batchNo}」的指令？`,
      "同步确认",
      {
        confirmButtonText: "确 定",
        cancelButtonText: "取 消",
        type: "info",
      }
    );
  } catch {
    return;
  }
  try {
    const result = await syncImportTask(row.batchNo);
    const parts = [
      `设备 ${result?.deviceCount ?? 0} 台`,
      `状态更新 ${result?.updatedCommands ?? 0} 条`,
      `已终态 ${result?.finishedCommands ?? 0} 条`,
    ];
    ElMessage.success(`同步完成：${parts.join("，")}`);
  } catch (error) {
    console.error("[指令管理] 批次手动同步失败", error);
    return;
  }
  handleQuery();
}

/** 批次失效: 表头按钮手动输入批次号, 行内按钮直接用行上的批次号 */
const { invalidating, invalidateByBatchNo, handleInvalidateBatch } =
  useBatchInvalidate({ refresh: () => handleQuery() });

/** 行内批次失效 */
function handleInvalidateRow(row: ImportTaskRow) {
  invalidateByBatchNo(row.batchNo);
}

/** 操作列图标悬停态: 只放大/变色当前行的当前图标 */
const opHoveredState = ref<{ rowId: string | null; type: string | null }>({
  rowId: null,
  type: null,
});

function handleOpMouseEnter(rowId: string | null, type: string) {
  opHoveredState.value = { rowId, type };
}

function handleOpMouseLeave() {
  opHoveredState.value = { rowId: null, type: null };
}

function isOpHovered(rowId: string | null, type: string) {
  return (
    opHoveredState.value.rowId === rowId && opHoveredState.value.type === type
  );
}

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

/* 操作列: 手动同步 / 批次失效 两个图标按钮等距排列 */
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
