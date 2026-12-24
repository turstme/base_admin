<!-- 列表中的多项单元格: 展示「N 条」, 悬浮展开逐条明细(按字段或文本) -->
<template>
  <span v-if="!hasRule" class="rule-summary__empty">—</span>

  <el-popover
    v-else
    placement="top-start"
    :width="width"
    trigger="hover"
    :show-after="120"
    :hide-after="60"
    popper-class="rule-summary__pop"
  >
    <template #reference>
      <span class="rule-summary__trigger">{{ triggerText }}</span>
    </template>

    <div class="rule-summary__head">共 {{ count }} {{ unit }}</div>
    <!-- 结构化明细: 每条按字段铺开, 避免多项字段被拍平成一列 -->
    <ol v-if="cards.length" class="rule-summary__list rule-summary__list--card">
      <li v-for="(card, index) in cards" :key="index">
        <div class="rule-summary__no">{{ itemLabel }} {{ index + 1 }}</div>
        <dl class="rule-summary__fields">
          <template v-for="field in card.fields" :key="field.label">
            <dt>{{ field.label }}</dt>
            <dd>{{ field.value || "—" }}</dd>
          </template>
        </dl>
      </li>
    </ol>
    <!-- 文本摘要(流采等按报文特征拼接的规则) -->
    <ol v-else class="rule-summary__list">
      <li v-for="(text, index) in list" :key="index">
        <span class="rule-summary__no">{{ itemLabel }} {{ index + 1 }}</span>
        <span class="rule-summary__text">{{ text }}</span>
      </li>
    </ol>
  </el-popover>
</template>

<script setup lang="ts">
defineOptions({
  name: "RuleSummaryCell",
});

/** 规则单字段明细 */
export interface RuleSummaryField {
  label: string;
  value: string;
}

/** 单条规则的结构化明细(与文本摘要二选一) */
export interface RuleSummaryCard {
  fields: RuleSummaryField[];
}

const props = withDefaults(
  defineProps<{
    /** 规则条数 */
    count?: number;
    /** 逐条规则摘要(文本形式) */
    summaries?: string[];
    /** 逐条规则的结构化明细, 优先于文本摘要 */
    cards?: RuleSummaryCard[];
    /** 合并后的摘要(无逐条摘要时兜底展示) */
    summary?: string;
    /** 悬浮面板宽度 */
    width?: number;
    /** 条数单位, 列表显示为「N {unit}」 */
    unit?: string;
    /** 悬浮面板中每条的序号前缀, 显示为「{itemLabel} N」 */
    itemLabel?: string;
  }>(),
  {
    count: 0,
    summaries: () => [],
    cards: () => [],
    summary: "",
    width: 480,
    unit: "条规则",
    itemLabel: "规则",
  }
);

/** 结构化明细优先, 其次逐条摘要, 最后退回合并摘要作为唯一一条 */
const cards = computed<RuleSummaryCard[]>(() =>
  props.cards.filter((card) => card.fields?.length)
);

const list = computed<string[]>(() => {
  if (cards.value.length) return [];
  const items = props.summaries.filter(Boolean);
  if (items.length) return items;
  return props.summary && props.summary !== "—" ? [props.summary] : [];
});

const hasRule = computed(() => cards.value.length > 0 || list.value.length > 0);
const count = computed(() =>
  Math.max(props.count, cards.value.length, list.value.length)
);
/** 列表统一显示「N {unit}」, 明细走悬浮 */
const triggerText = computed(() => `${count.value} ${props.unit}`);
</script>

<style scoped lang="scss">
.rule-summary__empty {
  color: var(--el-text-color-placeholder);
}

.rule-summary__trigger {
  display: inline-block;
  max-width: 100%;
  overflow: hidden;
  font-size: 12.5px;
  color: var(--el-color-primary);
  text-overflow: ellipsis;
  white-space: nowrap;
  vertical-align: bottom;
  cursor: pointer;
  user-select: none;

  &:hover {
    text-decoration: underline;
  }
}
</style>

<style lang="scss">
.rule-summary__pop {
  max-width: 92vw;
  padding: 8px 10px 10px;

  .rule-summary__head {
    padding-bottom: 6px;
    margin-bottom: 6px;
    font-size: 12px;
    font-weight: 600;
    color: var(--el-text-color-regular);
    border-bottom: 1px solid var(--el-border-color-lighter);
  }

  .rule-summary__list {
    max-height: 300px;
    padding: 0;
    margin: 0;
    overflow: auto;
    list-style: none;

    li {
      display: flex;
      gap: 8px;
      align-items: flex-start;
      padding: 4px 0;

      & + li {
        border-top: 1px dashed var(--el-border-color-lighter);
      }
    }
  }

  /* 结构化明细: 每条规则一块, 字段左名右值 */
  .rule-summary__list--card {
    max-height: 420px;

    li {
      display: block;
      padding: 6px 0;
    }
  }

  .rule-summary__fields {
    display: grid;
    grid-template-columns: 84px minmax(0, 1fr);
    gap: 2px 8px;
    margin: 4px 0 0;

    dt {
      font-size: 12px;
      line-height: 18px;
      color: var(--el-text-color-secondary);
    }

    dd {
      margin: 0;
      font-size: 12px;
      line-height: 18px;
      color: var(--el-text-color-primary);
      word-break: break-all;
    }
  }

  /* 序号: 文本摘要里做行首标记, 不加底色, 避免和多值标签抢视觉 */
  .rule-summary__no {
    flex-shrink: 0;
    font-size: 11.5px;
    font-variant-numeric: tabular-nums;
    line-height: 18px;
    color: var(--el-text-color-secondary);
  }

  /* 结构化明细里序号当小标题: 左侧细竖线 + 次级色文字 */
  .rule-summary__list--card .rule-summary__no {
    padding-left: 7px;
    margin-bottom: 2px;
    font-size: 12px;
    font-weight: 600;
    color: var(--el-text-color-regular);
    border-left: 2px solid var(--cyan, #4de3c6);
  }

  .rule-summary__text {
    font-size: 12px;
    line-height: 18px;
    color: var(--el-text-color-primary);
    word-break: break-all;
  }
}
</style>
