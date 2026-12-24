<template>
  <div class="app-container active-stat">
    <div class="stat-views">
      <button
        v-for="view in STAT_VIEWS"
        :key="view.key"
        type="button"
        class="stat-views__tab"
        :class="{ 'is-on': activeView === view.key }"
        @click="switchView(view.key)"
      >
        {{ view.label }}
        <span v-if="viewTotals[view.key] !== null" class="stat-views__count">
          {{ viewTotals[view.key] }}
        </span>
      </button>
    </div>

    <div class="stat-filter">
      <el-form :inline="true" :model="searchForm" @submit.prevent>
        <el-form-item
          v-for="item in filterItems"
          :key="item.prop"
          :label="item.label"
        >
          <el-date-picker
            v-if="item.type === 'datetime-range'"
            v-model="searchForm.timeRange"
            type="datetimerange"
            value-format="YYYY-MM-DD HH:mm:ss"
            :default-time="RANGE_DEFAULT_TIME"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            unlink-panels
            :style="{ width: `${item.width}px` }"
          />
          <el-select
            v-else-if="item.type === 'select'"
            v-model="searchForm[item.prop]"
            clearable
            :placeholder="item.placeholder"
            :style="{ width: `${item.width}px` }"
          >
            <el-option
              v-for="option in item.options"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
          <el-input
            v-else
            v-model="searchForm[item.prop]"
            clearable
            :placeholder="item.placeholder"
            :style="{ width: `${item.width}px` }"
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item>
          <el-button class="btn-search" size="default" @click="handleSearch">
            <span>查 询</span>
          </el-button>
          <el-button class="btn-reset" size="default" @click="handleResetQuery">
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </div>

    <el-card shadow="never">
      <template #header>
        <div class="btns">
          <div class="preffixBtns">
            <TableTitle :text="`${viewLabel}访问量统计`" />
          </div>
          <div class="suffixBtns">
            <vxe-toolbar ref="toolbarRef" custom>
              <template #tools>
                <vxe-button class="toolbar-refresh" @click="refresh">
                  <el-icon class="toolbar-refresh__icon"><Refresh /></el-icon>
                  刷 新
                </vxe-button>
              </template>
            </vxe-toolbar>
          </div>
        </div>
      </template>

      <vxe-table
        :id="`ActiveResourceStat-${activeView}`"
        :key="`ActiveResourceStat-${activeView}`"
        ref="tableRef"
        v-loading="loading"
        v-adaptive-height="{ bottomOffset: 140 }"
        align="center"
        :row-config="{ height: 42 }"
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
          v-for="column in columns"
          :key="column.field"
          :field="column.field"
          :title="column.title"
          :min-width="column.width"
          :show-overflow="
            column.render !== 'time' && column.render !== 'visits'
          "
        >
          <template #default="scope">
            <code v-if="column.render === 'code'" class="stat-code">
              {{ scope.row[column.field] }}
            </code>
            <EnumTag
              v-else-if="column.render === 'tag'"
              :code="scope.row[column.field]"
              :map="TRAFFIC_TYPE_MAP"
            />
            <span v-else-if="column.render === 'time'" class="time-split-cell">
              <div>{{ timeDate(scope.row[column.field]) }}</div>
              <div>{{ timeClock(scope.row[column.field]) }}</div>
            </span>
            <span v-else-if="column.render === 'visits'" class="visit">
              <span class="visit__num">
                {{ Number(scope.row.visitsCount || 0).toLocaleString() }}
              </span>
              <span class="visit__bar">
                <i :style="{ width: visitWidth(scope.row.visitsCount) }" />
              </span>
            </span>
            <span v-else>{{ scope.row[column.field] }}</span>
          </template>
        </vxe-column>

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
      :title="`${viewLabel}访问量统计详情`"
      :meta="detailMeta"
      tip="域名 / IP / URL 聚合结果，空值字段不展示"
      :sections="detailSections"
    />
  </div>
</template>

<script setup lang="ts">
import type { VxeTableInstance, VxeToolbarInstance } from "vxe-table";
import TableTitle from "@/components/TableTitle/Index.vue";
import DetailDrawer from "@/components/DetailDrawer/index.vue";
import type { DetailSection } from "@/components/DetailDrawer/index.vue";
import type { DrawerMetaItem } from "@/components/AppDrawer/index.vue";
import EnumTag from "@/components/EnumTag/index.vue";
import { TRAFFIC_TYPE_MAP, getTrafficTypeLabel } from "@/constant/command";
import { getActiveResourcePage } from "@/api/log-management/active-resource";
import type {
  ActiveResourceQueryRequest,
  ActiveResourceStatRow,
  ActiveStatView,
} from "@/api/log-management/active-resource";
import { isRequestAborted } from "@/utils/routeRequest";
import { notifyRequestError } from "@/utils/requestNotify";
import { toDateTime } from "../shared/adapter";
import { getFilterItems } from "./filters";
import type { StatFilterItem } from "./filters";

