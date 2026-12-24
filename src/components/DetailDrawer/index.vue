<template>
  <AppDrawer
    v-model="visible"
    :title="title"
    :badge="badge"
    :meta="meta"
    :tip="tip"
    :size="size"
  >
    <template v-if="tabs.length > 1" #tabs>
      <button
        v-for="tab in tabs"
        :key="tab.key"
        type="button"
        class="detail-tab"
        :class="{ 'is-on': activeTab === tab.key }"
        @click="activeTab = tab.key"
      >
        {{ tab.label }}
      </button>
    </template>

    <template v-if="activeTab === 'detail'">
      <div
        v-for="(section, index) in renderedSections"
        :key="`${section.title}-${index}`"
        class="detail-sec"
      >
        <slot v-if="section.slot" :name="section.slot" />
        <h4 v-if="section.title" class="detail-sec__title">
          {{ section.title }}
          <code v-if="section.titleCode" class="detail-sec__code">
            {{ section.titleCode }}
          </code>
          <span v-if="section.titleSuffix" class="detail-sec__suffix">
            {{ section.titleSuffix }}
          </span>
        </h4>
        <div v-if="section.items.length" class="detail-sec__grid">
          <div
            v-for="(item, itemIndex) in section.items"
            :key="`${item.label}-${itemIndex}`"
            class="detail-cell"
            :class="{ 'is-full': item.span === 2 }"
          >
            <span class="detail-cell__label">
              {{ item.label }}
              <code v-if="item.labelCode" class="detail-code-pill">
                {{ item.labelCode }}
              </code>
            </span>
            <span
              class="detail-cell__value"
              :class="{
                'is-long': isLong(item.value),
                'is-code': item.code,
                'has-tag': item.tag,
              }"
            >
              <template v-if="item.tag">
                <Tag
                  v-if="tagVariant === 'dot'"
                  :label="item.tagLabel || String(display(item.value))"
                  :type="item.tag"
                  size="small"
                />
                <span
                  v-else
                  class="detail-tag"
                  :class="`detail-tag--${item.tag}`"
                >
                  {{ item.tagLabel || display(item.value) }}
                </span>
                <span v-if="item.tagLabel" class="detail-cell__text">
                  {{ display(item.value) }}
                </span>
              </template>
              <template v-else>{{ display(item.value) }}</template>
            </span>
          </div>
        </div>
      </div>

      <el-empty v-if="!renderedSections.length" description="暂无详情数据" />
    </template>

    <template v-else-if="activeTab === 'spec' && spec">
      <h4 class="detail-sec__title">{{ spec.title }}</h4>
      <div class="detail-spec">
        <table class="spec-tb">
          <thead>
            <tr>
              <th>#</th>
              <th>节点</th>
              <th>字段名称</th>
              <th>必填</th>
              <th>类型</th>
              <th>长度</th>
              <th>说明</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(row, index) in spec.rows"
              :key="`${row[1]}-${index}`"
              :class="{ 'is-sub': isSubNode(row[1]) }"
            >
              <td class="mono">{{ row[0] }}</td>
              <td class="node">{{ row[1] }}</td>
              <td>{{ row[2] }}</td>
              <td class="req">
                <b v-if="row[3] === '必填'">必填</b>
                <span v-else>选填</span>
              </td>
              <td>{{ row[4] }}</td>
              <td class="mono">{{ row[5] }}</td>
              <td class="desc">{{ row[6] }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="detail-note">
        列表与表单字段均按接口返回裁剪，未增删业务字段。
      </p>
    </template>

    <template v-else-if="activeTab === 'raw'">
      <div v-if="rawXmlText" class="detail-raw">
        <div class="detail-raw__head">
          <h4 class="detail-sec__title">{{ rawTitle }}</h4>
          <CopyButton :text="rawXmlText" />
        </div>
        <div v-if="rawJsonView !== null" class="detail-code">
          <vue-json-pretty
            :data="rawJsonView"
            :deep="4"
            :show-length="true"
            :show-icon="true"
            :show-line="true"
          />
        </div>
        <pre v-else class="detail-raw__code">{{ rawXmlView }}</pre>
      </div>

      <div v-if="ruleJsonText" class="detail-raw">
        <div class="detail-raw__head">
          <h4 class="detail-sec__title">ruleJson · 规则 JSON</h4>
          <CopyButton :text="ruleJsonText" />
        </div>
        <div class="detail-code">
          <vue-json-pretty
            v-if="ruleJsonView"
            :data="ruleJsonView"
            :deep="4"
            :show-length="true"
            :show-icon="true"
            :show-line="true"
          />
          <pre v-else class="detail-raw__code is-plain">{{ ruleJsonText }}</pre>
        </div>
      </div>

      <el-empty
        v-if="!rawXmlText && !ruleJsonText"
        :description="`后端未返回 ${rawFieldName} / ruleJson`"
        :image-size="60"
      />

      <p class="detail-note">报文与规则均为后端接口原样返回，不做本地拼接。</p>
    </template>

    <template #footer>
      <el-button type="primary" @click="visible = false">关 闭</el-button>
    </template>
  </AppDrawer>
</template>

<script lang="ts">
export interface DetailItem {
  /** 字段中文名 */
  label: string;
  /** 字段值(空值统一显示为 "-") */
  value?: string | number | null;
  /** 跨列数, 默认 1(长文本传 2) */
  span?: number;
  /** 字段名后附的等宽标识(设备 IP 等), 用强调样式渲染 */
  labelCode?: string;
  /** 值是否按标识样式渲染(规则ID 等纯编码字段) */
  code?: boolean;
  /** 值的语义标签形态(状态类字段), 传入后值以标签渲染 */
  tag?: TagTone;
  /** 标签文案, 缺省取 value; 传入时标签在前、value 文案在后并排展示 */
  tagLabel?: string;
}

/** 语义标签色调, 与 components/Tag 的 type 取值一致 */
export type TagTone = "primary" | "info" | "success" | "warning" | "danger";

export interface DetailSection {
  /** 业务分组标题 */
  title: string;
  /** 分组内的字段 */
  items: DetailItem[];
  /** 标题后的等宽标识(规则ID / 设备IP 等), 与标题文字区分展示 */
  titleCode?: string;
  /** 标题末尾的序号或计量文案, 如 "1 / 3" */
  titleSuffix?: string;
  /**
   * 该段渲染前的自定义插槽名
   *
   * 用于把页面自己的控件(如视图切换器)精确插到某两段之间,
   * 该段只提供位置时 items 传空数组即可。
   */
  slot?: string;
}
</script>

<script setup lang="ts" name="DetailDrawer">
/**
 * 右侧抽屉形式的「详情」
 *
 * 与 DetailDialog(弹框) 的区别: 详情按规范里的业务分组(协议头 / 规则 / 处置动作 ...)分段展示,
 * 每段用两列键值卡片铺开, 只在指令管理这类字段多、需要分组的页面使用。
 */
import VueJsonPretty from "vue-json-pretty";
import "vue-json-pretty/lib/styles.css";
import AppDrawer from "@/components/AppDrawer/index.vue";
import CopyButton from "@/components/CopyButton/index.vue";
import Tag from "@/components/Tag/index.vue";
import type { DrawerMetaItem } from "@/components/AppDrawer/index.vue";
import type { CommandSpec } from "@/constant/commandSpec";
import { formatXml, parseJson } from "@/utils/codeView";

type DetailTabKey = "detail" | "spec" | "raw";

const props = withDefaults(
  defineProps<{
    /** 抽屉标题 */
    title?: string;
    /** 标题右侧的规范出处徽标 */
    badge?: string;
    /** 标题下方的元信息标签 */
    meta?: DrawerMetaItem[];
    /** 底部左侧的辅助说明 */
    tip?: string;
    /** 抽屉宽度 */
    size?: string;
    /** 分组详情 */
    sections?: DetailSection[];
    /** 规范字段清单, 传入后展示「规范字段清单」页签 */
    spec?: CommandSpec | null;
    /** 后端返回的原始报文(rawXml / houseJson ...), 不传则该段不展示 */
    rawXml?: string;
    /** 报文原文字段名, 默认 rawXml; 如 9.4.1.18 基础信息指令后端返回的是 houseJson */
    rawField?: string;
    /** 后端返回的规则 JSON 原文(ruleJson), 不传则该段不展示 */
    ruleJson?: string;
    /**
     * 状态标签形态
     * - pill: 浅底胶囊(缺省), 一种状态一个固定色, 与大屏列表的状态标签一致
     * - dot: 语义色圆点 + 正文色文字(旧版样式, 保留可用)
     */
    tagVariant?: "dot" | "pill";
  }>(),
  {
    title: "详情",
    badge: "",
    meta: () => [],
    tip: "",
    size: "760px",
    sections: () => [],
    spec: null,
    rawXml: "",
    rawField: "rawXml",
    ruleJson: "",
    tagVariant: "pill",
  }
);

const visible = defineModel<boolean>({ default: false });

const activeTab = ref<DetailTabKey>("detail");

const isEmpty = (value?: string | number | null) =>
  value === "" || value === null || value === undefined;

const display = (value?: string | number | null) =>
  isEmpty(value) ? "-" : value;

const isLong = (value?: string | number | null) =>
  !isEmpty(value) && String(value).length > 46;

/** 子节点(带 "." 的路径)在规范表里缩进展示 */
const isSubNode = (node: string) => node.includes(".");

const tabs = computed(() => {
  const list: { key: DetailTabKey; label: string }[] = [
    { key: "detail", label: "业务详情" },
  ];
  if (props.spec) list.push({ key: "spec", label: "字段清单" });
  if (props.spec) {
    list.push({ key: "raw", label: "报文原文" });
  }
  return list;
});

/** 后端报文与 ruleJson 都按原样展示, 不做任何拼接或脱敏 */
const rawXmlText = computed(() => String(props.rawXml || "").trim());
const ruleJsonText = computed(() => String(props.ruleJson || "").trim());

const rawFieldName = computed(() => props.rawField || "rawXml");

/** 报文原文并非都是 XML(基础信息指令返回 houseJson), 能解析成 JSON 时按 JSON 树展示 */
const rawJsonView = computed<unknown>(() => parseJson(rawXmlText.value));

const rawTitle = computed(() => {
  const name = rawFieldName.value;
  if (rawJsonView.value !== null) return `${name} · JSON 报文`;
  return `${name} · XML 报文${props.spec ? ` · 根节点 ${props.spec.node}` : ""}`;
});

/** 后端 XML 报文常为单行, 这里只重排标签之间的空白做缩进, 不改动标签与属性 */
const rawXmlView = computed(() => formatXml(rawXmlText.value));

/** ruleJson 能解析时用树形展示, 解析失败回退为原文, 避免把报错数据藏起来 */
const ruleJsonView = computed<unknown>(() => parseJson(ruleJsonText.value));

/** 分组内没有有效字段时整段不渲染, 避免出现空标题; 仅提供插槽位置的段保留 */
const renderedSections = computed<DetailSection[]>(() =>
  props.sections
    .map((section: DetailSection) => ({
      ...section,
      items: section.items.filter((item: DetailItem) => !isEmpty(item.value)),
    }))
    .filter(
      (section: DetailSection) =>
        section.items.length > 0 || Boolean(section.slot)
    )
);

// 每次打开都回到「业务详情」, 避免沿用上一条记录停留的页签
watch(visible, (val: boolean) => {
  if (val) activeTab.value = "detail";
});
</script>

<style scoped lang="scss">
.detail-tab {
  padding: 8px 13px;
  margin-bottom: -1px;
  font-size: 12.5px;
  color: var(--el-text-color-secondary);
  cursor: pointer;
  background: transparent;
  border: none;
  border-bottom: 2px solid transparent;
  transition:
    color 0.2s,
    border-color 0.2s;

  &:hover {
    color: var(--el-color-primary);
  }

  &.is-on {
    font-weight: 600;
    color: var(--el-color-primary);
    border-bottom-color: var(--el-color-primary);
  }
}

.detail-sec {
  margin-bottom: 18px;

  &:last-child {
    margin-bottom: 0;
  }
}

.detail-sec__title {
  display: flex;
  gap: 7px;
  align-items: center;
  margin: 0 0 8px;
  font-size: 12px;
  font-weight: 600;
  color: var(--el-text-color-regular);
  letter-spacing: 0.5px;

  &::before {
    width: 3px;
    height: 11px;
    content: "";
    background: var(--el-color-primary);
    border-radius: 2px;
  }
}

/* 规则ID / 设备IP 等标识: 等宽 + 主色描边, 与周围中文拉开层次 */
.detail-sec__code,
.detail-code-pill,
.detail-cell__value.is-code {
  display: inline-block;
  padding: 1px 7px;
  font-family: var(--el-font-family-mono, monospace);
  font-size: 12px;
  font-weight: 600;
  color: var(--el-color-primary);
  letter-spacing: 0.2px;
  background: color-mix(in srgb, var(--el-color-primary) 9%, transparent);
  border: 1px solid color-mix(in srgb, var(--el-color-primary) 30%, transparent);
  border-radius: 4px;
}

.detail-cell__label .detail-code-pill {
  margin-left: 4px;
  font-size: 11.5px;
}

.detail-sec__suffix {
  font-size: 11.5px;
  font-weight: 500;
  color: var(--el-text-color-secondary);
  letter-spacing: 0;
}

.detail-sec__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  overflow: hidden;
  background: var(--el-bg-color-overlay);
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 8px;
}

