<template>
  <section class="view show sq">
    <div class="sq-top">
      <div class="sq-title">
        <h2>策略规则检索</h2>
        <p>EU 已配置规则数量核对 + 规则内容检索</p>
      </div>

      <div class="sq-toolbar">
        <span class="sq-lbl">统计范围</span>
        <el-select
          v-model="statScope"
          size="small"
          class="sq-scope"
          placeholder="选择设备"
          @change="onScopeChange"
        >
          <el-option
            v-for="d in devices"
            :key="d.code"
            :label="`${d.code} · ${d.ip}`"
            :value="d.ip"
          />
        </el-select>
        <el-button size="small" icon="Refresh" @click="refreshStat">
          刷新
        </el-button>
        <span class="sq-stamp">更新于 {{ updatedAt }}</span>
      </div>
    </div>

    <div
      v-loading="mainLoading"
      class="sq-grid"
      :class="{ 'is-loading': mainLoading }"
    >
      <aside class="panel sq-rail">
        <div class="panel-head">
          <span class="bar" />
          策略概览
          <div class="right">{{ railCount }} 类</div>
        </div>

        <div class="sq-meters">
          <div class="sq-meter">
            <span>规则总数</span>
            <el-tooltip placement="top" :content="fmt(stat.total)">
              <b :class="numClass(fmt(stat.total))">{{ fmt(stat.total) }}</b>
            </el-tooltip>
          </div>
          <div class="sq-meter is-ok">
            <span>加载成功</span>
            <el-tooltip placement="top" :content="fmt(stat.success)">
              <b :class="numClass(fmt(stat.success))">
                {{ fmt(stat.success) }}
              </b>
            </el-tooltip>
          </div>
          <div class="sq-meter is-bad">
            <span>加载失败</span>
            <el-tooltip placement="top" :content="fmt(stat.fail)">
              <b :class="numClass(fmt(stat.fail))">{{ fmt(stat.fail) }}</b>
            </el-tooltip>
          </div>
          <div
            class="sq-meter is-rate"
            :class="rateLevelOf(stat.rate, stat.total)"
          >
            <span>成功率</span>
            <b>{{ rateText(stat.rate, stat.total) }}</b>
          </div>
        </div>

        <div class="sq-list">
          <button
            v-for="(s, i) in STRATEGIES"
            v-show="!s.parent"
            :key="s.key"
            type="button"
            class="sq-item"
            :class="[rateLevel(i), { on: isRailActive(s) }]"
            @click="selectStrategy(i)"
          >
            <div class="sq-row">
              <span class="no">{{ s.no }}</span>
              <span class="nm">{{ s.name }}</span>
              <span class="pct">
                {{ rateText(stat.rows[i].rate, stat.rows[i].total) }}
              </span>
            </div>
            <div class="sq-ibar">
              <i class="ok" :style="{ width: `${rateOf(i)}%` }" />
              <i class="bad" :style="{ width: `${100 - rateOf(i)}%` }" />
            </div>
            <div class="sq-row sub">
              <span>总 {{ fmt(stat.rows[i].total) }}</span>
              <span class="ok-txt">成功 {{ fmt(stat.rows[i].success) }}</span>
              <span :class="stat.rows[i].fail ? 'bad-txt' : 'muted'">
                失败 {{ fmt(stat.rows[i].fail) }}
              </span>
            </div>
          </button>
        </div>

        <el-tooltip
          placement="top-start"
          popper-class="sq-tip"
          :disabled="!statNotice"
          :content="statNotice"
        >
          <div class="sq-rail-foot">{{ scopeText }}</div>
        </el-tooltip>
      </aside>

      <div class="sq-main">
        <div class="panel sq-query">
          <div class="panel-head">
            <span class="bar" />
            检索条件
            <span class="sq-chip">{{ strategyNo }}．{{ strategy.name }}</span>
            <div class="right">
              <button
                v-if="hasMoreFields"
                type="button"
                class="sq-more"
                @click="qExpanded = !qExpanded"
              >
                {{ qExpanded ? "收起条件" : "更多条件" }}
                <b v-if="!qExpanded && hiddenFilled" class="sq-more-n">
                  {{ hiddenFilled }}
                </b>
                <i>{{ qExpanded ? "−" : "+" }}</i>
              </button>
              <span class="sq-cnt">
                已填
                <b>{{ qCount }}</b>
                项
              </span>
              <el-button
                type="primary"
                size="small"
                class="sq-btn"
                @click="onSearch"
              >
                查 询
              </el-button>
              <el-button size="small" class="sq-btn" @click="onResetSearch">
                重 置
              </el-button>
            </div>
          </div>

          <div v-if="subStrategies.length > 1" class="sq-subtabs">
            <button
              v-for="s in subStrategies"
              :key="s.key"
              type="button"
              class="sq-subtab"
              :class="{ on: s.key === strategy.key }"
              @click="selectSub(s)"
            >
              {{ s.name }}
            </button>
          </div>

          <div ref="formEl" class="sq-form" @keyup.enter="onFormEnter">
            <div v-for="f in visibleFields" :key="f.c" class="qf">
              <el-tooltip placement="top-start" :content="f.n">
                <span class="qf-n">{{ f.n }}</span>
              </el-tooltip>
              <el-select
                v-if="f.t === 'sel'"
                v-model="qModel[f.c]"
                size="small"
                clearable
                filterable
                placeholder="全部"
                class="qf-in"
              >
                <el-option
                  v-for="o in optOf(f.o)"
                  :key="o.value"
                  :label="o.label"
                  :value="o.value"
                />
              </el-select>
              <el-date-picker
                v-else-if="f.t === 'date'"
                v-model="qModel[f.c]"
                type="datetimerange"
                size="small"
                format="YYYY-MM-DD HH:mm:ss"
                value-format="YYYY-MM-DD HH:mm:ss"
                :default-time="DATE_RANGE_DEFAULT_TIME"
                range-separator="~"
                start-placeholder="开始时间"
                end-placeholder="结束时间"
                class="qf-in"
              />
              <el-input
                v-else
                v-model="qModel[f.c]"
                size="small"
                clearable
                :placeholder="f.ph || '模糊匹配'"
                class="qf-in"
              />
            </div>
          </div>
        </div>

        <div class="panel sq-result">
          <div class="panel-head">
            <span class="bar" />
            {{ listTitle }}
            <span class="sq-chip">
              共
              <b>{{ fmt(total) }}</b>
              条
            </span>
            <el-tooltip
              v-if="ruleProjection"
              placement="bottom"
              popper-class="sq-tip"
              content="携带流量类型／时间等条件时，后端返回的是规则级投影，字段集与指令级不同，设备、指令状态等信息不可用"
            >
              <span class="sq-chip sq-warn">规则级命中</span>
            </el-tooltip>

            <!-- 列设置（自定义列）入口：与标题同排右对齐，不再单独占一行 -->
            <vxe-toolbar
              ref="toolbarRef"
              custom
              size="mini"
              class="sq-vxe-toolbar"
            />
          </div>

          <div class="sq-body">
            <div class="sq-table">
              <vxe-table
                :id="tableId"
                :key="tableId"
                ref="tableRef"
                :data="pagedRows"
                :row-config="{ keyField: '_rk' }"
                :custom-config="{ storage: true, immediate: true }"
                :column-config="{ drag: true, resizable: true }"
                :column-drag-config="{
                  isCrossDrag: true,
                  showGuidesStatus: true,
                  showIcon: false,
                  trigger: 'cell',
                }"
                height="auto"
                border="inner"
                size="mini"
                show-overflow
                align="center"
                class="sq-vxe"
              >
                <vxe-column
                  v-if="showDevCols"
                  field="deviceId"
                  title="设备"
                  width="92"
                >
                  <template #default="{ row }">
                    <el-tooltip
                      placement="top-start"
                      popper-class="sq-tip"
                      :disabled="!deviceTip(row)"
                    >
                      <template #content>
                        <span style="white-space: pre-line">
                          {{ deviceTip(row) }}
                        </span>
                      </template>
                      <span class="dv">{{ row.deviceId }}</span>
                    </el-tooltip>
                  </template>
                </vxe-column>

                <vxe-column
                  v-if="showDevCols"
                  field="loadStatus"
                  title="指令状态"
                  width="200"
                >
                  <template #default="{ row }">
                    <CmdStatusCell
                      :value="cmdStatusOf(row)"
                      :devices="row.devices"
                      :fail-reason="
                        row.loadFailReason || String(row.failReason ?? '')
                      "
                    />
                  </template>
                </vxe-column>

                <vxe-column
                  v-for="c in displayCols"
                  :key="c.k"
                  :field="c.k"
                  :title="c.n"
                  :min-width="colWidth(c)"
                  :show-overflow="
                    c.k === 'rules' || c.k === 'codeDetail' ? false : undefined
                  "
                  :class-name="c.mono ? 'col-mono' : ''"
                >
                  <template #default="{ row }">
                    <RuleSummaryCell
                      v-if="c.k === 'rules'"
                      :count="row.rules?.length || 0"
                      :cards="ruleCards(row)"
                      :width="440"
                    />
                    <CmdStatusCell
                      v-else-if="c.k === 'cmdStatus'"
                      :value="row.cmdStatus"
                      :devices="row.devices"
                      :fail-reason="
                        row.loadFailReason || String(row.failReason ?? '')
                      "
                    />
                    <EnumTag
                      v-else-if="c.k === 'source'"
                      :code="row.source"
                      :map="COMMAND_SOURCE_MAP"
                    />
                    <CodeTableCell
                      v-else-if="c.k === 'codeDetail'"
                      :groups="codeGroupsOf(row)"
                    />
                    <span
                      v-else-if="tagKeys.has(c.k)"
                      class="tg"
                      :class="`tg--${tagTone(row, c.k)}`"
                    >
                      {{ tagText(row, c.k, c.alt) }}
                    </span>
                    <span v-else :class="c.mono ? 'mono' : ''">
                      {{ cellText(row, c.k, c.alt) }}
                    </span>
                  </template>
                </vxe-column>

                <!-- 其余字段：默认在自定义列中隐藏，可按需勾选显示 -->
                <vxe-column
                  v-for="m in extraCols"
                  :key="m.key"
                  :field="m.key"
                  :title="m.title"
                  :min-width="m.wide ? 200 : 148"
                  :visible="false"
                  :class-name="m.mono ? 'col-mono' : ''"
                />

                <vxe-column
                  v-if="showDetailCol"
                  field="_op"
                  title="操作"
                  width="76"
                  fixed="right"
                  align="center"
                  :show-overflow="false"
                >
                  <template #default="{ row }">
                    <el-tooltip content="详情" placement="top-start">
                      <el-button
                        type="primary"
                        size="small"
                        link
                        @click="openDetail(row)"
                      >
                        <span
                          class="sq-op-hover"
                          @mouseenter="handleOpEnter(row._rk, 'detail')"
                          @mouseleave="handleOpLeave"
                        >
                          <svg-icon
                            :size="
                              isOpHovered(row._rk, 'detail') ? '18px' : '16px'
                            "
                            :color="
                              isOpHovered(row._rk, 'detail')
                                ? 'var(--cyan)'
                                : 'var(--txt2)'
                            "
                            icon-class="new_info"
                          />
                        </span>
                      </el-button>
                    </el-tooltip>
                  </template>
                </vxe-column>

                <template #empty>
                  <EmptyState compact />
                </template>
              </vxe-table>
            </div>

            <Pagination
              v-model:total="total"
              v-model:page="curPage"
              v-model:limit="pageSize"
              :page-sizes="[10, 20]"
              layout="total, sizes, prev, pager, next, jumper"
              class="sq-pager"
            />
          </div>
        </div>
      </div>
    </div>

    <DetailDrawer
      v-model="detailOpen"
      :title="detailTitle"
      size="min(760px, 94vw)"
      :meta="detailMeta"
      tip="字段取自查询接口返回，空值不展示"
      :sections="detailSections"
    >
      <template #view-switch>
        <div class="detail-view">
          <div class="detail-view__seg">
            <button
              v-for="v in DETAIL_VIEWS"
              :key="v.value"
              type="button"
              class="detail-view__seg-btn"
              :class="{ 'is-on': detailView === v.value }"
              @click="detailView = v.value"
            >
              {{ v.label }}
            </button>
          </div>
          <span v-if="!hasDeviceInfo" class="detail-view__hint">
            <el-icon><InfoFilled /></el-icon>
            未回传设备信息
          </span>
        </div>
      </template>

      <!-- 代码表明细: 每个代码表(分类)一张独立表格, 与列表「代码表明细」悬浮层共用 -->
      <template #code-detail>
        <CodeTableList :groups="detailCodeGroups" />
      </template>
    </DetailDrawer>
  </section>
