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
            <TableTitle text="免过滤网站列表指令" />
            <el-button class="btn-primary" icon="Plus" @click="openCreate">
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
        id="CommandNoFilterWebsiteV2"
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
              :type-of="getOperationTypeTag"
            />
          </template>
        </vxe-column>
        <vxe-column field="provinceId" title="上报省份" min-width="100">
          <template #default="scope">
            <EnumTag :code="scope.row.provinceId" :map="CHINA_PROVINCE_MAP" />
          </template>
        </vxe-column>
        <vxe-column field="source" title="指令来源" min-width="130">
          <template #default="scope">
            <EnumTag :code="scope.row.source" :map="COMMAND_SOURCE_MAP" />
          </template>
        </vxe-column>
        <vxe-column
          field="idcId"
          title="IDC/ISP经营者ID"
          min-width="160"
          show-overflow
        />
        <vxe-column field="type" title="类型" min-width="90">
          <template #default="scope">
            <EnumTag
              :code="scope.row.type"
              :map="SITE_LIST_TYPE_MAP"
              :type-of="getSiteListTypeTag"
            />
          </template>
        </vxe-column>
        <vxe-column
          field="contents"
          title="列表内容"
          min-width="220"
          show-overflow
        />
        <vxe-column field="level" title="指令优先级" min-width="220">
          <template #default="scope">
            <span>{{ formatLevel(scope.row.level) }}</span>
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
        <vxe-column field="version" title="接口版本" min-width="90" />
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
      title="免过滤网站列表指令详情"
      :meta="detailMeta"
      :sections="detailSections"
      :spec="NO_FILTER_COMMAND_SPEC"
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
      title="导入免过滤网站列表指令"
      template-type="noFilter"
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
import type { DetailSection } from "@/components/DetailDrawer/index.vue";
import type { DrawerMetaItem } from "@/components/AppDrawer/index.vue";
import type { NoFilterCommandDraft } from "./components/CommandFormDialog.vue";
import type { CommandImportPayload } from "@/views/command-management/components/CommandImportDialog.vue";
import { createFields } from "./fields";
import { useCommandDelete } from "../shared/useCommandDelete";
import { useBatchNoFilter } from "../shared/useBatchNoFilter";
import { CHINA_PROVINCE_MAP } from "@/constant/province";
import {
  COMMAND_SOURCE_MAP,
  OPERATION_TYPE_MAP,
  SITE_LIST_TYPE_MAP,
  getCommandLevelText,
  getCommandSourceLabel,
  getOperationTypeLabel,
  getOperationTypeTag,
  getSiteListTypeLabel,
  getSiteListTypeTag,
} from "@/constant/command";
import { NO_FILTER_COMMAND_SPEC } from "@/constant/commandSpec";
import { notifyImportResult } from "@/utils/importResult";
import { ElMessage } from "element-plus";
import {
  getCommandAdvancedPage,
  getCommandXml,
  createNoFilterCommand,
  formatCmdStatusText,
  updateNoFilterCommand,
} from "@/api/command-management/command";
import type {
  CommandListRow,
  NoFilterCommandDTO,
} from "@/api/command-management/command";
import {
  nowText,
  toNumber,
  toQueryConditions,
  toText,
} from "@/views/command-management/shared/adapter";

/** 高级检索字段(接口规范 9.4.1.15 免过滤网站列表指令) */
const fields = ref(createFields());

defineOptions({ name: "CommandNoFilterWebsite" });

interface NoFilterCommandItem {
  id: number;
  /** 接口版本 */
  version: string;
  /** 上报省份(6 位省码) */
  provinceId: string;
  /** 指令编号 */
  commandId: string;
  /** 指令状态: 纯状态码, 或按设备回传 "设备IP=状态码"(多台设备逗号分隔) */
  cmdStatus: string;
  /** 指令来源(8.25) */
  source: string;
  /** IDC/ISP 经营者ID */
  idcId: string;
  /** 操作类型: 0-新增 1-删除 */
  operationType: string;
  /** 类型: 1-域名 2-IP */
  type: string;
  /** 列表内容: 域名或 IP */
  contents: string;
  /** 指令优先级(8.10) */
  level: string;
  /** 生成时间 */
  timeStamp: string;
  /** 批次号 */
  batchNo: string;
  /** 创建时间 */
  createTime: string;
  /** 下发时间 */
  dispatchTime: string;
  /** 更新时间 */
  updateTime: string;
  /** 后端返回的原始 XML 报文 */
  rawXml: string;
  /** 后端返回的规则 JSON 原文 */
  ruleJson: string;
}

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
  type: "nofilter",
  tableRef,
  label: "免过滤网站列表指令",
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

/** 指令优先级: 码值 + 中文含义 */
const formatLevel = (level: string) => getCommandLevelText(level);

const loading = ref(false);
const total = ref(0);
const pageData = ref<NoFilterCommandItem[]>([]);

const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
});

