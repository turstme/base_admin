<!--
  列表中的「代码表明细」单元格
  ------------------------------------------------------------
  单元格里只放「查看」, 悬浮展开的浮层用的是详情抽屉里同一套表格排版
  (CodeTableList), 而不是原始 JSON 树 —— 两处看到的字段与列宽完全一致。
-->
<template>
  <span v-if="!groups.length" class="code-tb-cell__empty">-</span>

  <el-popover
    v-else
    placement="top-start"
    :width="width"
    trigger="hover"
    :show-after="120"
    :hide-after="60"
    :fallback-placements="[
      'bottom-start',
      'top-start',
      'bottom-end',
      'top-end',
      'right-start',
      'left-start',
    ]"
    popper-class="code-tb-cell__pop"
  >
    <template #reference>
      <span class="code-tb-cell__trigger">查看</span>
    </template>

    <div class="code-tb-cell__body">
      <div class="code-tb-cell__head">
        <span class="code-tb-cell__title">代码表明细</span>
        <span class="code-tb-cell__meta">
          {{ groups.length }} 个分类 / {{ itemCount }} 项
        </span>
      </div>
      <div class="code-tb-cell__scroll">
        <CodeTableList :groups="groups" />
      </div>
    </div>
  </el-popover>
</template>

<script setup lang="ts">
import { computed } from "vue";
import CodeTableList from "./CodeTableList.vue";
import type { CodeListCategoryGroup } from "../code-list";

defineOptions({
  name: "CodeTableCell",
});

const props = withDefaults(
  defineProps<{
    /** 按分类分组的代码表条目 */
    groups?: CodeListCategoryGroup[] | null;
    /** 浮层宽度 */
    width?: number;
  }>(),
  {
    groups: () => [],
    width: 720,
  }
);

const groups = computed(() => props.groups || []);
const itemCount = computed(() =>
  groups.value.reduce((total, group) => total + group.items.length, 0)
);
</script>

<style scoped lang="scss">
.code-tb-cell__empty {
  color: var(--el-text-color-placeholder);
}

.code-tb-cell__trigger {
  font-size: 12.5px;
  color: var(--el-color-primary);
  cursor: pointer;
  user-select: none;

  &:hover {
    text-decoration: underline;
  }
}
</style>

<style lang="scss">
/* 浮层 teleport 到 body, 样式不能写 scoped; 用 popper-class 做命名空间 */
.code-tb-cell__pop {
  max-width: 92vw;
  padding: 8px 10px 10px;

  .code-tb-cell__head {
    display: flex;
    gap: 8px;
    align-items: center;
    justify-content: space-between;
    padding-bottom: 6px;
    margin-bottom: 8px;
    border-bottom: 1px solid var(--el-border-color-lighter);
  }

  .code-tb-cell__title {
    font-size: 12px;
    font-weight: 600;
    color: var(--el-text-color-regular);
  }

  .code-tb-cell__meta {
    font-size: 11.5px;
    color: var(--el-text-color-secondary);
  }

  /*
    代码表可能多达 27 张, 必须限高: 浮层若高过视口可用空间, popper 会把它顶到屏幕外
    (出现负的 top), 无论向上还是向下翻转都放不下。42vh + 标题 ≈ 50vh,
    保证定位于触发元素上方或下方时都还有空间。
  */
  .code-tb-cell__scroll {
    max-height: 42vh;
    overflow: auto;
  }
}
</style>