</template>

<script setup lang="ts">
import Pagination from "@/components/Pagination/index.vue";
import EmptyState from "@/components/EmptyState/index.vue";
import DetailDrawer from "@/components/DetailDrawer/index.vue";
import type {
  DetailItem,
  DetailSection,
} from "@/components/DetailDrawer/index.vue";
import RuleSummaryCell from "@/views/command-management/components/RuleSummaryCell.vue";
import type { RuleSummaryCard } from "@/views/command-management/components/RuleSummaryCell.vue";
import CmdStatusCell from "@/views/command-management/components/CmdStatusCell.vue";
import EnumTag from "@/components/EnumTag/index.vue";
import CodeTableCell from "./components/CodeTableCell.vue";
import CodeTableList from "./components/CodeTableList.vue";
import { COMMAND_SOURCE_MAP, getCommandSourceLabel } from "@/constant/command";
import { toCodeListMeta } from "./code-list";
import type { CodeListCategoryGroup } from "./code-list";
import { InfoFilled } from "@element-plus/icons-vue";
import {
  formatCmdStatusText,
  getCmdStatusTag,
  parseCmdStatus,
  pickRuleDeviceText,
} from "@/api/command-management/command";
import type { VxeTableInstance, VxeToolbarInstance } from "vxe-table";
import {
  getPolicyStats,
  queryPolicy,
  type PolicyRow,
  type PolicyType,
  type StatResult,
} from "@/api/strategy-query";
import { getSystemInfo, type SystemDevice } from "@/api/system";
import {
  STRATEGIES,
  type SpecCol,
  type SpecDetailItem,
  type SpecField,
  type SpecGroup,
  type StrategySpec,
} from "./spec";
import {
  buildConditions,
  filterViewRows,
  flattenHouseInfoRows,
  toViewRow,
  toViewStat,
  type ViewRow,
} from "./policy-view";
import { nextPaint } from "@/utils/renderYield";
import { isRequestAborted } from "@/utils/routeRequest";

/* ===== 页签 / 检索项 / 列表列 / 详情分组：见 spec.ts，前端定义，不读后端 meta ===== */
const curStrategy = ref(0);
const strategy = computed<StrategySpec>(
  () => STRATEGIES[curStrategy.value] ?? STRATEGIES[0]
);
/** 左栏一级页签数（子页签不单独计数） */
const railCount = computed(() => STRATEGIES.filter((s) => !s.parent).length);

/** 当前一级页签下的子页签（含父级本身），用于页签内的二级切换 */
const subStrategies = computed(() => {
  const s = strategy.value;
  const root = s.parent || s.key;
  return STRATEGIES.filter((x) => x.key === root || x.parent === root);
});

/** 左栏高亮：子页签激活时高亮其父级 */
function isRailActive(s: StrategySpec) {
  const cur = strategy.value;
  return (cur.parent || cur.key) === s.key;
}

/** 页签编号：子页签显示为 10.1 形式 */
const strategyNo = computed(() => {
  const s = strategy.value;
  if (!s.parent) return String(s.no);
  const siblings = STRATEGIES.filter((x) => x.parent === s.parent);
  return `${s.no}.${siblings.indexOf(s) + 1}`;
});
/** 结果面板标题：原型用「检索结果」，这里按页签显示「XX列表」 */
const listTitle = computed(() => {
  const s = strategy.value;
  if (s.listTitle) return s.listTitle;
  return s.name.endsWith("表") ? s.name : `${s.name}列表`;
});

/** 设备台账（/api/system/info），下拉用 IP 作值以便直传 deviceIp */
const devices = ref<SystemDevice[]>([]);

async function loadDevices() {
  try {
    const info = await getSystemInfo();
    devices.value = info?.devices || [];
  } catch {
    devices.value = [];
  }
  // 统计范围不再提供「全部设备」选项，默认落到第一台设备
  if (!statScope.value) statScope.value = devices.value[0]?.ip || "";
}

/* ===== 指令状态统计 ===== */
const statScope = ref("");
const statRaw = ref<StatResult | null>(null);
const updatedAt = ref("--:--:--");
/** 策略概览(左栏)加载中: 切设备/刷新统计/首次加载时给概览面板盖蒙板 */
const statLoading = ref(false);

const stat = computed(() => toViewStat(STRATEGIES, statRaw.value));

/** 选中设备对应的设备编码(列表设备列用编码, 而不是「N 台」) */
const scopeCode = computed(() => {
  if (!statScope.value) return "";
  const dev = devices.value.find((d: SystemDevice) => d.ip === statScope.value);
  return dev?.code || statScope.value;
});

const scopeText = computed(() => {
  if (!statScope.value) return statRaw.value?.scope || "统计范围 · 未选择设备";
  const dev = devices.value.find((d: SystemDevice) => d.ip === statScope.value);
  const name = dev ? `${dev.code} · ${dev.ip}` : statScope.value;
  return `统计范围 · ${name}`;
});

/** 后端对本次统计口径的说明(如「该设备未出现在 allStatus 报文中，数量按 0 计」) */
const statNotice = computed(() => (statRaw.value?.notice || "").trim());

function pad(n: number) {
  return n < 10 ? `0${n}` : `${n}`;
}