defineOptions({ name: "LogActiveResourceStat" });

const STAT_VIEWS: Array<{
  key: ActiveStatView;
  label: string;
  /** 主体字段在详情里的中文名, 三个视图的取值都落在 domain 上 */
  identityLabel: string;
}> = [
  {
    key: "domain",
    label: "域名活跃资源",
    identityLabel: "活跃域名",
  },
  {
    key: "ip",
    label: "IP 活跃资源",
    identityLabel: "活跃 IP",
  },
  {
    key: "url",
    label: "URL 活跃资源",
    identityLabel: "活跃 URL",
  },
];

/**
 * 列定义: render 决定单元格渲染方式
 *
 * 三个视图的主体值后端都放在 domain 字段, 对应 IP 统一是 ip;
 * 只有 IP 视图会返回 port。
 */
interface StatColumn {
  field: string;
  title: string;
  width: number;
  render?: "code" | "tag" | "time" | "visits";
}

const COLUMN_SETS: Record<ActiveStatView, StatColumn[]> = {
  domain: [
    { field: "domain", title: "活跃域名", width: 210, render: "code" },
    { field: "topDomain", title: "顶级域名", width: 110 },
    { field: "ip", title: "活跃域名对应 IP", width: 160 },
    { field: "title", title: "标题", width: 180 },
    { field: "trafficType", title: "流量类型", width: 110, render: "tag" },
    { field: "houseId", title: "机房 ID", width: 120 },
    { field: "firstTime", title: "首次发现时间", width: 170, render: "time" },
    { field: "lastTime", title: "最后发现时间", width: 170, render: "time" },
    { field: "visitsCount", title: "访问量", width: 150, render: "visits" },
  ],
  ip: [
    { field: "domain", title: "活跃 IP", width: 170, render: "code" },
    { field: "ip", title: "对应 IP", width: 160 },
    { field: "port", title: "应用端口", width: 110 },
    { field: "trafficType", title: "流量类型", width: 110, render: "tag" },
    { field: "houseId", title: "机房 ID", width: 120 },
    { field: "firstTime", title: "首次发现时间", width: 170, render: "time" },
    { field: "lastTime", title: "最后发现时间", width: 170, render: "time" },
    { field: "visitsCount", title: "访问量", width: 150, render: "visits" },
  ],
  url: [
    { field: "domain", title: "活跃 URL", width: 320, render: "code" },
    { field: "ip", title: "对应 IP", width: 160 },
    { field: "trafficType", title: "流量类型", width: 110, render: "tag" },
    { field: "houseId", title: "机房 ID", width: 120 },
    { field: "firstTime", title: "首次发现时间", width: 170, render: "time" },
    { field: "lastTime", title: "最后发现时间", width: 170, render: "time" },
    { field: "visitsCount", title: "访问量", width: 150, render: "visits" },
  ],
};

const activeView = ref<ActiveStatView>("domain");
const viewMeta = computed(
  () => STAT_VIEWS.find((item) => item.key === activeView.value)!
);
const viewLabel = computed(() => viewMeta.value.label);
const filterItems = computed<StatFilterItem[]>(() =>
  getFilterItems(activeView.value as ActiveStatView)
);
const columns = computed<StatColumn[]>(
  () => COLUMN_SETS[activeView.value as ActiveStatView]
);

const toolbarRef = ref<VxeToolbarInstance>();
const tableRef = ref<VxeTableInstance>();
const loading = ref(false);
const total = ref(0);
const pageData = ref<ActiveResourceStatRow[]>([]);

const queryParams = reactive({ pageNo: 1, pageSize: 10 });

/** 各视图最近一次查询的总数; 没查过的视图不显示角标 */
const viewTotals = reactive<Record<ActiveStatView, number | null>>({
  domain: null,
  ip: null,
  url: null,
});

/**
 * 日期范围默认时刻: 起始 00:00:00, 结束 23:59:59。
 * 否则选完日期会带上当前时分秒, 当天的数据会被截断。
 */
