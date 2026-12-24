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
            <TableTitle text="基础信息指令" />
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
        id="CommandBasicInfoV2"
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
        <!-- baseinfo 列表响应不返回 operationType, 默认隐藏避免空列 -->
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
        <!-- baseinfo 列表响应不返回 source / operationType, 默认隐藏避免空列 -->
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
          field="idcId"
          title="IDC/ISP经营者ID"
          min-width="160"
          show-overflow
        />
        <vxe-column field="yysbs" title="运营商标识" min-width="110">
          <template #default="scope">
            <span>{{ formatYysbs(scope.row.yysbs) }}</span>
          </template>
        </vxe-column>
        <vxe-column
          field="houseSummary"
          title="机房ID信息"
          min-width="260"
          show-overflow
        >
          <template #default="scope">
            <el-tooltip
              v-if="scope.row.houses.length"
              effect="dark"
              placement="top"
              popper-class="house-tip-popper"
            >
              <template #content>
                <div class="house-tip">
                  <div
                    v-for="(house, houseIndex) in scope.row.houses"
                    :key="houseIndex"
                    class="house-tip__group"
                  >
                    <div class="house-tip__title">
                      机房 {{ houseIndex + 1 }} ·
                      {{ house.houseName || "未命名" }}
                      <span class="house-tip__id">
                        ID {{ house.houseId || "—" }}
                      </span>
                    </div>
                    <div
                      v-for="(seg, segIndex) in house.ipSegs"
                      :key="segIndex"
                      class="house-tip__seg"
                    >
                      <span class="house-tip__ip">
                        {{ seg.startIp || "—" }} ~ {{ seg.endIp || "—" }}
                      </span>
                      <span class="house-tip__type">
                        {{ getIpSegTypeLabel(seg.type) }}
                      </span>
                    </div>
                    <div
                      v-if="!house.ipSegs.length"
                      class="house-tip__seg house-tip__seg--empty"
                    >
                      无地址段
                    </div>
                  </div>
                </div>
              </template>
              <span class="house-summary">
                {{ scope.row.houseSummary || formatHouseSummary(scope.row) }}
              </span>
            </el-tooltip>
            <span v-else>
              {{ scope.row.houseSummary || "—" }}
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
          field="houseId"
          title="机房ID"
          :visible="false"
          min-width="120"
        />
        <vxe-column
          field="houseName"
          title="机房名称"
          :visible="false"
          min-width="160"
          show-overflow
        />
        <vxe-column field="houseJson" title="机房ID信息JSON" min-width="220">
          <template #default="{ row }">
            <CodeCell
              :value="row.houseJson"
              type="json"
              title="机房ID信息 · houseJson"
            />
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
      title="基础信息指令详情"
      :meta="detailMeta"
      :sections="detailSections"
      :spec="BASIC_INFO_COMMAND_SPEC"
      :raw-xml="detailRawXml"
      raw-field="houseJson"
      :rule-json="detailRuleJson"
    />

    <CommandFormDialog
      v-model="formVisible"
      :mode="formMode"
      :initial="formInitial"
      :loading="formSubmitting"
      @success="handleFormSuccess"
    />
    <CommandImportDialog
      v-model="importVisible"
      title="导入基础信息指令"
      template-type="baseInfo"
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
import type {
  DetailItem,
  DetailSection,
} from "@/components/DetailDrawer/index.vue";
import type { DrawerMetaItem } from "@/components/AppDrawer/index.vue";
import type { BasicInfoCommandDraft } from "./components/CommandFormDialog.vue";
import type { CommandImportPayload } from "@/views/command-management/components/CommandImportDialog.vue";
import { createFields } from "./fields";
import { CHINA_PROVINCE_MAP } from "@/constant/province";
import {
  COMMAND_SOURCE_MAP,
  DEFAULT_COMMAND_SOURCE,
  DEFAULT_COMMAND_VERSION,
  DEFAULT_OPERATION_TYPE,
  OPERATION_TYPE_MAP,
  getIpSegTypeLabel,
  getOperationTypeTag,
} from "@/constant/command";
import { BASIC_INFO_COMMAND_SPEC } from "@/constant/commandSpec";
import { notifyImportResult } from "@/utils/importResult";
import { ElMessage } from "element-plus";
import {
  createBasicInfoCommand,
  formatCmdStatusText,
  getCommandAdvancedPage,
  updateBasicInfoCommand,
} from "@/api/command-management/command";
import type {
  BasicInfoCommandDTO,
  CommandListRow,
} from "@/api/command-management/command";
import {
  nowText,
  toNumber,
  toQueryConditions,
  toText,
} from "@/views/command-management/shared/adapter";
import { useBatchNoFilter } from "../shared/useBatchNoFilter";