function stampTime() {
  const d = new Date();
  updatedAt.value = `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

/** 概览统计请求序号: 切设备/连点刷新会并发, 丢弃过期响应 */
let statSeq = 0;
/** 在途概览统计请求的取消器: 切设备/再次刷新时立即中断上一个 */
let statAbort: AbortController | null = null;

/** 取消在途的概览统计请求(切设备/刷新前置调用; 不改变 loading, 由新请求接管) */
function abortStat() {
  statAbort?.abort("stat-superseded");
  statAbort = null;
}

async function loadStat() {
  const my = ++statSeq;
  // 先取消上一次未完成的统计请求, 避免旧响应晚到或占用连接
  abortStat();
  const ctrl = new AbortController();
  statAbort = ctrl;
  statLoading.value = true;
  try {
    const res = statScope.value
      ? await getPolicyStats(
          {
            mode: "bydev",
            deviceIp: statScope.value,
          },
          ctrl.signal
        )
      : await getPolicyStats({ mode: "all" }, ctrl.signal);
    if (my !== statSeq) return;
    statRaw.value = res;
  } catch (err) {
    if (my !== statSeq) return;
    // 主动取消(切设备/卸载)不当作失败, 不清空已有概览
    if (isRequestAborted(err)) return;
    statRaw.value = null;
  } finally {
    if (statAbort === ctrl) statAbort = null;
    // 只有最新一次统计请求才清自己的 loading(旧请求被取消时不碰新请求的 loading)
    if (my === statSeq) statLoading.value = false;
  }
  if (my !== statSeq) return;
  const at = statRaw.value?.computedAt;
  updatedAt.value = at ? at.slice(11, 19) : "--:--:--";
  if (updatedAt.value === "--:--:--") stampTime();
}

function refreshStat() {
  // 概览刷新时顺带丢弃派生页签的展开缓存，重新取一次来源数据
  if (strategy.value.listFrom) deriveCache.clear();
  void triggerPair({ force: true });
}

function fmt(n: number) {
  return (n ?? 0).toLocaleString("zh-CN");
}

/** 数字位数过多时逐级缩小字号，配合 ellipsis 兜底，避免撑破计量卡 */
function numClass(text: string) {
  if (text.length >= 15) return "is-xs";
  if (text.length >= 12) return "is-sm";
  return "";
}

/**
 * 成功率归一化: 优先取后端返回的 rate(0~100)。
 * 无总数(未下发/未回执)时后端 rate 也为 0, 这里按 100% 展示(与列表进度条一致)。
 */
function rateOfVal(rate: number | undefined, total: number | undefined) {
  if (!total) return 100;
  const n = Number(rate);
  if (!Number.isFinite(n)) return 100;
  return Math.min(100, Math.max(0, n));
}

function rateOf(i: number) {
  const row = stat.value.rows[i];
  return rateOfVal(row?.rate, row?.total);
}

/** 成功率分级：高 ≥99.5% / 中 ≥95% / 低 <95%，用于左栏配色 */
function levelOf(rate: number) {
  if (rate >= 99.5) return "lv-hi";
  if (rate >= 95) return "lv-mid";
  return "lv-lo";
}

function rateLevel(i: number) {
  return levelOf(rateOf(i));
}

function rateLevelOf(rate: number, total: number) {
  return levelOf(rateOfVal(rate, total));
}

function rateText(rate: number, total: number) {
  return `${rateOfVal(rate, total).toFixed(2)}%`;
}

/* ===== 检索条件（按 spec.fields 生成表单） ===== */
/** 选项文案与列表一致，只保留中文名（spec 里的「码值：名称」去掉码值前缀） */
function optOf(o?: string[][]) {
  return (o || [])
    .filter((it) => it[0] !== "")
    .map((it) => ({
      label: it[1].replace(/^\d+\s*[：:]\s*/, ""),
      value: it[0],
    }));
}

const DATE_RANGE_DEFAULT_TIME = [
  new Date(2000, 0, 1, 0, 0, 0),
  new Date(2000, 0, 1, 23, 59, 59),
];
const qModel = reactive<Record<string, string | string[]>>({});
const qExpanded = ref(false);

function isFilledValue(value: string | string[] | undefined) {
  if (Array.isArray(value))
    return value.some((v) => String(v ?? "").trim() !== "");
  return String(value ?? "").trim() !== "";
}

function emptyFieldValue(f: SpecField): string | string[] {
  return f.t === "date" ? [] : "";
}

/* 检索项按容器宽度铺 3 行，超出的收进「更多条件」；列宽/间距与 .sq-form 的 grid 保持一致 */
const FIELD_MIN_W = 320;
const FIELD_GAP = 14;
const FIELD_ROWS = 3;
const formEl = ref<HTMLElement | null>(null);
const formCols = ref(4);

const maxCollapsed = computed(() => formCols.value * FIELD_ROWS);

const hasMoreFields = computed(
  () => strategy.value.fields.length > maxCollapsed.value
);

const visibleFields = computed(() => {
  const all = strategy.value.fields;
  if (qExpanded.value || all.length <= maxCollapsed.value) return all;
  return all.slice(0, maxCollapsed.value);
});

/** 收起时被藏起来、但已经填了值的条件数，给「更多条件」加个角标免得漏看 */
const hiddenFilled = computed(() =>
  qExpanded.value
    ? 0
    : strategy.value.fields
        .slice(maxCollapsed.value)
        .filter((f: SpecField) => isFilledValue(qModel[f.c])).length
);

function measureFormCols() {
  const el = formEl.value;
  if (!el) return;
  const cs = getComputedStyle(el);
  const w =
    el.clientWidth -
    (parseFloat(cs.paddingLeft) || 0) -
    (parseFloat(cs.paddingRight) || 0);
  if (w <= 0) return;
  formCols.value = Math.max(
    1,
    Math.floor((w + FIELD_GAP) / (FIELD_MIN_W + FIELD_GAP))
  );
}

const qCount = computed(
  () => Object.keys(qModel).filter((k) => isFilledValue(qModel[k])).length
);

function initForm() {
  for (const k of Object.keys(qModel)) delete qModel[k];
  for (const f of strategy.value.fields) qModel[f.c] = emptyFieldValue(f);
  qExpanded.value = false;
  conds.value = {};
  curPage.value = 1;
}

/**
 * 检索/重置/分页都走成对触发：列表 query 与概览统计 stats 一起重查，
 * 避免只调 query 时左侧统计（有缓存）和右侧列表总数对不上。
 */
function requery() {
  if (curPage.value !== 1) {
    // 改页码会触发 watch，由 watch 成对重查，避免重复发一轮
    curPage.value = 1;
    return;
  }
  void triggerPair({ force: true });
}

function onSearch() {
  conds.value = buildConditions(strategy.value.fields, qModel);
  requery();
}

function onResetSearch() {
  for (const f of strategy.value.fields) qModel[f.c] = emptyFieldValue(f);
  conds.value = {};
  requery();
}

/**
 * 检索条件里按回车 = 点「查询」。监听挂在检索表单容器上，所有页签共用同一表单，
 * 因此每个页签的每个检索项（文本、日期、更多条件）都生效。
 */
function onFormEnter(e: KeyboardEvent) {
  // 中文输入法回车确认候选词时不触发检索
  if (e.isComposing || e.keyCode === 229) return;
  const el = e.target as HTMLInputElement | null;
  const sel = el?.closest(".el-select");
  if (sel) {
    // 下拉框：回车用于开合面板/选中选项；面板展开时不检索，收起（选项已确定）时才检索
    const combo = el?.matches("input") ? el : sel.querySelector("input");
    if (combo?.getAttribute("aria-expanded") === "false") onSearch();
    return;
  }
  onSearch();
}

/* ===== 结果集（服务端分页） ===== */
const conds = ref<Record<string, string>>({});
const curPage = ref(1);
const pageSize = ref(10);
const rows = ref<ViewRow[]>([]);
const total = ref(0);
const loading = ref(false);
/** 成对的「概览统计 + 列表查询」是否还在进行中(两个都返回才撤) */
const pairLoading = ref(false);
/** 「策略规则检索」大区域(左栏概览 + 右侧检索/列表)统一 loading: 任一在请求中就盖蒙板 */
const mainLoading = computed(
  () => pairLoading.value || loading.value || statLoading.value
);
/** 携带流量类型/时间等条件时后端返回规则级投影，列表列随之切换到 spec.ruleCols */
const ruleProjection = ref(false);

const pagedRows = computed(() => rows.value);

let loadedKey = "";
let inFlightKey = "";
/** 请求序号: 丢弃过期响应(翻页/改每页条数会并发两次请求) */
let reqSeq = 0;
/** 在途列表查询的取消器: 切设备/重新检索/翻页时立即中断上一个 */
let pageAbort: AbortController | null = null;

/** 取消在途的列表查询(含派生页签的多页扫描) */
function abortPage() {
  pageAbort?.abort("page-superseded");
  pageAbort = null;
}

/** 派生页签逐页扫描时若已被取消, 主动抛错以跳出循环(不写缓存) */
function throwIfAborted(signal: AbortSignal) {
  if (signal.aborted) {
    throw new DOMException("Aborted", "AbortError");
  }
}

/** 派生页签扫描来源页签时的每页条数与最大扫描页数 */
const DERIVE_PAGE_SIZE = 200;
const DERIVE_MAX_PAGES = 10;

/**
 * 派生页签的展开结果缓存：`来源页签|设备范围` → 摊平后的行。
 * IP 段数量有限，来源数据只取一次，检索与翻页都在内存里完成，不再请求后端。
 */
const deriveCache = new Map<string, ViewRow[]>();

function deriveKey(from: PolicyType) {
  return `${from}|${statScope.value}|${scopeCode.value}`;
}

/** 一次性取全来源页签的指令，解析 houseJson 后按 ipSegs 摊平 */
async function loadDerivedRows(
  from: PolicyType,
  signal?: AbortSignal
): Promise<ViewRow[]> {
  const key = deriveKey(from);
  const hit = deriveCache.get(key);
  if (hit) return hit;
  const collected: PolicyRow[] = [];
  for (let p = 1; p <= DERIVE_MAX_PAGES; p++) {
    if (signal) throwIfAborted(signal);
    const res = await queryPolicy(
      {
        type: from,
        deviceIp: statScope.value || undefined,
        pageNum: p,
        pageSize: DERIVE_PAGE_SIZE,
      },
      signal
    );
    if (signal) throwIfAborted(signal);
    const list = res.list || [];
    collected.push(...list);
    if (list.length < DERIVE_PAGE_SIZE || collected.length >= (res.total || 0))
      break;
  }
  const expanded = flattenHouseInfoRows(collected, scopeCode.value);
  deriveCache.set(key, expanded);
  return expanded;
}

/** 前端检索 + 前端分页：条件按列表字段匹配，分页只切内存数组 */
function applyDerivedPage(all: ViewRow[]) {
  const filtered = filterViewRows(all, conds.value);
  total.value = filtered.length;
  const maxPage = Math.max(1, Math.ceil(filtered.length / pageSize.value));
  if (curPage.value > maxPage) curPage.value = maxPage;
  const start = (curPage.value - 1) * pageSize.value;
  rows.value = filtered.slice(start, start + pageSize.value);
  ruleProjection.value = false;
}

/**
 * 机房ID信息等「派生页签」：后端没有独立查询与分页，
 * 取来源页签（基础信息）的指令，解析 houseJson 后由前端摊平、检索、分页。
 */
async function fetchDerivedPage(from: PolicyType, signal?: AbortSignal) {
  applyDerivedPage(await loadDerivedRows(from, signal));
}

async function fetchPage(force = false) {
  const s = strategy.value;
  if (!s.key) return;
  const deviceIp = statScope.value;
  const key = `${s.key}|${deviceIp}|${curPage.value}|${pageSize.value}|${JSON.stringify(conds.value)}`;
  if (!force && (key === loadedKey || key === inFlightKey)) return;
  // 同一个 key 的请求已在飞就不再重复发; 其余情况先取消上一个未完成的查询
  abortPage();
  const ctrl = new AbortController();
  pageAbort = ctrl;
  inFlightKey = key;
  const my = ++reqSeq;
  loading.value = true;
  try {
    if (s.listFrom) {
      await nextPaint();
      if (my !== reqSeq) return;
      await fetchDerivedPage(s.listFrom, ctrl.signal);
      if (my !== reqSeq) return;
      loadedKey = key;
      await nextTick();
      await nextPaint();
      if (my !== reqSeq) return;
      return;
    }
    const res = await queryPolicy(
      {
        type: s.key,
        // 选中设备时按设备过滤, 未选中为全部设备汇总口径
        deviceIp: deviceIp || undefined,
        conditions: conds.value,
        pageNum: curPage.value,
        pageSize: Math.min(Math.max(pageSize.value, 1), 200),
      },
      ctrl.signal
    );
    if (my !== reqSeq) return;
    // 响应回调里直接映射 + 挂载表格会和这次响应合成长任务，先让出一帧，
    // 让 loading 蒙板先画出来，后面的映射与渲染从下一帧开始
    await nextPaint();
    if (my !== reqSeq) return;
    // 选中设备时设备列显示设备编码, 未选中(汇总口径)显示「N 台」
    const mapped = (res.list || []).map((r) => toViewRow(r, scopeCode.value));
    // 代码表发布指令: rules 里是平铺的代码项, 按分类分组后列表/详情才能展示
    rows.value = s.key === "codelist" ? mapped.map(withCodeListMeta) : mapped;
    total.value = res.total || 0;
    ruleProjection.value = !!(
      res.list?.[0] && "ruleCount" in (res.list[0].values || {})
    );
    loadedKey = key;
    // vxe-table 的换数据是异步的，蒙板要等新行真正画完再撤，否则会露出一帧旧数据
    await nextTick();
    await nextPaint();
    if (my !== reqSeq) return;
  } catch (err) {
    if (my !== reqSeq) return;
    // 主动取消失败(切设备/翻页/重新检索/卸载): 保留现有行, 不当作查询失败
    if (isRequestAborted(err)) return;
    rows.value = [];
    total.value = 0;
    ruleProjection.value = false;
    await nextPaint();
    if (my !== reqSeq) return;
  } finally {
    if (pageAbort === ctrl) pageAbort = null;
    if (my === reqSeq) {
      loading.value = false;
      inFlightKey = "";
    }
  }
}

watch([curPage, pageSize], () => void triggerPair());

/** 切换设备: 概览统计与列表成对重查(两个接口并行发出, 蒙板盖到两个都返回) */
function onScopeChange() {
  curPage.value = 1;
  void triggerPair();
}

/** 成对请求序号: 只有最新一对的两个结果都返回才撤成对蒙板 */
let pairSeq = 0;

/**
 * 「概览统计 + 列表查询」成对触发。
 * 两个接口并行发出(Promise.allSettled)，蒙板一直盖到两个结果都返回(成功/失败/被取消)
 * 才撤; 先返回的那个只清自己的 loading, 不会提前掀掉整块蒙板。
 * 每个接口内部各自 abort 上一次在途请求。
 */
async function triggerPair(opts: { force?: boolean } = {}) {
  const my = ++pairSeq;
  pairLoading.value = true;
  try {
    await Promise.allSettled([loadStat(), fetchPage(opts.force ?? true)]);
  } finally {
    if (my === pairSeq) pairLoading.value = false;
  }
}

/* ===== 表格：自定义列 ===== */
const tableRef = ref<VxeTableInstance>();
const toolbarRef = ref<VxeToolbarInstance>();
const tableId = computed(
  () =>
    `ScreenStrategyQuery-${strategy.value.key}${ruleProjection.value ? "-rule" : ""}`
);

async function connectToolbar() {
  await nextTick();
  const $table = tableRef.value;
  const $toolbar = toolbarRef.value;
  if ($table && $toolbar) $table.connect($toolbar);
}

function selectStrategy(i: number) {
  if (i === curStrategy.value) return;
  curStrategy.value = i;
  initForm();
  connectToolbar();
  void fetchPage(true);
}

function selectSub(s: StrategySpec) {
  const i = STRATEGIES.findIndex((x) => x.key === s.key);
  if (i >= 0) selectStrategy(i);
}

/* ===== 明细抽屉 ===== */
const detailOpen = ref(false);
const detailRow = ref<ViewRow>();

/** 详情两种视角: 按规则逐条看 / 按设备归集看 */
const DETAIL_VIEWS = [
  { value: "rule", label: "按规则" },
  { value: "device", label: "按设备" },
] as const;
const detailView = ref<"rule" | "device">("rule");

function openDetail(row: ViewRow) {
  detailRow.value = row;
  detailView.value = "rule";
  detailOpen.value = true;
}

const detailTitle = computed(() => `${strategy.value.name} · 指令详情`);

/** 抽屉标题下只放接口确实返回的信息, 不造数 */
const detailMeta = computed(() => {
  const row = detailRow.value;
  if (!row) return [];
  if (strategy.value.key === "codelist") {
    return [
      { label: "指令编号", value: String(row.commandId ?? "") },
      {
        label: "指令来源",
        value: getCommandSourceLabel(
          row.source as string | number | null | undefined
        ),
      },
      { label: "代码表分类", value: `${Number(row.categoryCount) || 0} 个` },
    ];
  }
  const meta = [{ label: "管理指令ID", value: String(row.commandId ?? "") }];
  if (detailRules.value.length)
    meta.push({ label: "规则", value: `${detailRules.value.length} 条` });
  if (row.devices?.length)
    meta.push({ label: "设备", value: `${row.devices.length} 台` });
  return meta;
});

/** 详情抽屉「代码表明细」段的分组（仅代码表发布指令使用） */
const detailCodeGroups = computed<CodeListCategoryGroup[]>(() => {
  const row = detailRow.value;
  if (!row || strategy.value.key !== "codelist") return [];
  return codeGroupsOf(row);
});

/** 代码表发布指令详情: 对齐参考项目的四段（指令标识 / 代码表信息 / 代码表明细 / 生成时间） */
function codeListSections(row: ViewRow): DetailSection[] {
  const textOf = (k: string) => {
    const v = row[k];
    return v === null || v === undefined || v === "" ? "—" : String(v);
  };
  const categoryCount = Number(row.categoryCount) || 0;
  const itemCount = Number(row.codeItemCount) || 0;
  return [
    {
      title: "指令标识",
      items: [
        { label: "指令编号", value: textOf("commandId") },
        { label: "批次号", value: textOf("batchNo") },
        {
          label: "指令状态",
          value: formatCmdStatusText(String(row.cmdStatus ?? "")) || "—",
        },
        { label: "版本号", value: textOf("version") },
        {
          label: "指令来源",
          value: getCommandSourceLabel(
            row.source as string | number | null | undefined
          ),
        },
      ],
    },
    {
      title: "代码表信息",
      items: [
        {
          label: "代码表分类",
          value: String(row.codeCategories ?? "") || "—",
          span: 2,
        },
        { label: "分类数量", value: String(categoryCount) },
        { label: "代码项数量", value: String(itemCount) },
      ],
    },
    {
      title: "代码表明细",
      items: [],
      slot: "code-detail",
      titleSuffix: `${categoryCount} 个分类 / ${itemCount} 项`,
    },
    {
      title: "生成时间",
      items: [
        { label: "生成时间", value: textOf("timestamp") },
        { label: "下发时间", value: textOf("dispatchTime") },
        { label: "创建时间", value: textOf("createTime") },
        { label: "更新时间", value: textOf("updateTime") },
      ],
    },
  ];
}

function isMonoKey(k: string) {
  const mono = strategy.value.cols.some((c: SpecCol) => c.k === k && c.mono);
  return mono || /(Id|ID|Ip|Port|Code|Level|Time|Num)$/.test(k);
}

interface ExtraCol {
  key: string;
  title: string;
  mono: boolean;
  wide: boolean;
}

/** 设备维度与指令状态列仅对参与下发统计的页签展示 */
const showDevCols = computed(() => strategy.value.statable);

/** 详情抽屉只对「指令」类页签展示；houseJson 摊平出来的行没有独立详情 */
const showDetailCol = computed(() => strategy.value.detail !== false);

/**
 * 代码表发布指令: 后端把代码项平铺在行的 rules 里（而不是 codeList 分类对象）,
 * 这里按 codeCat 分组并派生列表/详情要用的字段（见 code-list.ts）。
 */
function withCodeListMeta(row: ViewRow): ViewRow {
  const meta = toCodeListMeta(row);
  return {
    ...row,
    categories: meta.categories,
    codeCategories: meta.codeCategories,
    categoryCount: meta.categoryCount,
    codeItemCount: meta.codeItemCount,
  };
}

/** 列表「代码表明细」单元格的代码表分组 */
function codeGroupsOf(row: ViewRow): CodeListCategoryGroup[] {
  const groups = row.categories;
  return Array.isArray(groups) ? (groups as CodeListCategoryGroup[]) : [];
}

/** 列表列 = spec.cols；命中规则级投影时用 spec.ruleCols（hidden 列进「列设置」） */
const displayCols = computed<SpecCol[]>(() => {
  const base =
    ruleProjection.value && strategy.value.ruleCols.length
      ? strategy.value.ruleCols
      : strategy.value.cols;
  return base.filter((c: SpecCol) => !c.hidden);
});

/** 取值能枚举完的列用胶囊标签展示；规则类型等十几项的码表仍按文本列展示 */
const TAG_MAX = 5;
/**
 * 胶囊配色数量，与样式里的 .tg--N 一一对应。
 * 只用 4 个色相：这些列都是中性枚举（一般规则 / 新增 / 是…），红色留给失败、告警用。
 */
const TAG_TONE_COUNT = 4;
const tagKeys = computed(() => {
  const keys = new Set<string>();
  for (const c of displayCols.value) {
    const label = strategy.value.labels[c.k];
    if (label && Object.keys(label).length <= TAG_MAX) keys.add(c.k);
  }
  return keys;
});

/** spec.groups / ruleCols 里未在列表列中展示的字段，全部放进自定义列的隐藏项 */
const extraCols = computed<ExtraCol[]>(() => {
  const cols: ExtraCol[] = [];
  const used = new Set<string>();
  for (const c of displayCols.value) {
    used.add(c.k);
    if (c.alt) used.add(c.alt);
  }
  const add = (k: string, n: string) => {
    if (!k || used.has(k)) return;
    used.add(k);
    cols.push({
      key: k,
      title: n,
      mono: isMonoKey(k),
      wide: /说明|内容|备注|范围|文件|时间/.test(n) || k.length > 16,
    });
  };
  // spec.cols 里标了 hidden 的接口字段（如代码表发布指令的版本/批次号/下发时间）
  for (const c of strategy.value.cols) {
    if (c.hidden) add(c.k, c.n);
  }
  for (const g of strategy.value.groups) {
    for (const it of g.items) add(it.k, it.n);
  }
  for (const c of strategy.value.ruleCols) add(c.k, `${c.n}（规则）`);
  return cols;
});

const detailRules = computed<Record<string, unknown>[]>(() =>
  detailRow.value?.rules?.length ? detailRow.value.rules : []
);

/** 适配层为表格追加的字段, 不属于后端 values, 详情里不必再列一遍 */
const VIEW_ONLY_KEYS = [
  "_rk",
  "devices",
  "rules",
  "deviceId",
  "loadStatus",
  "loadStatusText",
  "loadFailReason",
  "status",
  "statusText",
  "statusSource",
];

/** 接口没返回(或为空)的字段不进抽屉 */
function detailValue(src: Record<string, unknown>, k: string) {
  const v = src[k];
  if (v === null || v === undefined || v === "") return "";
  if (k === "cmdStatus") return formatCmdStatusText(String(v));
  return display(v, k);
}

/** 单值超过一行时铺满整行 */
const spanOf = (value?: string | number | null) =>
  value && String(value).length > 46 ? (2 as const) : undefined;

/** 指令级字段: 按 spec.groups 编排, 再补上 spec 未覆盖但接口确实返回的字段 */
function baseSections(row: ViewRow): DetailSection[] {
  const sections: DetailSection[] = strategy.value.groups.map(
    (g: SpecGroup) => ({
      title: g.name,
      items: g.items.map((it: SpecDetailItem) => {
        const value = detailValue(row, it.k);
        return { label: it.n, value, span: spanOf(value) };
      }),
    })
  );

  const covered = new Set<string>(VIEW_ONLY_KEYS);
  for (const g of strategy.value.groups) {
    for (const it of g.items) covered.add(it.k);
  }
  for (const c of strategy.value.cols) {
    covered.add(c.k);
    if (c.alt) covered.add(c.alt);
  }
  for (const c of strategy.value.ruleCols) covered.add(c.k);
  const extra = Object.keys(row).filter(
    (k) => !covered.has(k) && detailValue(row, k) !== ""
  );
  if (extra.length) {
    sections.push({
      title: "其他返回字段",
      items: extra.map((k: string) => {
        const value = detailValue(row, k);
        return { label: k, value, span: spanOf(value) };
      }),
    });
  }
  return sections;
}

/** 规则级字段: 按 spec.ruleCols 顺序, 起止成对的字段合并成区间 */
function ruleItems(r: Record<string, unknown>): DetailItem[] {
  const cols = strategy.value.ruleCols.filter(
    (c: SpecCol) => c.k !== "ruleSeq"
  );
  if (!cols.length) {
    return Object.entries(r)
      .filter(([k]) => k !== "commandId" && detailValue(r, k) !== "")
      .map(([k]) => {
        const value = detailValue(r, k);
        return { label: k, value, span: spanOf(value) };
      });
  }
  const items: DetailItem[] = [];
  for (let i = 0; i < cols.length; i++) {
    const cur = cols[i];
    const next = cols[i + 1];
    const v = ruleFieldText(r, cur);
    if (!v) continue;
    if (next && /起始|起$/.test(cur.n) && /结束|止$/.test(next.n)) {
      const vEnd = ruleFieldText(r, next);
      if (vEnd) {
        const value = v === vEnd ? v : `${v} ~ ${vEnd}`;
        items.push({
          label: rangeLabelOf(cur.n, next.n),
          value,
          span: spanOf(value),
        });
        i += 1;
        continue;
      }
    }
    items.push({ label: cur.n, value: v, span: spanOf(v), code: cur.mono });
  }
  return items;
}

/** 「按设备」里规则只用内容类字段做一行摘要, 避免把整份字段表塞进一格 */
const SUMMARY_PRIORITY = [
  /^规则类型$/,
  /^内容范围$/,
  /^源 IP 段$/,
  /^目的 IP 段$/,
  /^域名$/,
  /^URL$/,
  /^源端口$/,
  /^目的端口$/,
];

function ruleSummaryText(r: Record<string, unknown>) {
  const items = ruleItems(r);
  const picked: DetailItem[] = [];
  for (const re of SUMMARY_PRIORITY) {
    const hit = items.find(
      (it) => re.test(it.label) && !picked.some((p) => p.label === it.label)
    );
    if (hit) picked.push(hit);
    if (picked.length >= 5) break;
  }
  const text = (picked.length ? picked : items.slice(0, 4))
    .map((it) => `${it.label} ${it.value ?? ""}`)
    .join("  ·  ");
  return text || "—";
}

/**
 * 规则在各设备上的下发状态。
 * 规则自带 device 串时按规则级回传展示; 否则回落到指令级 devices[]
 * (库里逐设备的状态, 与列表「N 台」同源), 最后才用 cmdStatus 兜底 ——
 * cmdStatus 往往只有一台设备的实时状态, 直接用会少显示设备。
 */
function ruleDeviceItems(
  row: ViewRow,
  r: Record<string, unknown>
): DetailItem[] {
  const own = pickRuleDeviceText(r);
  if (own) {
    return parseCmdStatus(own)
      .filter((d) => d.deviceIp)
      .map<DetailItem>((d) => ({
        label: "设备",
        labelCode: d.deviceIp,
        value: d.label,
        tag: getCmdStatusTag(d.code),
      }));
  }

  if (row.devices?.length) {
    return row.devices.map<DetailItem>((d) => {
      const text = d.statusText || d.status;
      const reason = (d.failReason || "").trim();
      // 抽屉会丢掉 value 为空的单元格, 所以状态文案兜底进 value;
      // 有失败原因时 value 换成原因, 状态仍用 tagLabel 展示
      return reason && reason !== text
        ? {
            label: d.code ? `设备 ${d.code}` : "设备",
            labelCode: d.ip || undefined,
            value: reason,
            tag: getCmdStatusTag(d.status),
            tagLabel: text,
          }
        : {
            label: d.code ? `设备 ${d.code}` : "设备",
            labelCode: d.ip || undefined,
            value: text,
            tag: getCmdStatusTag(d.status),
          };
    });
  }

  return parseCmdStatus(String(row.cmdStatus ?? ""))
    .filter((d) => d.deviceIp)
    .map<DetailItem>((d) => ({
      label: "设备",
      labelCode: d.deviceIp,
      value: d.label,
      tag: getCmdStatusTag(d.code),
    }));
}

/** 按规则: 接口 rules 一条一段, 段内先铺规则字段再挂设备下发状态 */
function ruleSections(
  row: ViewRow,
  rules: Record<string, unknown>[]
): DetailSection[] {
  // 规则没有自带设备串时, 回落到指令级设备集合(所有规则共用同一批设备),
  // 只在第一段完整铺开, 后续规则段用「同上」避免重复刷屏
  const rowWide = rules.some((r) => !pickRuleDeviceText(r))
    ? ruleDeviceItems(row, {})
    : [];
  let rowWideShown = false;

  return rules.map((r, i) => {
    const items = ruleItems(r);
    const own = pickRuleDeviceText(r);
    let devices: DetailItem[] = [];
    if (own) {
      devices = ruleDeviceItems(row, r);
    } else if (rowWide.length && !rowWideShown) {
      devices = rowWide;
      rowWideShown = true;
    } else if (rowWide.length) {
      devices = [{ label: "设备", value: `同上 · ${rowWide.length} 台` }];
    }
    if (devices.length) items.splice(Math.min(2, items.length), 0, ...devices);
    return {
      title: "规则信息",
      titleCode: r.ruleId ? `#${String(r.ruleId)}` : undefined,
      titleSuffix: rules.length > 1 ? `${i + 1} / ${rules.length}` : "",
      items,
    };
  });
}