/** 后端列表行 → 表格行 */
const toNoFilterItem = (raw: CommandListRow): NoFilterCommandItem => {
  const commandId = toText(raw.commandId);
  return {
    id: Number(commandId) || 0,
    version: toText(raw.version),
    provinceId: toText(raw.provinceId),
    commandId,
    cmdStatus: toText(raw.cmdStatus),
    source: toText(raw.source),
    idcId: toText(raw.idcId),
    operationType: toText(raw.operationType),
    type: toText(raw.type),
    contents: toText(raw.contents),
    level: toText(raw.level),
    // 报文里的生成时间字段是 timeStamp, 后端实体落库为 timestamp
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

/** 表单草稿 → 新增免过滤网站列表指令请求体 */
const toNoFilterCommandDTO = (
  draft: NoFilterCommandDraft
): NoFilterCommandDTO => ({
  version: draft.version,
  provinceId: toNumber(draft.provinceId),
  source: toNumber(draft.source) ?? 200,
  idcId: draft.idcId,
  operationType: toNumber(draft.operationType) ?? 0,
  type: toNumber(draft.type) ?? 1,
  contents: draft.contents,
  level: draft.level,
  // 报文字段名是 timeStamp(大写 S), 后端 DTO 一致
  timeStamp: nowText(),
});

/** 指令列表查询: 走后端高级检索接口, 失败时清空列表并提示 */
async function handleQuery() {
  loading.value = true;
  try {
    const conditions = searchPlusRef.value?.getConditions?.() || [];
    const page = await getCommandAdvancedPage("nofilter", {
      basePageParam: {
        pageNo: queryParams.pageNo,
        pageSize: queryParams.pageSize,
      },
      conditions: toQueryConditions(conditions),
    });
    total.value = page.total;
    pageData.value = (page.list || []).map(toNoFilterItem);
  } catch (error) {
    if (isRequestAborted(error)) return;
    console.error("[指令管理] 免过滤网站列表指令列表接口调用失败", error);
    total.value = 0;
    pageData.value = [];
    notifyRequestError(error, "免过滤网站列表指令查询失败");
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

function showDetail(row: NoFilterCommandItem) {
  detailMeta.value = [
    { label: "指令编号", value: row.commandId },
    { label: "上报省份", value: row.provinceId },
  ];
  detailSections.value = [
    {
      title: "指令标识",
      items: [
        { label: "指令编号", value: row.commandId },
        { label: "批次号", value: row.batchNo || "—" },
        { label: "指令状态", value: formatCmdStatusText(row.cmdStatus) },
        { label: "版本号", value: row.version },
        { label: "省ID", value: row.provinceId || "—" },
      ],
    },
    {
      title: "来源与经营者",
      items: [
        { label: "指令来源", value: getCommandSourceLabel(row.source) },
        { label: "操作类型", value: getOperationTypeLabel(row.operationType) },
        { label: "IDC/ISP经营者ID", value: row.idcId, span: 2 },
      ],
    },
    {
      title: "列表信息",
      items: [
        { label: "类型", value: getSiteListTypeLabel(row.type) },
        { label: "指令优先级", value: formatLevel(row.level) },
        { label: "列表内容", value: row.contents, span: 2 },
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
    const xml = await getCommandXml("nofilter", commandId);
    if (token === rawXmlToken && xml) detailRawXml.value = xml;
  } catch {
    /* 后端未提供报文时保留行内字段 */
  }
}
//#endregion

//#region 新增 / 编辑 / 导入
const createVisible = ref(false);
const importVisible = ref(false);
const formMode = ref<"create" | "edit">("create");
const editingRow = ref<NoFilterCommandItem | null>(null);

const formInitial = computed<NoFilterCommandDraft | null>(() =>
  editingRow.value
    ? {
        version: editingRow.value.version,
        provinceId: editingRow.value.provinceId,
        source: editingRow.value.source,
        idcId: editingRow.value.idcId,
        operationType: editingRow.value.operationType,
        type: editingRow.value.type,
        contents: editingRow.value.contents,
        level: editingRow.value.level,
      }
    : null
);

function openCreate() {
  editingRow.value = null;
  formMode.value = "create";
  createVisible.value = true;
}

function openEdit(row: NoFilterCommandItem) {
  editingRow.value = row;
  formMode.value = "edit";
  createVisible.value = true;
}

/** 新增 / 编辑弹框「下发 / 保存」 */
async function handleFormSuccess(draft: NoFilterCommandDraft) {
  const target = formMode.value === "edit" ? editingRow.value : null;
  try {
    if (target) {
      await updateNoFilterCommand(
        target.commandId,
        toNoFilterCommandDTO(draft)
      );
      ElMessage.success("免过滤网站列表指令已更新");
    } else {
      await createNoFilterCommand(toNoFilterCommandDTO(draft));
      queryParams.pageNo = 1;
      ElMessage.success("免过滤网站列表指令已下发");
    }
    createVisible.value = false;
    editingRow.value = null;
    formMode.value = "create";
    await handleQuery();
  } catch (error: any) {
    if (isRequestAborted(error)) return;
    console.error("[指令管理] 免过滤网站列表指令提交失败", error);
    notifyRequestError(error, "免过滤网站列表指令提交失败");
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
