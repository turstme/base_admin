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
            <TableTitle text="活跃资源上报周期指令" />
            <el-button class="btn-primary" icon="Plus" @click="openCreate">
              新 增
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
        id="CommandActiveResourceCycleV2"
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
      >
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
        <!-- domaincycle 列表响应不返回 operationType, 默认隐藏避免空列 -->
        <vxe-column
          field="operationType"
          title="操作类型"
          :visible="false"
          min-width="110"
        >
          <template #default="scope">
            <EnumTag
              :code="scope.row.operationType"
              :map="OPERATION_TYPE_MAP"
              :type-of="getOperationTypeTag"
            />
          </template>
        </vxe-column>
        <vxe-column field="provinceId" title="上报省份" min-width="100">
          <template #default="scope">
            <EnumTag :code="scope.row.provinceId" :map="CHINA_PROVINCE_MAP" />
          </template>
        </vxe-column>
        <!-- domaincycle 列表响应不返回 source / operationType, 默认隐藏避免空列 -->
        <vxe-column
          field="source"
          title="指令来源"
          :visible="false"
          min-width="130"
        >
          <template #default="scope">
            <EnumTag :code="scope.row.source" :map="COMMAND_SOURCE_MAP" />
          </template>
        </vxe-column>
        <vxe-column
          field="houseId"
          title="机房ID"
          min-width="120"
          show-overflow
        >
          <template #default="scope">
            <span>{{ scope.row.houseId || "全部机房" }}</span>
          </template>
        </vxe-column>
        <vxe-column field="reportTime" title="上报周期" min-width="140">
          <template #default="scope">
            <span class="report-time">
              {{ formatReportTime(scope.row.reportTime) }}
            </span>
          </template>
        </vxe-column>
        <vxe-column
          field="timeStamp"
          title="生成时间"
          min-width="170"
          show-overflow
          :cell-render="{ name: 'timeSplit' }"
        />

        <!-- 接口响应字段: 全部默认展示 -->
        <vxe-column
          field="version"
          title="接口版本"
          :visible="false"
          min-width="90"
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
        <vxe-column
          field="ruleJson"
          title="规则JSON"
          :visible="false"
          min-width="110"
        >
          <template #default="{ row }">
            <CodeCell
              :value="row.ruleJson"
              type="json"
              title="规则JSON · ruleJson"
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
      title="活跃资源上报周期指令详情"
      :meta="detailMeta"
      :sections="detailSections"
      :spec="ACTIVE_RESOURCE_CYCLE_COMMAND_SPEC"
      :raw-xml="detailRawXml"
      :rule-json="detailRuleJson"
    />

    <CommandFormDialog
      v-model="formVisible"
      :mode="formMode"
      :initial="formInitial"
      :loading="formSubmitting"
      @success="handleFormSuccess"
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
import CmdStatusCell from "@/views/command-management/components/CmdStatusCell.vue";
import CodeCell from "@/views/command-management/components/CodeCell.vue";
import type {
  DetailItem,
  DetailSection,
} from "@/components/DetailDrawer/index.vue";
import type { DrawerMetaItem } from "@/components/AppDrawer/index.vue";
import type { ActiveResourceCycleCommandDraft } from "./components/CommandFormDialog.vue";
import { createFields } from "./fields";
import { CHINA_PROVINCE_MAP } from "@/constant/province";
import {
  COMMAND_SOURCE_MAP,
  DEFAULT_COMMAND_SOURCE,
  DEFAULT_COMMAND_VERSION,
  DEFAULT_OPERATION_TYPE,
  OPERATION_TYPE_MAP,
  REPORT_TIME_UNIT,
  formatReportTime,
  getOperationTypeTag,
} from "@/constant/command";
import { ACTIVE_RESOURCE_CYCLE_COMMAND_SPEC } from "@/constant/commandSpec";
import { ElMessage } from "element-plus";
import {
  createActiveResourceCycleCommand,
  formatCmdStatusText,
  getCommandAdvancedPage,
  getCommandXml,
  updateActiveResourceCycleCommand,
} from "@/api/command-management/command";
import type {
  ActiveResourceCycleCommandDTO,
  CommandListRow,
} from "@/api/command-management/command";
import {
  nowText,
  toNumber,
  toQueryConditions,
  toText,
} from "@/views/command-management/shared/adapter";
import { useBatchNoFilter } from "../shared/useBatchNoFilter";