/** 设备下挂的一条规则: index 是在本指令全部规则里的序号, 用于「规则 i / N」 */
interface DeviceRuleRef {
  text: string;
  code?: string;
  index: number;
  /** 规则级下发状态(接口逐规则回传设备时才有), 缺省沿用设备状态 */
  statusCode?: string;
  statusLabel?: string;
}

interface DeviceBucket {
  ip: string;
  /** 设备状态码与文案(1 待下发 / 2 生效中 / 3 下发失败 / 4 已失效) */
  code: string;
  label: string;
  /** 设备编号(接口 devices[] 才有, 如 EU-01) */
  name?: string;
  /** 下发失败原因 */
  failReason?: string;
  /** 状态是否来自逐规则回传(为真时状态挂在规则上, 设备段不再重复展示) */
  perRuleStatus?: boolean;
  rules: DeviceRuleRef[];
}

/** 按设备: 规则自带设备串时按规则归集, 否则用指令级 devices[] / cmdStatus 兜底 */
function deviceSections(
  row: ViewRow,
  rules: Record<string, unknown>[]
): DetailSection[] {
  const buckets = new Map<string, DeviceBucket>();
  const put = (key: string, init: () => DeviceBucket) => {
    const hit = buckets.get(key);
    if (hit) return hit;
    const made = init();
    buckets.set(key, made);
    return made;
  };
  const ruleOf = (
    r: Record<string, unknown>,
    index: number,
    status?: { code: string; label: string }
  ): DeviceRuleRef => ({
    text: ruleSummaryText(r),
    code: r.ruleId ? String(r.ruleId) : undefined,
    index,
    statusCode: status?.code,
    statusLabel: status?.label,
  });

  const ruleDevice = rules.map((r) => ({
    rule: r,
    devs: parseCmdStatus(pickRuleDeviceText(r)),
  }));
  const perRule = ruleDevice.some((x) => x.devs.length);

  if (perRule) {
    ruleDevice.forEach(({ rule, devs }, index) => {
      for (const d of devs) {
        const ip = d.deviceIp || "—";
        const bucket = put(ip, () => ({
          ip,
          code: d.code,
          label: d.label,
          perRuleStatus: true,
          rules: [],
        }));
        bucket.perRuleStatus = true;
        bucket.rules.push(ruleOf(rule, index, d));
      }
    });
  } else {
    const devs: DeviceBucket[] = row.devices?.length
      ? row.devices.map((d) => ({
          ip: d.ip || d.code,
          code: d.status,
          label: d.statusText,
          name: d.code,
          failReason: d.failReason || undefined,
          rules: [],
        }))
      : parseCmdStatus(String(row.cmdStatus ?? ""))
          .filter((d) => d.deviceIp)
          .map((d) => ({
            ip: d.deviceIp as string,
            code: d.code,
            label: d.label,
            rules: [],
          }));
    for (const d of devs) {
      const bucket = put(d.ip, () => d);
      rules.forEach((r, index) => bucket.rules.push(ruleOf(r, index)));
    }
  }

  if (!buckets.size) {
    return [
      {
        title: "设备",
        titleSuffix: "暂无关联设备",
        items: [
          {
            label: "下发情况",
            value: "该指令尚未下发到具体设备，暂无按设备的状态信息",
            span: 2,
          },
        ],
      },
    ];
  }

  return [...buckets.values()].map((b) => {
    const items: DetailItem[] = [{ label: "设备 IP", value: b.ip, code: true }];
    if (b.name && b.name !== b.ip) {
      items.push({ label: "设备编号", value: b.name, code: true });
    }
    if (!b.perRuleStatus && (b.label || b.code)) {
      items.push({
        label: "设备状态",
        value: b.label || b.code,
        tag: getCmdStatusTag(b.code),
      });
    }
    if (b.rules.length) {
      items.push({
        label: "关联规则数",
        value: `${b.rules.length} / ${rules.length}`,
      });
    }
    if (b.failReason && b.failReason !== b.label) {
      items.push({
        label: "失败原因",
        value: b.failReason,
        span: spanOf(b.failReason),
      });
    }
    for (const r of b.rules) {
      items.push({
        label: `规则 ${r.index + 1} / ${rules.length}`,
        labelCode: r.code,
        value: r.text,
        span: 2,
        tag: r.statusCode ? getCmdStatusTag(r.statusCode) : undefined,
        tagLabel: r.statusLabel || undefined,
      });
    }
    return {
      title: "设备",
      titleCode: b.ip,
      titleSuffix: b.rules.length ? `关联 ${b.rules.length} 条规则` : "",
      items,
    };
  });
}