const RANGE_DEFAULT_TIME = [
  new Date(2000, 0, 1, 0, 0, 0),
  new Date(2000, 0, 1, 23, 59, 59),
];

/** 检索表单: 三个视图共用一份对象, 切视图时统一重置 */
const searchForm = reactive<Record<string, any>>({
  timeRange: [] as string[],
  keyword: "",
  topDomain: "",
  houseId: "",
  port: "",
  trafficType: "",
});

/** 数值型检索项: 后端要求 integer, 空串需转成 undefined 不下发 */
const NUMBER_PROPS = ["houseId", "port", "trafficType"];

/** 组装请求体: 空值不下发, 时间范围拆成起止 */
function buildRequest(): ActiveResourceQueryRequest {
  const [startTime, endTime] = (searchForm.timeRange || []) as string[];
  const params: Record<string, any> = {
    basePageParam: {
      pageNo: queryParams.pageNo,
      pageSize: queryParams.pageSize,
    },
  };

  if (startTime) params.startTime = startTime;
  if (endTime) params.endTime = endTime;

  filterItems.value.forEach((item: StatFilterItem) => {
    if (item.type === "datetime-range") return;
    const value = searchForm[item.prop];
    if (value === "" || value === null || value === undefined) return;

    if (NUMBER_PROPS.includes(item.prop)) {
      const num = Number(value);
      if (Number.isFinite(num)) params[item.prop] = num;
      return;
    }
    params[item.prop] = String(value).trim();
  });

  return params as ActiveResourceQueryRequest;
}

const DEFAULT_PAGE_SIZE = 10;

/** 当前是否为默认检索条件(不填筛选 + 第一页), 只有默认条件的结果才能当作切换视图的预取数据 */
function isDefaultQuery() {
  if (queryParams.pageNo !== 1) return false;
  return Object.keys(searchForm).every((key) => {
    const value = searchForm[key];
    return Array.isArray(value) ? !value.length : !value;
  });
}

/** 默认条件下的首屏数据缓存: 切换视图时先渲染它, 首屏不再空等接口 */
const prefetched = new Map<
  ActiveStatView,
  { total: number; list: ActiveResourceStatRow[] }
>();

/**
 * 查询序号: 快速切换视图 / 连续点击查询时, 多个请求可能同时在飞,
 * 先发的慢响应会晚于后发的快响应返回, 若不加判断会把旧视图的数据写进当前表格。
 * 只有序号等于最新序号时才允许写表格数据与 loading。
 */
let querySeq = 0;

/**
 * 列表查询: 走后端聚合分页接口(域名 / IP / URL)
 * @param silent 静默查询: 不显示 loading 遮罩, 用于切换视图时用缓存先渲染、后台再校准
 */
async function handleQuery(silent = false) {
  const seq = ++querySeq;
  const view = activeView.value;
  const useCache = isDefaultQuery();
  loading.value = !silent;
  try {
    const page = await getActiveResourcePage(view, buildRequest());
    const nextTotal = page.total ?? 0;
    const nextList = page.list || [];
    viewTotals[view] = nextTotal;
    if (seq !== querySeq) return;
    if (useCache) prefetched.set(view, { total: nextTotal, list: nextList });
    total.value = nextTotal;
    pageData.value = nextList;
  } catch (error: any) {
    if (isRequestAborted(error)) return;
    console.error("[日志管理] 活跃资源访问量统计查询失败", error);
    viewTotals[view] = null;
    if (seq !== querySeq) return;
    notifyRequestError(error, "活跃资源访问量统计查询失败");
    total.value = 0;
    pageData.value = [];
  } finally {
    if (seq === querySeq) loading.value = false;
  }
}

/**
 * 首屏预取其余视图: tab 上的数量角标立即齐全, 首次切换也能直接出数
 * (只需默认条件的第一页, 代价很小)
 */
async function prefetchViews() {
  const others = STAT_VIEWS.map((item) => item.key).filter(
    (key) => key !== activeView.value
  );

  await Promise.all(
    others.map(async (view) => {
      try {
        const page = await getActiveResourcePage(view, {
          basePageParam: { pageNo: 1, pageSize: DEFAULT_PAGE_SIZE },
        });
        // 预取期间用户可能已切到该视图并自行查询过, 此时以表格里的数据为准
        if (view === activeView.value) return;
        const nextTotal = page.total ?? 0;
        viewTotals[view] = nextTotal;
        prefetched.set(view, { total: nextTotal, list: page.list || [] });
      } catch (error: any) {
        if (isRequestAborted(error)) return;
        // 预取失败不打扰用户, 角标保持隐藏, 切过去时再走正常查询与提示
        console.error(`[日志管理] 预取${view}活跃资源访问量统计失败`, error);
      }
    })
  );
}