/** 高级检索字段(接口规范 9.4.1.18 基础信息下发指令) */
const fields = ref(createFields());

defineOptions({ name: "CommandBasicInfo" });

/** IP 地址段(表 9-4-22 ipSegInfo) */
interface IpSegItem {
  id: string;
  startIp: string;
  endIp: string;
  type: string;
}

/** 机房(表 9-4-22 houseIdInfo, 接口字段名 houses) */
interface HouseItem {
  houseId: string;
  houseName: string;
  ipSegs: IpSegItem[];
}

interface BasicInfoCommandItem {
  id: number;
  version: string;
  commandId: string;
  cmdStatus: string;
  provinceId: string;
  source: string;
  idcId: string;
  /** 运营商标识(接口字段 yysbs) */
  yysbs: string;
  /** 机房摘要(后端回传, 形如「2个机房/4段IP：…」) */
  houseSummary: string;
  /** 机房 JSON 原文(接口字段 houseJson) */
  houseJson: string;
  /** 解析后的机房结构, 用于列表悬浮与详情分组 */
  houses: HouseItem[];
  /** 单机房指令直接回传的机房ID */
  houseId: string;
  houseName: string;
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
const pageData = ref<BasicInfoCommandItem[]>([]);

const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
});

/** 运营商标识为空时展示占位符 */
const formatYysbs = (value: string) => value || "—";

/** 后端未回传机房摘要时, 按解析结果拼一句 */
const formatHouseSummary = (row: BasicInfoCommandItem) => {
  if (!row.houses.length) return "—";
  const segCount = row.houses.reduce(
    (sum, house) => sum + house.ipSegs.length,
    0
  );
  return `${row.houses.length} 个机房 / ${segCount} 个地址段`;
};

/** 解析 houseJson(接口字段): 优先 JSON 通道字段, 其次单机房回传字段 */
const parseHouses = (raw: CommandListRow): HouseItem[] => {
  const jsonText = toText(raw.houseJson);
  if (jsonText) {
    try {
      const parsed = JSON.parse(jsonText);
      const list = Array.isArray(parsed) ? parsed : [parsed];
      return list.map((item) => ({
        houseId: toText(item?.houseId),
        houseName: toText(item?.houseName),
        ipSegs: (Array.isArray(item?.ipSegs) ? item.ipSegs : []).map(
          (seg: Record<string, unknown>) => ({
            id: toText(seg?.id),
            startIp: toText(seg?.startIp),
            endIp: toText(seg?.endIp),
            type: toText(seg?.type) || "0",
          })
        ),
      }));
    } catch (error) {
      console.warn("[指令管理] 基础信息指令 houseJson 解析失败", error);
    }
  }
  const houseId = toText(raw.houseId);
  const houseName = toText(raw.houseName);
  if (houseId || houseName) {
    return [{ houseId, houseName, ipSegs: [] }];
  }
  return [];
};