const hasDeviceInfo = computed(() => {
  const row = detailRow.value;
  if (!row) return false;
  if (row.devices?.length) return true;
  if (
    detailRules.value.some((r: Record<string, unknown>) =>
      pickRuleDeviceText(r)
    )
  )
    return true;
  return parseCmdStatus(String(row.cmdStatus ?? "")).some((d) => d.deviceIp);
});

const detailSections = computed<DetailSection[]>(() => {
  const row = detailRow.value;
  if (!row) return [];
  // 代码表发布指令: rules 是代码项清单而不是规则, 不适用「按规则 / 按设备」视图
  if (strategy.value.key === "codelist") return codeListSections(row);
  const rules = detailRules.value;
  // 参考系统版式: 指令基本信息在上, 视图切换 + 规则/设备段居中, 其余分组下移
  const [head, ...tail] = baseSections(row);
  const sections: DetailSection[] = head ? [head] : [];
  if (rules.length) {
    sections.push({ title: "", items: [], slot: "view-switch" });
    sections.push(
      ...(detailView.value === "device"
        ? deviceSections(row, rules)
        : ruleSections(row, rules))
    );
  } else {
    sections.push(...deviceSections(row, rules));
  }
  sections.push(...tail);
  return sections;
});

/* ===== 操作列按钮的 hover 态（图标放大 + 变色） ===== */
const opHover = ref<{ rowId: string | null; type: string | null }>({
  rowId: null,
  type: null,
});