.detail-cell {
  display: flex;
  gap: 12px;
  justify-content: space-between;
  padding: 8px 12px;
  font-size: 12px;
  border-bottom: 1px solid var(--el-border-color-lighter);

  &.is-full {
    grid-column: 1 / -1;
  }

  &:nth-last-child(1) {
    border-bottom: none;
  }
}

.detail-cell__label {
  flex: 0 0 auto;
  color: var(--el-text-color-secondary);
  white-space: nowrap;
}

.detail-cell__value {
  font-family: var(--el-font-family-mono, monospace);
  font-size: 11.6px;
  color: var(--el-text-color-primary);
  text-align: right;
  word-break: break-all;

  &.is-long {
    font-family: inherit;
    font-size: 12px;
    line-height: 1.6;
    white-space: pre-wrap;
  }
}

/* 值里带状态标签: 行内 flex, 标签不换行, 文案跟在后面 */
.detail-cell__value.has-tag {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 4px 8px;
  align-items: center;
  justify-content: flex-end;
}

.detail-cell__text {
  min-width: 0;
  word-break: break-word;
}

/*
 * 胶囊形态的状态标签(tagVariant = "pill")
 * 一种状态一个固定色: 待下发(黄) / 生效中·成功(绿) / 失败·危险(红) / 其余(灰)
 *
 * 抽屉 teleport 到 body, 会同时用于大屏(暗色)与默认(浅色)两套主题:
 * - 大屏主题下 --green/--yellow/--red/--blue 由 body.screen-mode / .screen-root 提供;
 * - 其它主题下回退到 Element 的语义色;
 * - 浅色主题下文字色掺入 --el-text-color-primary, 保证浅底上有足够对比度。
 */