/** 当前页访问量峰值, 用于热力条宽度估算 */
const peakVisits = computed(() =>
  Math.max(
    1,
    ...pageData.value.map(
      (row: ActiveResourceStatRow) => Number(row.visitsCount) || 0
    )
  )
);

/** 访问量占比热力条宽度 */
function visitWidth(visits?: number) {
  const value = Number(visits) || 0;
  return `${Math.max(2, Math.round((value / peakVisits.value) * 100))}%`;
}

/** 时间列分两行展示: 日期 / 时分秒(后端可能给 ISO 带 T 的格式) */
const timeDate = (value: unknown) => toDateTime(value).split(" ")[0] || "";
const timeClock = (value: unknown) => toDateTime(value).split(" ")[1] || "";

/** 时间列统一配色(与其它列表保持一致) */
function cellClassName({ column }: any) {
  if (column.field?.includes("Time") || column.field?.includes("time")) {
    return "custom-time-style";
  }
  return "";
}

function handleSearch() {
  queryParams.pageNo = 1;
  handleQuery();
}

/** 清空检索项并回到第一页(只重置状态, 不触发查询) */
function resetFormState() {
  Object.keys(searchForm).forEach((key) => {
    searchForm[key] = Array.isArray(searchForm[key]) ? [] : "";
  });
  queryParams.pageNo = 1;
  queryParams.pageSize = DEFAULT_PAGE_SIZE;
}

function handleResetQuery() {
  resetFormState();
  handleQuery();
}

function switchView(view: ActiveStatView) {
  if (view === activeView.value) return;
  activeView.value = view;

  const cached = prefetched.get(view);
  prefetched.delete(view);
  if (cached) {
    // 先用缓存直接出数, 再静默校准一次, 既没有空表也没有遮罩闪动
    resetFormState();
    total.value = cached.total;
    pageData.value = cached.list;
    handleQuery(true);
    return;
  }

  handleResetQuery();
}

/** 工具栏与表格联动(自定义列功能依赖它) */
function connectToolbar() {
  const $table = tableRef.value;
  const $toolbar = toolbarRef.value;
  if ($table && $toolbar) {
    $table.connect($toolbar);
  }
}

function refresh() {
  handleQuery();
}

//#region 详情抽屉
const detailVisible = ref(false);
const detailMeta = ref<DrawerMetaItem[]>([]);
const detailSections = ref<DetailSection[]>([]);

const buildDetailMeta = (row: ActiveResourceStatRow): DrawerMetaItem[] => [
  { label: viewMeta.value.identityLabel, value: row.domain },
  {
    label: "访问量",
    value: Number(row.visitsCount || 0).toLocaleString(),
  },
  { label: "机房 ID", value: row.houseId },
];

/** 资源标识相关的字段, 三个视图各自不同 */
const identityItems = (row: ActiveResourceStatRow) => {
  const identity = {
    label: viewMeta.value.identityLabel,
    value: row.domain,
    code: true,
    span: 2 as const,
  };

  if (activeView.value === "domain") {
    return [
      identity,
      { label: "顶级域名", value: row.topDomain },
      { label: "活跃域名对应 IP", value: row.ip },
      { label: "标题", value: row.title, span: 2 as const },
    ];
  }

  if (activeView.value === "ip") {
    return [
      identity,
      { label: "对应 IP", value: row.ip },
      { label: "应用端口", value: row.port },
    ];
  }

  return [identity, { label: "对应 IP", value: row.ip }];
};

const buildDetailSections = (row: ActiveResourceStatRow): DetailSection[] => {
  return [
    { title: "资源标识", items: identityItems(row) },
    {
      title: "归属与方向",
      items: [
        {
          label: "流量类型",
          value: getTrafficTypeLabel(row.trafficType),
          tag: String(row.trafficType) === "1" ? "primary" : "warning",
        },
        { label: "机房 ID", value: row.houseId },
      ],
    },
    {
      title: "时间信息",
      items: [
        { label: "首次发现时间", value: toDateTime(row.firstTime) },
        { label: "最后发现时间", value: toDateTime(row.lastTime) },
        { label: "统计更新时间", value: toDateTime(row.updateTime) },
      ],
    },
    {
      title: "访问量",
      items: [
        {
          label: "访问量",
          value: Number(row.visitsCount || 0).toLocaleString(),
          tag: "success",
          tagLabel: "次",
        },
      ],
    },
  ];
};