function handleOpEnter(rowId: string, type: string) {
  opHover.value = { rowId, type };
}

function handleOpLeave() {
  opHover.value = { rowId: null, type: null };
}

function isOpHovered(rowId: string, type: string) {
  return opHover.value.rowId === rowId && opHover.value.type === type;
}

function deviceTip(row: ViewRow) {
  if (!row.devices?.length) return "";
  return row.devices
    .map(
      (d) =>
        `${d.code} ${d.ip}：${d.statusText}${d.source === "cu" ? "（实时）" : ""}`
    )
    .join("\n");
}

/**
 * 「指令状态」列的值: 优先用后端 cmdStatus(与代码表发布指令同源),
 * 缺失时按逐设备状态拼成 `IP=状态` 串, 最后回落到行状态码。
 */
function cmdStatusOf(row: ViewRow) {
  const raw = String(row.cmdStatus ?? "").trim();
  if (raw) return raw;
  if (row.devices?.length) {
    const parts = row.devices
      .filter(
        (d) =>
          d.ip && d.status !== undefined && d.status !== null && d.status !== ""
      )
      .map((d) => `${d.ip}=${d.status}`);
    if (parts.length) return parts.join(",");
  }
  return String(row.status ?? "");
}

function colWidth(c: SpecCol) {
  if (c.k === "rules") return 116;
  if (c.k === "cmdStatus") return 200;
  if (c.k === "codeDetail") return 110;
  if (c.k === "codeCategories") return 240;
  if (c.mono) return 150;
  if (/说明|内容|备注|范围|文件/.test(c.n)) return 240;
  if (c.n === "生成时间" || c.n === "下发时间" || c.n === "创建时间")
    return 170;
  return 132;
}

/** 单元格文案：优先取伴随中文名字段，再按代码表翻译码值 */
function cellText(row: Record<string, unknown>, k: string, alt?: string) {
  if (alt) {
    const a = row[alt];
    if (a !== null && a !== undefined && a !== "") return String(a);
  }
  return display(row[k], k);
}

/** 胶囊标签只放中文名，码值留给检索条件用，单元格里不再重复「1：」 */
function tagText(row: Record<string, unknown>, k: string, alt?: string) {
  const v = row[k];
  if (v === null || v === undefined || v === "") return "—";
  return strategy.value.labels[k]?.[String(v)] ?? cellText(row, k, alt);
}

/**
 * 胶囊配色序号：按码值在码表中的顺序取色，再用列位置错开起点，
 * 这样同一列内不同取值颜色不同，相邻列也不会全是同一种颜色。
 */
function tagTone(row: Record<string, unknown>, k: string) {
  const v = row[k];
  const code = v === null || v === undefined ? "" : String(v);
  const valueIndex = Object.keys(strategy.value.labels[k] || {}).indexOf(code);
  const colIndex = displayCols.value.findIndex((c: SpecCol) => c.k === k);
  const offset = (valueIndex < 0 ? 0 : valueIndex) + Math.max(colIndex, 0);
  return offset % TAG_TONE_COUNT;
}

/** 枚举只展示名称，不再带「码值：」前缀；无代码表的字段按原值展示 */
function display(v: unknown, k?: string) {
  if (v === null || v === undefined || v === "") return "—";
  if (typeof v === "object") return JSON.stringify(v);
  const s = String(v);
  return (k ? strategy.value.labels[k]?.[s] : undefined) ?? s;
}

/** 规则字段只取中文名/原值，摘要里不带「码值：」前缀 */
function ruleFieldText(r: Record<string, unknown>, c: SpecCol) {
  if (c.alt) {
    const a = r[c.alt];
    if (a !== null && a !== undefined && a !== "") return String(a);
  }
  const v = r[c.k];
  if (v === null || v === undefined || v === "") return "";
  if (typeof v === "object") return JSON.stringify(v);
  const s = String(v);
  return strategy.value.labels[c.k]?.[s] ?? s;
}

/** 起止成对字段：源IP起/源IP止、起始值/结束值，合并成一条区间 */
function rangeLabelOf(a: string, b: string) {
  const na = a.replace(/起始|结束|起|止/g, "");
  const nb = b.replace(/起始|结束|起|止/g, "");
  if (na !== nb) return a;
  return na.length > 1 ? na : "内容范围";
}

/** 列表「规则」列：一条指令的 ruleList 逐条铺开，起止成对的字段合并成区间 */
function ruleCards(row: Record<string, unknown>): RuleSummaryCard[] {
  const rules = (row.rules || []) as Record<string, unknown>[];
  if (!rules.length) return [];
  return rules.map((r) => ({
    fields: ruleItems(r).map((it) => ({
      label: it.label,
      value: String(it.value ?? ""),
    })),
  }));
}

/** 检索条件容器宽度变化时重算列数，3 行装得下的项数随之变化 */
let formRO: ResizeObserver | null = null;

onMounted(async () => {
  stampTime();
  await loadDevices();
  initForm();
  connectToolbar();
  measureFormCols();
  if (formEl.value) {
    formRO = new ResizeObserver(() => measureFormCols());
    formRO.observe(formEl.value);
  }
  await triggerPair({ force: true });
});

onUnmounted(() => {
  formRO?.disconnect();
  formRO = null;
  // 页面卸载时取消仍在飞的概览统计与列表查询(传自定义 signal 后不再挂路由级取消)
  abortStat();
  abortPage();
});
</script>