.detail-tag {
  --dt-tone: var(--el-color-info, #909399);

  display: inline-block;
  padding: 1px 8px;
  font-size: 11px;
  line-height: 18px;
  color: color-mix(in srgb, var(--dt-tone) 62%, var(--el-text-color-primary));
  background: color-mix(in srgb, var(--dt-tone) 12%, transparent);
  border: 1px solid color-mix(in srgb, var(--dt-tone) 32%, transparent);
  border-radius: 20px;

  &--primary {
    --dt-tone: var(--btn-color-primary, var(--el-color-primary));
  }

  &--success {
    --dt-tone: var(--green, var(--el-color-success));
  }

  &--warning {
    --dt-tone: var(--yellow, var(--el-color-warning));
  }

  &--danger {
    --dt-tone: var(--red, var(--el-color-danger));
  }
}

/* 大屏暗色主题: Element 文本色是近白, 混色会把色相冲淡, 直接用语义色本身,
   保证抽屉里的胶囊与列表里的状态标签颜色完全一致 */
body.screen-mode .detail-tag {
  color: var(--dt-tone);
}

/* 整行长文本(报文正文 / 文件列表)左对齐铺满, 短值仍靠右与两列布局对齐 */
.detail-cell.is-full .detail-cell__value {
  flex: 1 1 auto;
  min-width: 0;

  &.is-long {
    text-align: left;
  }

  &.has-tag {
    justify-content: flex-start;
  }
}

.detail-spec {
  overflow: auto;
  background: var(--el-bg-color-overlay);
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 8px;
}

.spec-tb {
  width: 100%;
  font-size: 11.8px;
  border-collapse: collapse;

  th {
    position: sticky;
    top: 0;
    z-index: 2;
    padding: 8px 9px;
    font-size: 11px;
    font-weight: 600;
    color: #3d5b78;
    text-align: left;
    white-space: nowrap;
    background: #f3f8fd;
    border-bottom: 1px solid var(--el-border-color-lighter);
  }

  td {
    padding: 7px 9px;
    line-height: 1.5;
    vertical-align: top;
    border-bottom: 1px solid var(--el-border-color-lighter);
  }

  tr:last-child td {
    border-bottom: none;
  }

  tr.is-sub td:nth-child(2) {
    padding-left: 20px;
  }

  td.mono {
    font-family: var(--el-font-family-mono, monospace);
  }

  td.node {
    font-family: var(--el-font-family-mono, monospace);
    font-size: 11px;
    color: #1a5fa8;
    white-space: nowrap;
  }

  td.req {
    white-space: nowrap;

    b {
      font-weight: 600;
      color: #c25e00;
    }

    span {
      color: var(--el-text-color-placeholder);
    }
  }

  td.desc {
    min-width: 200px;
    color: var(--el-text-color-secondary);
    white-space: normal;
  }
}

.detail-raw {
  margin-bottom: 18px;

  &:last-of-type {
    margin-bottom: 0;
  }
}

.detail-raw__head {
  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: space-between;

  .detail-sec__title {
    margin-bottom: 8px;
  }
}

.detail-raw__code {
  max-height: 340px;
  padding: 10px 12px;
  margin: 0;
  overflow: auto;
  font-family: var(--el-font-family-mono, monospace);
  font-size: 11.8px;
  line-height: 1.75;
  color: var(--el-text-color-primary);
  white-space: pre;
  background: var(--el-bg-color-overlay);
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 8px;

  &.is-plain {
    padding: 0;
    word-break: break-all;
    white-space: pre-wrap;
    border: none;
    border-radius: 0;
  }
}

.detail-code {
  padding: 4px 10px;
  overflow: auto;
  background: var(--el-bg-color-overlay);
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 8px;

  :deep(.vjs-tree) {
    font-family: var(--el-font-family-mono, monospace);
    font-size: 11.8px;
    line-height: 1.8;
  }

  :deep(.vjs-tree-node:hover) {
    background-color: var(--el-fill-color-light);
  }

  :deep(.vjs-value-string) {
    color: #1a7f4b;
  }

  :deep(.vjs-key) {
    color: #1a5fa8;
  }
}

.detail-note {
  margin: 8px 0 0;
  font-size: 11px;
  line-height: 1.7;
  color: var(--el-text-color-placeholder);
}
</style>