/** 高级检索字段(接口规范 9.4.1.8 活跃资源上报周期指令) */
const fields = ref(createFields());

defineOptions({ name: "CommandActiveResourceCycle" });

interface ActiveResourceCycleItem {
  id: number;
  version: string;
  commandId: string;
  cmdStatus: string;
  provinceId: string;
  source: string;
  /** 机房ID, 空表示该省份全部机房 */
  houseId: string;
  /** 上报周期(分钟) */
  reportTime: string;
  operationType: string;
  timeStamp: string;
  batchNo: string;
  createTime: string;
  /** 下发时间 */
  dispatchTime: string;
  updateTime: string;
  rawXml: string;
  ruleJson: string;
}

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
const pageData = ref<ActiveResourceCycleItem[]>([]);

const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
});

/** 后端列表行 → 表格行 */
const toActiveResourceCycleItem = (
  raw: CommandListRow
): ActiveResourceCycleItem => {
  const commandId = toText(raw.commandId);
  return {
    id: Number(commandId) || 0,
    version: toText(raw.version),
    commandId,
    cmdStatus: toText(raw.cmdStatus),
    provinceId: toText(raw.provinceId),
    source: toText(raw.source),
    houseId: toText(raw.houseId),
    reportTime: toText(raw.reportTime),
    operationType: toText(raw.operationType),
    timeStamp:
      toText(raw.timeStamp) || toText(raw.timestamp) || toText(raw.createTime),
    batchNo: toText(raw.batchNo),
    createTime: toText(raw.createTime),
    dispatchTime: toText(raw.dispatchTime),
    updateTime: toText(raw.updateTime),
    rawXml: toText(raw.rawXml),
    ruleJson: toText(raw.ruleJson),
  };
};

/** 表单草稿 → 活跃资源上报周期指令请求体 */
const toActiveResourceCycleCommandDTO = (
  draft: ActiveResourceCycleCommandDraft
): ActiveResourceCycleCommandDTO => ({
  version: draft.version,
  provinceId: toNumber(draft.provinceId),
  source: toNumber(draft.source) ?? 200,
  operationType: toNumber(draft.operationType) ?? 0,
  houseId: toNumber(draft.houseId),
  reportTime: toNumber(draft.reportTime) ?? 0,
  timeStamp: nowText(),
});

/** 列表行 → 编辑态回填草稿 */
const toActiveResourceCycleDraft = (
  row: ActiveResourceCycleItem
): ActiveResourceCycleCommandDraft => ({
  // 上报周期指令列表不返回 版本号 / 指令来源 / 操作类型, 编辑时按规范默认值兜底
  version: row.version || DEFAULT_COMMAND_VERSION,
  provinceId: row.provinceId,
  source: row.source || DEFAULT_COMMAND_SOURCE,
  operationType: row.operationType || DEFAULT_OPERATION_TYPE,
  houseId: row.houseId,
  reportTime: row.reportTime,
});

/** 从「批量导入任务管理」下钻时按批次号过滤 */
const { presetConditions } = useBatchNoFilter(() => {
  queryParams.pageNo = 1;
  handleQuery();
});