/** 后端列表行 → 表格行 */
const toBasicInfoItem = (raw: CommandListRow): BasicInfoCommandItem => {
  const commandId = toText(raw.commandId);
  return {
    id: Number(commandId) || 0,
    version: toText(raw.version),
    commandId,
    cmdStatus: toText(raw.cmdStatus),
    provinceId: toText(raw.provinceId),
    source: toText(raw.source),
    idcId: toText(raw.idcId),
    yysbs: toText(raw.yysbs),
    houseSummary: toText(raw.houseSummary),
    houseJson: toText(raw.houseJson),
    houses: parseHouses(raw),
    houseId: toText(raw.houseId),
    houseName: toText(raw.houseName),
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

/** 表单草稿 → 基础信息指令请求体(接口字段 houses / ipSegs / yysbs) */
const toBasicInfoCommandDTO = (
  draft: BasicInfoCommandDraft
): BasicInfoCommandDTO => ({
  version: draft.version,
  provinceId: toNumber(draft.provinceId),
  source: toNumber(draft.source) ?? 200,
  operationType: toNumber(draft.operationType) ?? 0,
  idcId: draft.idcId,
  yysbs: draft.yysbs || undefined,
  houses: draft.houses.map((house) => ({
    houseId: toNumber(house.houseId),
    houseName: house.houseName,
    // id 为机房内地址段序号, 规范必填, 由表单录入
    ipSegs: house.ipSegs.map((seg) => ({
      id: toNumber(seg.id),
      startIp: seg.startIp,
      endIp: seg.endIp,
      type: toNumber(seg.type) ?? 0,
    })),
  })),
  timeStamp: nowText(),
});

/** 列表行 → 编辑态回填草稿 */
const toBasicInfoDraft = (
  row: BasicInfoCommandItem
): BasicInfoCommandDraft => ({
  // 基础信息指令列表不返回 版本号 / 指令来源 / 操作类型, 编辑时按规范默认值兜底
  version: row.version || DEFAULT_COMMAND_VERSION,
  provinceId: row.provinceId,
  source: row.source || DEFAULT_COMMAND_SOURCE,
  operationType: row.operationType || DEFAULT_OPERATION_TYPE,
  idcId: row.idcId,
  yysbs: row.yysbs,
  houses: row.houses.length
    ? row.houses.map((house) => ({
        houseId: house.houseId,
        houseName: house.houseName,
        ipSegs: house.ipSegs.map((seg) => ({
          id: seg.id,
          startIp: seg.startIp,
          endIp: seg.endIp,
          type: seg.type,
        })),
      }))
    : [
        {
          houseId: row.houseId,
          houseName: row.houseName,
          ipSegs: [],
        },
      ],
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
    const page = await getCommandAdvancedPage("baseinfo", {
      basePageParam: {
        pageNo: queryParams.pageNo,
        pageSize: queryParams.pageSize,
      },
      conditions: toQueryConditions(conditions),
    });
    total.value = page.total;
    pageData.value = (page.list || []).map(toBasicInfoItem);
  } catch (error) {
    if (isRequestAborted(error)) return;
    console.error("[指令管理] 基础信息指令列表接口调用失败", error);
    total.value = 0;
    pageData.value = [];
    notifyRequestError(error, "基础信息指令查询失败");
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

/** 机房分组: 每个机房一个 section, 地址段按行展开 */
const buildHouseSections = (row: BasicInfoCommandItem): DetailSection[] =>
  row.houses.map((house, index) => {
    const items: DetailItem[] = [
      { label: "机房ID", value: house.houseId || "—" },
      { label: "机房名称", value: house.houseName || "—" },
      { label: "地址段数量", value: String(house.ipSegs.length) },
    ];
    house.ipSegs.forEach((seg, segIndex) => {
      items.push({
        label: `地址段 ${seg.id || segIndex + 1}`,
        value: `${seg.startIp || "—"} ~ ${seg.endIp || "—"}（${getIpSegTypeLabel(
          seg.type
        )}）`,
        span: 2,
      });
    });
    return {
      title: `机房 ${index + 1}${house.houseName ? ` · ${house.houseName}` : ""}`,
      items,
    };
  });

function showDetail(row: BasicInfoCommandItem) {
  detailMeta.value = [
    { label: "指令编号", value: row.commandId },
    { label: "上报省份", value: row.provinceId },
    { label: "机房数", value: row.houses.length },
  ];
  detailSections.value = [
    {
      title: "指令标识",
      items: [
        { label: "指令编号", value: row.commandId },
        { label: "批次号", value: row.batchNo || "—" },
        { label: "指令状态", value: formatCmdStatusText(row.cmdStatus) },
        { label: "版本号", value: row.version || "—" },
        { label: "省ID", value: row.provinceId || "—" },
      ],
    },
    {
      title: "来源与经营者",
      items: [
        { label: "IDC/ISP经营者ID", value: row.idcId || "—" },
        { label: "运营商标识", value: row.yysbs || "—" },
      ],
    },
    ...buildHouseSections(row),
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
  // 9.4.1.18 后端不返回 rawXml, 报文原文以 houseJson 为准
  detailRawXml.value = row.houseJson;
  detailRuleJson.value = row.ruleJson;
  detailVisible.value = true;
}
//#endregion

//#region 新增 / 编辑 / 导入
const formVisible = ref(false);
const formMode = ref<"create" | "edit">("create");
const formSubmitting = ref(false);
const editingRow = ref<BasicInfoCommandItem | null>(null);
const importVisible = ref(false);

const formInitial = computed<BasicInfoCommandDraft | null>(() =>
  editingRow.value ? toBasicInfoDraft(editingRow.value) : null
);

function openCreate() {
  editingRow.value = null;
  formMode.value = "create";
  formVisible.value = true;
}

function openEdit(row: BasicInfoCommandItem) {
  editingRow.value = row;
  formMode.value = "edit";
  formVisible.value = true;
}

/** 新增 / 编辑弹框「下发 / 保存」 */
async function handleFormSuccess(draft: BasicInfoCommandDraft) {
  const isEdit = formMode.value === "edit" && editingRow.value;
  const dto = toBasicInfoCommandDTO(draft);
  formSubmitting.value = true;
  try {
    if (isEdit) {
      await updateBasicInfoCommand(editingRow.value!.commandId, dto);
      ElMessage.success("基础信息指令已更新");
    } else {
      await createBasicInfoCommand(dto);
      queryParams.pageNo = 1;
      ElMessage.success("基础信息指令已下发");
    }
    formVisible.value = false;
    editingRow.value = null;
    formMode.value = "create";
    await handleQuery();
  } catch (error: any) {
    if (isRequestAborted(error)) return;
    // 提交失败时保留抽屉内已填内容, 便于直接重试
    console.error("[指令管理] 基础信息指令提交失败", error);
    notifyRequestError(error, "基础信息指令提交失败");
  } finally {
    formSubmitting.value = false;
  }
}

/** 导入弹框回调 */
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

.op-btns {
  display: flex;
  gap: 6px;
  align-items: center;
  justify-content: center;
}

/* 机房摘要: 允许多行收敛, 悬浮出明细 */
.house-summary {
  display: inline-block;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: default;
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
/* tooltip 内容被 teleport 到 body, 不能用 scoped */
.house-tip-popper {
  max-width: 460px;

  .house-tip {
    max-height: 320px;
    overflow: auto;
    font-size: 12px;
    line-height: 1.7;
  }

  .house-tip__group + .house-tip__group {
    padding-top: 6px;
    margin-top: 6px;
    border-top: 1px dashed rgb(255 255 255 / 28%);
  }

  .house-tip__title {
    font-weight: 600;
  }

  .house-tip__id {
    margin-left: 8px;
    opacity: 0.72;
  }

  .house-tip__seg {
    display: flex;
    gap: 10px;
    justify-content: space-between;
    padding-left: 8px;
  }

  .house-tip__seg--empty {
    opacity: 0.72;
  }

  .house-tip__ip {
    font-family: var(--el-font-family-mono, monospace);
  }

  .house-tip__type {
    opacity: 0.82;
  }
}
</style>