<style scoped lang="scss">
.sq.view.show {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  padding-bottom: 0;

  /* ===== 顶部 ===== */
  .sq-top {
    display: flex;
    flex: 0 0 auto;
    flex-wrap: wrap;
    gap: 18px;
    align-items: flex-end;
    margin-bottom: 14px;
  }

  .sq-title {
    h2 {
      margin: 0;
      font-size: 17px;
      color: #edf3fa;
      letter-spacing: 1px;
    }

    p {
      margin: 5px 0 0;
      font-size: 11.5px;
      color: var(--txt3);
    }
  }

  .sq-toolbar {
    display: flex;
    gap: 10px;
    align-items: center;
    margin-left: auto;
  }

  .sq-lbl {
    font-size: 11.5px;
    color: var(--txt3);
  }

  .sq-scope {
    width: 198px;
  }

  .sq-stamp {
    font-size: 11px;
    font-variant-numeric: tabular-nums;
    color: var(--txt3);
  }

  /* ===== 双栏 ===== */
  .sq-grid {
    display: grid;
    position: relative;
    flex: 1 1 auto;
    grid-template-columns: clamp(320px, 23vw, 360px) minmax(0, 1fr);
    gap: 12px;
    align-items: stretch;
    min-height: 0;

    /* 固定列的毛玻璃是独立合成层（backdrop-filter），和 v-loading 蒙板不在同一帧就位，
       会先闪一下再被蒙板盖住；蒙板本身就是半透明黑玻璃，加载中不需要这层模糊。 */
    &.is-loading :deep(.vxe-table--fixed-left-wrapper),
    &.is-loading :deep(.vxe-table--fixed-right-wrapper) {
      backdrop-filter: none;
    }
  }

  /* ===== 左栏：策略概览 ===== */
  .sq-rail {
    display: flex;
    flex-direction: column;
    align-self: stretch;
    width: auto;
    min-width: 0;
    min-height: 0;
    margin-bottom: 0;
    overflow: hidden;
  }

  .sq-meters {
    display: grid;
    flex: 0 0 auto;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
    padding: 12px 14px 6px;
  }

  .sq-meter {
    min-width: 0;
    padding: 9px 11px;
    background: linear-gradient(
      165deg,
      rgb(255 255 255 / 6%) 0%,
      rgb(255 255 255 / 2%) 50%,
      rgb(255 255 255 / 4%) 100%
    );
    border: 1px solid rgb(255 255 255 / 11%);
    border-radius: 12px;
    box-shadow:
      inset 0 1px 0 rgb(255 255 255 / 18%),
      inset 0 -1px 0 rgb(255 255 255 / 5%),
      0 10px 22px -22px rgb(0 0 0 / 90%);

    span {
      display: block;
      overflow: hidden;
      font-size: 10.5px;
      color: var(--txt3);
      text-overflow: ellipsis;
      letter-spacing: 0.4px;
      white-space: nowrap;
    }

    b {
      display: block;
      max-width: 100%;
      margin-top: 3px;
      overflow: hidden;
      font-size: 17px;
      font-variant-numeric: tabular-nums;
      line-height: 1.25;
      color: #fff;
      text-overflow: ellipsis;
      white-space: nowrap;

      /* 位数越多字号越小，避免撑破卡片 */
      &.is-sm {
        font-size: 14px;
        letter-spacing: -0.2px;
      }

      &.is-xs {
        font-size: 12px;
        letter-spacing: -0.3px;
      }
    }

    &.is-ok b {
      color: var(--green);
    }

    &.is-bad b {
      color: var(--red);
    }

    &.is-rate b {
      color: var(--cyan);
    }

    &.is-rate.lv-mid b {
      color: var(--yellow);
    }

    &.is-rate.lv-lo b {
      color: var(--red);
    }
  }

  .sq-list {
    display: flex;
    flex: 1 1 auto;
    flex-direction: column;
    gap: 6px;
    min-height: 0;
    padding: 8px 10px 4px;
    overflow: hidden auto;
  }

  .sq-item {
    position: relative;
    flex: 0 0 auto;
    width: 100%;
    padding: 9px 11px 8px;
    font: inherit;
    color: inherit;
    text-align: left;
    appearance: none;
    cursor: pointer;
    background: linear-gradient(
      165deg,
      rgb(255 255 255 / 5%) 0%,
      rgb(255 255 255 / 1.5%) 55%,
      rgb(255 255 255 / 3.5%) 100%
    );
    border: 1px solid rgb(255 255 255 / 9%);
    border-radius: 12px;
    box-shadow: inset 0 1px 0 rgb(255 255 255 / 13%);
    transition:
      background 0.18s,
      border-color 0.18s,
      box-shadow 0.18s;

    &:hover {
      background: linear-gradient(
        165deg,
        rgb(255 255 255 / 9%) 0%,
        rgb(255 255 255 / 3%) 55%,
        rgb(255 255 255 / 5.5%) 100%
      );
      border-color: rgb(255 255 255 / 17%);
      box-shadow: inset 0 1px 0 rgb(255 255 255 / 22%);
    }

    &.on {
      background: linear-gradient(
        165deg,
        rgb(255 255 255 / 17%) 0%,
        rgb(255 255 255 / 5.5%) 52%,
        rgb(255 255 255 / 10%) 100%
      );
      border-color: rgb(255 255 255 / 32%);
      box-shadow:
        inset 0 1px 0 rgb(255 255 255 / 36%),
        inset 0 -1px 0 rgb(255 255 255 / 8%),
        0 12px 26px -22px rgb(0 0 0 / 90%);

      &::after {
        position: absolute;
        top: 9px;
        bottom: 9px;
        left: 0;
        width: 2px;
        content: "";
        background: linear-gradient(180deg, #fff, #9fe8dc);
        border-radius: 0 2px 2px 0;
        box-shadow: 0 0 8px rgb(120 226 205 / 50%);
      }
    }

    &.lv-hi .pct {
      color: var(--cyan);
    }

    &.lv-mid .pct {
      color: var(--yellow);
    }

    &.lv-mid .sq-ibar .ok {
      background: linear-gradient(90deg, #ffe1ad, var(--yellow));
    }

    &.lv-lo .pct {
      color: var(--red);
    }

    &.lv-lo .sq-ibar .ok {
      background: linear-gradient(90deg, #ffc3c6, var(--red));
    }
  }

  .sq-row {
    display: flex;
    gap: 8px;
    align-items: center;
    min-width: 0;

    .no {
      flex: none;
      padding: 0 4px;
      font-size: 10px;
      font-variant-numeric: tabular-nums;
      line-height: 15px;
      color: var(--cyan);
      background: rgb(63 191 176 / 14%);
      border: 1px solid rgb(63 191 176 / 35%);
      border-radius: 4px;
    }

    .nm {
      flex: 1;
      min-width: 0;
      overflow: hidden;
      font-size: 12.5px;
      font-weight: 600;
      color: var(--txt);
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .pct {
      flex: none;
      font-size: 11px;
      font-variant-numeric: tabular-nums;
      color: var(--txt2);
      white-space: nowrap;
    }

    &.sub {
      flex-wrap: wrap;
      gap: 1px 10px;
      margin-top: 5px;
      font-size: 10.5px;
      color: var(--txt3);

      span {
        flex: none;
        max-width: 100%;
        overflow: hidden;
        font-variant-numeric: tabular-nums;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    }
  }

  .sq-ibar {
    display: flex;
    height: 3px;
    margin-top: 6px;
    overflow: hidden;
    background: rgb(255 255 255 / 6%);
    border-radius: 2px;

    i {
      display: block;
      height: 100%;
    }

    .ok {
      background: linear-gradient(90deg, #a6f0e3, var(--cyan));
    }

    .bad {
      background: var(--red);
    }
  }

  .sq-rail-foot {
    flex: 0 0 auto;
    padding: 8px 14px 10px;
    overflow: hidden;
    font-size: 10.5px;
    color: var(--txt3);
    text-overflow: ellipsis;
    letter-spacing: 0.3px;
    white-space: nowrap;
  }

  /* ===== 右栏 ===== */
  .sq-main {
    display: flex;
    flex-direction: column;
    gap: 14px;
    min-width: 0;
    min-height: 0;

    > .panel {
      margin-bottom: 0;
    }

    > .panel:not(.sq-result) {
      flex: 0 0 auto;
    }
  }

  .sq-result {
    display: flex;
    flex: 1 1 auto;
    flex-direction: column;
    min-height: 0;

    > .panel-head {
      flex: 0 0 auto;

      /* 列设置按钮自带 32px 高度，收窄上下内边距，使表头与其它面板保持同高 */
      padding-top: 5px;
      padding-bottom: 5px;
    }
  }

  .sq-chip {
    padding: 1px 8px;
    font-size: 11.5px;
    font-weight: 500;
    color: var(--cyan);
    background: rgb(77 227 198 / 12%);
    border: 1px solid rgb(77 227 198 / 38%);
    border-radius: 20px;
    box-shadow: inset 0 1px 0 rgb(255 255 255 / 22%);

    b {
      font-variant-numeric: tabular-nums;
    }
  }

  .sq-query {
    display: flex;
    flex: 0 0 auto;
    flex-direction: column;
  }

  .sq-query .panel-head .right {
    display: flex;
    gap: 10px;
    align-items: center;
  }

  .sq-cnt {
    font-size: 11px;
    color: var(--txt3);

    b {
      margin: 0 2px;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      color: var(--blue);
    }
  }

  .sq-more {
    display: inline-flex;
    gap: 3px;
    align-items: center;
    padding: 0;
    font-family: inherit;
    font-size: 11.5px;
    color: var(--cyan);
    cursor: pointer;
    background: none;
    border: 0;

    i {
      font-size: 12px;
      font-style: normal;
    }

    .sq-more-n {
      min-width: 15px;
      padding: 0 4px;
      font-size: 10px;
      font-weight: 600;
      line-height: 15px;
      text-align: center;
      background: rgb(77 227 198 / 18%);
      border-radius: 20px;
    }

    &:hover {
      color: #a9dcd4;
    }
  }

  .sq-btn.el-button {
    height: 27px;
    padding: 0 15px;
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.02em;
    border-radius: 8px;
    transition:
      color 0.2s ease,
      background 0.2s ease,
      border-color 0.2s ease,
      box-shadow 0.2s ease,
      transform 0.2s ease;
  }

  .sq-btn.el-button--primary {
    color: #06201c;
    text-shadow: 0 1px 0 rgb(255 255 255 / 60%);
    background:
      linear-gradient(180deg, rgb(255 255 255 / 62%), rgb(255 255 255 / 0%) 58%)
        no-repeat,
      linear-gradient(160deg, #f6fffd 0%, #d8f4ed 48%, #b7e8dd 100%);
    border: 1px solid rgb(255 255 255 / 60%);
    box-shadow:
      inset 0 1px 0 rgb(255 255 255 / 92%),
      inset 0 -1px 0 rgb(0 0 0 / 7%),
      0 8px 20px -12px rgb(120 226 205 / 80%);

    &:hover,
    &:focus {
      color: #06201c;
      background:
        linear-gradient(
            180deg,
            rgb(255 255 255 / 75%),
            rgb(255 255 255 / 0%) 58%
          )
          no-repeat,
        linear-gradient(160deg, #fff 0%, #e4faf5 48%, #c4f0e7 100%);
      border-color: rgb(255 255 255 / 78%);
      box-shadow:
        inset 0 1px 0 rgb(255 255 255 / 95%),
        inset 0 -1px 0 rgb(0 0 0 / 6%),
        0 10px 24px -10px rgb(120 226 205 / 95%);
      transform: translateY(-1px);
    }

    &:active {
      box-shadow:
        inset 0 1px 0 rgb(255 255 255 / 80%),
        inset 0 1px 3px rgb(0 0 0 / 12%),
        0 6px 16px -12px rgb(120 226 205 / 70%);
      transform: translateY(0);
    }
  }

  .sq-btn.el-button:not(.el-button--primary) {
    color: var(--txt2);
    background: linear-gradient(
      180deg,
      rgb(255 255 255 / 9%),
      rgb(255 255 255 / 4%)
    );
    border: 1px solid rgb(255 255 255 / 14%);
    box-shadow:
      inset 0 1px 0 rgb(255 255 255 / 22%),
      0 8px 18px -18px rgb(0 0 0 / 90%);

    &:hover {
      color: #fff;
      background: linear-gradient(
        180deg,
        rgb(255 255 255 / 16%),
        rgb(255 255 255 / 8%)
      );
      border-color: rgb(255 255 255 / 26%);
      box-shadow:
        inset 0 1px 0 rgb(255 255 255 / 32%),
        0 10px 20px -16px rgb(0 0 0 / 90%);
    }
  }

  .sq-subtabs {
    display: flex;
    gap: 6px;
    padding: 10px 16px 0;
  }

  .sq-subtab {
    padding: 3px 12px;
    font: inherit;
    font-size: 12.5px;
    color: var(--txt2);
    cursor: pointer;
    background: rgb(255 255 255 / 5%);
    border: 1px solid rgb(255 255 255 / 12%);
    border-radius: 20px;
    transition: all 0.15s;

    &:hover {
      color: var(--txt1);
      border-color: rgb(255 255 255 / 24%);
    }

    &.on {
      color: #fff;
      background: rgb(77 227 198 / 16%);
      border-color: rgb(77 227 198 / 45%);
      box-shadow: inset 0 1px 0 rgb(255 255 255 / 22%);
    }
  }

  .sq-form {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
    gap: 10px 14px;
    padding: 12px 16px 14px;
  }

  .qf {
    display: flex;
    flex-direction: column;
    gap: 5px;
    min-width: 0;
  }

  .qf-n {
    overflow: hidden;
    font-size: 11px;
    line-height: 1.3;
    color: var(--txt3);
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  /* Element Plus 给 el-date-editor 写死了 220px; 且日期选择器根节点不继承父级 scoped 标识,
     用 :deep 下钻才能覆盖, 保证与输入框/下拉同宽 */
  .qf-in,
  .qf :deep(.el-date-editor) {
    width: 100%;
    min-width: 0;
    max-width: 100%;
  }

  /* datetimerange 有起止两个完整时间，压缩内边距/分隔符把空间留给输入框 */
  .qf :deep(.el-date-editor.el-input__wrapper) {
    padding: 0 6px;
  }

  .qf :deep(.el-date-editor .el-range__icon) {
    margin-right: 0;
  }

  .qf :deep(.el-date-editor .el-range-input) {
    font-size: 12.5px;
  }

  .qf :deep(.el-date-editor .el-range-separator) {
    flex: 0 0 12px;
    width: 12px;
    padding: 0;
    font-size: 12px;
  }

  .qf :deep(.el-date-editor .el-range-input::placeholder) {
    color: rgb(238 246 255 / 55%);
  }

  .sq-vxe-toolbar {
    display: flex;
    flex: 0 0 auto;
    align-items: center;

    /* 与标题、共 N 条同排，靠右贴齐；vxe 自带 min-height: 42px 会撑高表头，这里对齐按钮高度 */
    height: 32px;
    min-height: 0;
    margin-left: auto;
    padding: 0;
    background: transparent;
    border: 0;

    /* vxe 按钮区为空容器，仍是 flex 子项，去掉其占位 */
    :deep(.vxe-buttons--wrapper),
    :deep(.vxe-tools--wrapper) {
      display: none;
    }
  }

  /* 列表区（表格 + 分页）：loading 蒙板挂在 .sq-grid 上，这里只负责纵向布局 */
  .sq-body {
    display: flex;
    flex: 1 1 auto;
    flex-direction: column;
    min-height: 0;
  }

  .sq-table {
    flex: 1 1 auto;
    min-height: 0;
    padding: 6px 12px 0;
  }

  .sq-pager {
    flex: 0 0 auto;
    height: auto;
    padding: 0 12px 8px;
    margin-top: 0;

    :deep(.pagination) {
      padding: 4px 0 0;
    }

    :deep(.el-pagination) {
      --el-pagination-font-size: 12px;
      --el-pagination-border-radius: 8px;
      --el-pagination-bg-color: transparent;
      --el-pagination-text-color: var(--txt2);
      --el-pagination-hover-color: #fff;
      --el-pagination-button-disabled-color: var(--txt3);

      column-gap: 6px;
      color: var(--txt3);
      background: transparent;
    }

    :deep(.el-pagination__total),
    :deep(.el-pagination__jump) {
      font-size: 11.5px;
      color: var(--txt3);
    }

    /* 每页条数 / 跳页输入：暗玻璃小控件 */
    :deep(.el-pagination__sizes .el-select__wrapper),
    :deep(.el-pagination__jump .el-input__wrapper) {
      min-height: 27px;
      padding: 0 8px;
      color: var(--txt2);
      background: linear-gradient(
        180deg,
        rgb(255 255 255 / 8%),
        rgb(255 255 255 / 4%)
      );
      border-radius: 8px;
      box-shadow:
        inset 0 0 0 1px rgb(255 255 255 / 11%),
        inset 0 1px 0 rgb(255 255 255 / 18%);
      transition:
        background 0.2s ease,
        box-shadow 0.2s ease;

      &:hover {
        background: linear-gradient(
          180deg,
          rgb(255 255 255 / 13%),
          rgb(255 255 255 / 7%)
        );
        box-shadow:
          inset 0 0 0 1px rgb(255 255 255 / 18%),
          inset 0 1px 0 rgb(255 255 255 / 26%);
      }
    }

    :deep(.el-pagination__jump .el-input) {
      height: 27px;
    }

    :deep(.el-pagination__sizes .el-select__selected-item),
    :deep(.el-pagination__sizes .el-select__placeholder),
    :deep(.el-pagination__jump .el-input__inner) {
      font-size: 11.5px;
      color: var(--txt2);
    }

    /* 页码 / 上下页：统一玻璃小块 */
    :deep(.el-pager li),
    :deep(.btn-prev),
    :deep(.btn-next) {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 28px;
      height: 27px;
      padding: 0 6px;
      margin: 0 2px;
      font-size: 12px;
      font-weight: 500;
      font-variant-numeric: tabular-nums;
      color: var(--txt2) !important;
      background: linear-gradient(
        180deg,
        rgb(255 255 255 / 8%),
        rgb(255 255 255 / 3%)
      ) !important;
      border-radius: 8px !important;
      box-shadow:
        inset 0 0 0 1px rgb(255 255 255 / 11%),
        inset 0 1px 0 rgb(255 255 255 / 20%),
        0 8px 18px -18px rgb(0 0 0 / 90%);
      transition:
        color 0.2s ease,
        background 0.2s ease,
        box-shadow 0.2s ease,
        transform 0.2s ease;
    }

    :deep(.el-pager li:hover),
    :deep(.btn-prev:not(:disabled):hover),
    :deep(.btn-next:not(:disabled):hover) {
      color: #fff !important;
      background: linear-gradient(
        180deg,
        rgb(255 255 255 / 16%),
        rgb(255 255 255 / 8%)
      ) !important;
      box-shadow:
        inset 0 0 0 1px rgb(255 255 255 / 24%),
        inset 0 1px 0 rgb(255 255 255 / 30%),
        0 10px 20px -16px rgb(0 0 0 / 90%);
      transform: translateY(-1px);
    }

    /* 当前页：亮白玻璃 + 暗色字 */
    :deep(.el-pagination.is-background .el-pager li.is-active),
    :deep(.el-pagination.is-background .el-pager li.is-active:hover) {
      font-weight: 700;
      color: #07201b !important;
      background-color: transparent !important;
      background-image: linear-gradient(
          180deg,
          rgb(255 255 255 / 70%),
          rgb(255 255 255 / 0%) 60%
        ),
        linear-gradient(160deg, #f5fffd 0%, #d5f3ec 50%, #b4e5da 100%) !important;
      background-repeat: no-repeat;
      box-shadow:
        inset 0 0 0 1px rgb(255 255 255 / 65%),
        inset 0 1px 0 rgb(255 255 255 / 95%),
        inset 0 -1px 0 rgb(0 0 0 / 6%),
        0 8px 18px -12px rgb(120 226 205 / 85%);
      transform: none;
    }

    :deep(.btn-prev:disabled),
    :deep(.btn-next:disabled),
    :deep(.btn-prev.is-disabled),
    :deep(.btn-next.is-disabled) {
      color: var(--txt3) !important;
      background: rgb(255 255 255 / 3%) !important;
      box-shadow: inset 0 0 0 1px rgb(255 255 255 / 7%);
      opacity: 0.5;
    }
  }

  .ok-txt {
    color: var(--green);
  }

  .bad-txt {
    color: var(--red);
  }

  .muted {
    color: var(--txt3);
  }

  /* ===== 结果表 ===== */
  .dv {
    font-size: 12px;
    font-weight: 600;
    color: var(--cyan);
  }

  .mono {
    font-family: Consolas, Menlo, Monaco, monospace;
    font-size: 11.5px;
    color: #b6c7d8;
  }

  /* 枚举列（码表 ≤ 5 项）的取值标签：按码值顺序轮换配色，便于一眼区分 */
  .tg {
    display: inline-block;
    padding: 1px 8px;
    font-size: 11px;
    line-height: 18px;
    color: var(--cyan);
    background: rgb(77 227 198 / 10%);
    border: 1px solid rgb(77 227 198 / 28%);
    border-radius: 20px;

    &.tg--1 {
      color: var(--blue);
      background: rgb(127 169 255 / 12%);
      border-color: rgb(127 169 255 / 32%);
    }

    &.tg--2 {
      color: var(--purple);
      background: rgb(169 155 255 / 12%);
      border-color: rgb(169 155 255 / 32%);
    }

    &.tg--3 {
      color: var(--yellow);
      background: rgb(255 199 107 / 12%);
      border-color: rgb(255 199 107 / 34%);
    }
  }

  /* ===== 操作列 ===== */
  .sq-op-hover {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    transition: all 0.2s ease;

    &:hover {
      background: rgb(255 255 255 / 12%);
      border-radius: 50%;
    }
  }

  /* ===== vxe-table 深色适配 ===== */
  .sq-vxe {
    font-family: inherit;
    font-size: 12.5px;
    color: var(--txt);
    background: transparent;

    --vxe-ui-font-color: #e6ecf4;
    --vxe-ui-font-primary-color: #3fbfb0;
    --vxe-ui-layout-background-color: transparent;
    --vxe-ui-table-header-background-color: rgb(111 156 232 / 16%);
    --vxe-ui-table-header-font-color: #a4b3c6;
    --vxe-ui-table-border-color: rgb(126 148 176 / 24%);
    --vxe-ui-table-row-hover-background-color: rgb(111 156 232 / 12%);
    --vxe-ui-table-row-current-background-color: rgb(111 156 232 / 18%);
    --vxe-ui-table-row-striped-background-color: rgb(255 255 255 / 1.4%);
    --vxe-ui-table-column-hover-background-color: rgb(111 156 232 / 14%);
    --vxe-ui-table-cell-placeholder-color: #6b7889;

    :deep(.vxe-table--header-wrapper) {
      background: rgb(111 156 232 / 16%);
    }

    :deep(.vxe-header--column) {
      font-weight: 600;
    }

    :deep(.vxe-cell--placeholder) {
      color: var(--txt3);
    }

    :deep(.col-mono) {
      font-family: Consolas, Menlo, Monaco, monospace;
    }
  }
}

/* ===== 详情抽屉: 按规则 / 按设备 分段切换 (对齐参考系统) ===== */
.detail-view {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
  margin-bottom: 12px;

  &__seg {
    display: inline-flex;
    gap: 2px;
    padding: 2px;
    background: rgb(255 255 255 / 6%);
    border: 1px solid rgb(255 255 255 / 12%);
    border-radius: 8px;
  }

  &__seg-btn {
    min-width: 64px;
    height: 26px;
    padding: 0 12px;
    font-size: 12.5px;
    color: var(--el-text-color-regular);
    cursor: pointer;
    background: transparent;
    border: none;
    border-radius: 6px;
    transition:
      color 0.18s ease,
      background 0.18s ease,
      box-shadow 0.18s ease;

    &:hover {
      color: var(--cyan-soft, #9fe8dc);
    }

    &.is-on {
      font-weight: 600;
      color: var(--cyan-soft, #9fe8dc);
      background: rgb(255 255 255 / 16%);
      box-shadow: inset 0 1px 0 rgb(255 255 255 / 20%);
    }
  }

  &__hint {
    display: inline-flex;
    gap: 4px;
    align-items: center;
    padding: 2px 8px;
    font-size: 11.8px;
    color: var(--el-text-color-secondary);
    background: rgb(255 255 255 / 5%);
    border: 1px solid rgb(255 255 255 / 10%);
    border-radius: 10px;
  }
}
</style>

<style lang="scss">
.sq-warn {
  color: #ffc76b !important;
  background: rgb(255 199 107 / 10%) !important;
  border-color: rgb(255 199 107 / 45%) !important;
}
</style>