/** 指令列表查询: 走后端高级检索接口, 失败时清空列表并提示 */
async function handleQuery() {
  loading.value = true;
  try {
    const conditions = searchPlusRef.value?.getConditions?.() || [];
    const page = await getCommandAdvancedPage("domaincycle", {
      basePageParam: {
        pageNo: queryParams.pageNo,
        pageSize: queryParams.pageSize,
      },
      conditions: toQueryConditions(conditions),
    });
    total.value = page.total;
    pageData.value = (page.list || []).map(toActiveResourceCycleItem);
  } catch (error) {
    if (isRequestAborted(error)) return;
    console.error("[指令管理] 活跃资源上报周期指令列表接口调用失败", error);
    total.value = 0;
    pageData.value = [];
    notifyRequestError(error, "活跃资源上报周期指令查询失败");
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

function showDetail(row: ActiveResourceCycleItem) {
  detailMeta.value = [
    { label: "指令编号", value: row.commandId },
    { label: "上报省份", value: row.provinceId },
    { label: "上报周期", value: formatReportTime(row.reportTime) },
  ];
  const reportItems: DetailItem[] = [
    {
      label: "上报周期",
      value: formatReportTime(row.reportTime),
    },
    {
      label: "周期口径",
      value: `从 00:00 起算，5 分钟的整数倍，单位 ${REPORT_TIME_UNIT}`,
      span: 2,
    },
  ];
  detailSections.value = [
    {
      title: "指令标识",
      items: [
        { label: "指令编号", value: row.commandId },
        { label: "批次号", value: row.batchNo || "—" },
        { label: "指令状态", value: formatCmdStatusText(row.cmdStatus) },
        { label: "省ID", value: row.provinceId || "—" },
      ],
    },
    {
      title: "上报内容（findDomainCycle）",
      items: [
        { label: "机房ID", value: row.houseId || "全部机房" },
        ...reportItems,
      ],
    },
    {
      title: "生成时间",
      items: [
        { label: "生成时间", value: row.timeStamp },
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
    const xml = await getCommandXml("domaincycle", commandId);
    if (token === rawXmlToken && xml) detailRawXml.value = xml;
  } catch {
    /* 后端未提供报文时保留行内字段 */
  }
}
//#endregion

//#region 新增 / 编辑
const formVisible = ref(false);
const formMode = ref<"create" | "edit">("create");
const formSubmitting = ref(false);
const editingRow = ref<ActiveResourceCycleItem | null>(null);

const formInitial = computed<ActiveResourceCycleCommandDraft | null>(() =>
  editingRow.value ? toActiveResourceCycleDraft(editingRow.value) : null
);

function openCreate() {
  editingRow.value = null;
  formMode.value = "create";
  formVisible.value = true;
}

function openEdit(row: ActiveResourceCycleItem) {
  editingRow.value = row;
  formMode.value = "edit";
  formVisible.value = true;
}

/** 新增 / 编辑弹框「下发 / 保存」 */
async function handleFormSuccess(draft: ActiveResourceCycleCommandDraft) {
  const isEdit = formMode.value === "edit" && editingRow.value;
  const dto = toActiveResourceCycleCommandDTO(draft);
  formSubmitting.value = true;
  try {
    if (isEdit) {
      await updateActiveResourceCycleCommand(editingRow.value!.commandId, dto);
      ElMessage.success("活跃资源上报周期指令已更新");
    } else {
      await createActiveResourceCycleCommand(dto);
      queryParams.pageNo = 1;
      ElMessage.success("活跃资源上报周期指令已下发");
    }
    formVisible.value = false;
    editingRow.value = null;
    formMode.value = "create";
    await handleQuery();
  } catch (error: any) {
    if (isRequestAborted(error)) return;
    // 提交失败时保留抽屉内已填内容, 便于直接重试
    console.error("[指令管理] 活跃资源上报周期指令提交失败", error);
    notifyRequestError(error, "活跃资源上报周期指令提交失败");
  } finally {
    formSubmitting.value = false;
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
}

.report-time {
  font-family: var(--el-font-family-mono, monospace);
  font-size: 12.5px;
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
