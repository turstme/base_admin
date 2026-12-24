<!--
  代码表明细: 每个代码表(分类)一张独立表格
  ------------------------------------------------------------
  详情抽屉与列表「代码表明细」悬浮层共用这一套渲染, 保证两处看到的排版一致。
  列的字段口径按接口规范固定(见 code-list.ts 的 codeItemColumns):
  codeId / mc / bz / sfyx, 服务内容(fwnr)在名称后多一列父类ID。
-->
<template>
  <div v-if="tables.length" class="code-tbs">
    <div v-for="group in tables" :key="group.key" class="code-tb-card">
      <div class="code-tb-card__head">
        <span class="code-tb-card__name">{{ group.label }}</span>
        <code class="code-tb-card__key">{{ group.key }}</code>
        <span class="code-tb-card__count">{{ group.items.length }} 项</span>
      </div>
      <table class="code-tb">
        <thead>
          <tr>
            <th
              v-for="col in group.columns"
              :key="col.key"
              :style="col.width ? { width: `${col.width}px` } : undefined"
            >
              {{ col.label }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in group.items" :key="index">
            <td
              v-for="col in group.columns"
              :key="col.key"
              :class="{ 'is-mono': col.mono, 'is-note': col.key === 'bz' }"
            >
              <span
                v-if="col.key === 'sfyx'"
                class="code-tb__state"
                :class="{ 'is-off': isCodeItemDisabled(item) }"
              >
                {{ isCodeItemDisabled(item) ? "停用" : "有效" }}
              </span>
              <template v-else>
                {{ toText(getCodeItemValue(item, col.key)) || "—" }}
              </template>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <span v-else class="code-tbs__empty">无代码表数据</span>
</template>

<script setup lang="ts">
import { computed } from "vue";
import {
  codeItemColumns,
  getCodeItemValue,
  isCodeItemDisabled,
} from "../code-list";
import type { CodeListCategoryGroup } from "../code-list";

defineOptions({
  name: "CodeTableList",
});

const props = withDefaults(
  defineProps<{
    /** 按分类分组的代码表条目 */
    groups?: CodeListCategoryGroup[] | null;
  }>(),
  {
    groups: () => [],
  }
);

const toText = (value: unknown): string =>
  value === undefined || value === null ? "" : String(value);

/** 每个代码表(分类)一张表, 列按接口规范固定(服务内容多一列父类ID) */
const tables = computed(() =>
  (props.groups || []).map((group) => ({
    ...group,
    columns: codeItemColumns(group.key, group.items),
  }))
);
</script>

<style scoped lang="scss">
.code-tbs {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.code-tbs__empty {
  font-size: 12.5px;
  color: var(--el-text-color-placeholder);
}

.code-tb-card {
  overflow: hidden;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 6px;
}

/* 代码表标题: 左侧青色竖线 + 文字(与列表行 hover 竖线、详情小标题同一套视觉语言) */
.code-tb-card__head {
  display: flex;
  gap: 8px;
  align-items: center;
  padding: 8px 10px;
  font-size: 12px;
  border-bottom: 1px solid var(--el-border-color-lighter);

  &::before {
    flex-shrink: 0;
    width: 3px;
    height: 12px;
    content: "";
    background: var(--cyan, #4de3c6);
    border-radius: 2px;
  }
}

.code-tb-card__name {
  font-size: 12.5px;
  font-weight: 600;
  letter-spacing: 0.3px;
  color: var(--el-text-color-primary);
}

.code-tb-card__key {
  padding: 0 5px;
  font-family: var(--el-font-family-mono, ui-monospace, monospace);
  font-size: 11px;
  color: var(--el-text-color-secondary);
  background: color-mix(in srgb, var(--el-color-primary) 9%, transparent);
  border-radius: 3px;
}

.code-tb-card__count {
  margin-left: auto;
  font-size: 11.5px;
  color: var(--el-text-color-secondary);
}

.code-tb {
  width: 100%;
  font-size: 13px;
  border-collapse: collapse;
  /* 固定布局 + 列宽来自 codeItemColumns: 各代码表同名列宽度一致, 上下排列时列边界对齐 */
  table-layout: fixed;

  th,
  td {
    padding: 6px 10px;
    text-align: left;
    border-bottom: 1px solid var(--el-border-color-lighter);
    /* 固定列宽下长串(如备注、编码)必须在单元格内换行, 否则会盖住相邻列 */
    overflow-wrap: anywhere;
  }

  /*
    表头必须明显区别于数据行:
    用「文字色 9%」而不是「背景色 55%」—— 背景色在深色主题下与抽屉底色几乎同色,
    叠上去看不出分层; 文字色是反相的(深色主题=白、浅色主题=黑), 两个主题都能拉开明度。
  */
  th {
    padding: 7px 10px;
    font-size: 11.5px;
    font-weight: 600;
    color: var(--el-text-color-primary);
    letter-spacing: 0.4px;
    white-space: nowrap;
    background: color-mix(
      in srgb,
      var(--el-text-color-primary) 9%,
      transparent
    );
    border-bottom: 1px solid
      color-mix(in srgb, var(--el-text-color-primary) 22%, transparent);
    backdrop-filter: blur(10px) saturate(160%);
    -webkit-backdrop-filter: blur(10px) saturate(160%);
  }

  tbody tr:last-child td {
    border-bottom: none;
  }

  td {
    color: var(--el-text-color-regular);
  }

  td.is-mono {
    font-family: var(--el-font-family-mono, ui-monospace, monospace);
    color: var(--el-text-color-primary);
  }

  td.is-note {
    color: var(--el-text-color-regular);
    word-break: break-word;
  }

  .code-tb__state {
    color: var(--el-color-success);
    white-space: nowrap;

    &.is-off {
      color: var(--el-text-color-placeholder);
    }
  }
}
</style>