function showDetail(row: ActiveResourceStatRow) {
  detailMeta.value = buildDetailMeta(row);
  detailSections.value = buildDetailSections(row);
  detailVisible.value = true;
}
//#endregion

// hover 状态管理
const hoveredState = ref<{
  rowId: number | string | null;
  type: string | null;
}>({ rowId: null, type: null });

const handleMouseEnter = (rowId: number | string, type: string) => {
  hoveredState.value = { rowId, type };
};

const handleMouseLeave = () => {
  hoveredState.value = { rowId: null, type: null };
};

const isHovered = (rowId: number | string, type: string): boolean =>
  hoveredState.value.rowId === rowId && hoveredState.value.type === type;

onMounted(() => {
  connectToolbar();
  handleQuery();
  prefetchViews();
});

/** 视图切换会重建表格(列集合不同), 需要重新挂上工具栏 */
watch(activeView, () => {
  nextTick(connectToolbar);
});
</script>

<style scoped lang="scss">
/* 视图切换 */
.stat-views {
  display: flex;
  gap: 8px;
  align-items: center;
  margin-bottom: 12px;
}

.stat-views__tab {
  display: inline-flex;
  gap: 6px;
  align-items: center;
  height: 32px;
  padding: 0 14px;
  font-size: 13px;
  color: var(--el-text-color-regular);
  cursor: pointer;
  background: #fff;
  border: 1px solid var(--el-border-color);
  border-radius: 16px;
  transition: all 0.18s ease;

  &:hover {
    color: var(--el-color-primary);
    border-color: var(--el-color-primary-light-5);
  }

  &.is-on {
    color: #fff;
    background: linear-gradient(135deg, #3748d3, #5b6bff);
    border-color: transparent;
    box-shadow: 0 8px 16px -10px rgb(55 72 211 / 80%);
  }
}

.stat-views__count {
  padding: 0 6px;
  font-size: 13px;
  line-height: 18px;
  background: rgb(0 0 0 / 6%);
  border-radius: 9px;
}

.stat-views__tab.is-on .stat-views__count {
  background: rgb(255 255 255 / 24%);
}

/* 检索条: 只放几个聚合条件, 不用高级检索 */
.stat-filter {
  padding: 14px 16px 2px;
  margin-bottom: 12px;
  background: var(--el-bg-color-overlay);
  border: 1px solid var(--el-border-color-light);
  border-radius: 8px;
  box-shadow: var(--el-box-shadow-light);

  :deep(.el-form-item) {
    margin-right: 16px;
    margin-bottom: 12px;
  }

  :deep(.el-form-item__label) {
    font-size: 13px;
    color: var(--el-text-color-regular);
  }

  :deep(.el-range-editor.el-input__wrapper) {
    padding-left: 8px;
  }
}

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

/* 资源标识列 */
.stat-code {
  padding: 2px 7px;
  font-family: inherit;
  font-size: 13px;
  font-weight: 500;
  color: rgb(44 67 255);
  background: color-mix(in srgb, rgb(44 67 255) 9%, #fff);
  border: 1px solid color-mix(in srgb, rgb(44 67 255) 26%, #fff);
  border-radius: 4px;
}

/* 访问量: 数值 + 占比热力条 */
.visit {
  display: inline-flex;
  flex-direction: column;
  gap: 4px;
  align-items: flex-end;
  width: 100%;
}

.visit__num {
  font-size: 14px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--el-text-color-primary);
}

.visit__bar {
  display: block;
  width: 100%;
  height: 5px;
  overflow: hidden;
  background: var(--el-fill-color-light);
  border-radius: 3px;

  i {
    display: block;
    height: 100%;
    background: linear-gradient(90deg, #7b8bff, #3748d3);
    border-radius: 3px;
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

:deep(.vxe-table--render-default .vxe-cell--wrapper.row--hover) {
  .vxe-body--column {
    background-color: transparent !important;
  }
}

.vxe-table .vxe-body--row.row--hover,
.vxe-table .vxe-body--row.row--hover .vxe-body--column {
  background-color: transparent !important;
}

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

:deep(.vxe-table--header-wrapper th.vxe-header--column) {
  height: 60px;
}
</style>
