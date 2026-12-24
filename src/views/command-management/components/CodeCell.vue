<!-- 列表中的报文/JSON 单元格: 只显示「查看」, 悬浮按详情同样的排版展开 -->
<template>
  <span v-if="!text" class="code-cell__empty">-</span>

  <el-popover
    v-else
    placement="top-start"
    :width="width"
    trigger="hover"
    :show-after="120"
    :hide-after="60"
    popper-class="code-cell__pop"
  >
    <template #reference>
      <span class="code-cell__trigger">查看</span>
    </template>

    <div class="code-cell__body">
      <div class="code-cell__head">
        <span class="code-cell__title">{{ title }}</span>
        <CopyButton :text="text" />
      </div>

      <pre v-if="!isJson || !jsonView" class="code-cell__code">{{
        prettyText
      }}</pre>
      <div v-else class="code-cell__tree">
        <vue-json-pretty
          :data="jsonView"
          :deep="3"
          :show-length="true"
          :show-icon="true"
          :show-line="true"
        />
      </div>
    </div>
  </el-popover>
</template>

<script setup lang="ts">
import VueJsonPretty from "vue-json-pretty";
import "vue-json-pretty/lib/styles.css";
import CopyButton from "@/components/CopyButton/index.vue";
import { formatJson, formatXml, parseJson } from "@/utils/codeView";

defineOptions({
  name: "CodeCell",
});

const props = withDefaults(
  defineProps<{
    /** 单元格原始值, 一般为 rawXml 或 ruleJson */
    value?: string | null;
    /** 内容类型, xml 走标签缩进, json 走树形 */
    type?: "xml" | "json";
    /** 悬浮层标题 */
    title?: string;
    /** 悬浮层宽度 */
    width?: number;
  }>(),
  {
    value: "",
    type: "xml",
    title: "报文原文",
    width: 680,
  }
);

const text = computed(() => String(props.value ?? "").trim());
const isJson = computed(() => props.type === "json");
const prettyText = computed(() =>
  isJson.value ? formatJson(text.value) : formatXml(text.value)
);
const jsonView = computed<unknown>(() =>
  isJson.value ? parseJson(text.value) : null
);
</script>

<style scoped lang="scss">
.code-cell__empty {
  color: var(--el-text-color-placeholder);
}

.code-cell__trigger {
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
.code-cell__pop {
  max-width: 92vw;
  padding: 8px 10px 10px;

  .code-cell__head {
    display: flex;
    gap: 8px;
    align-items: center;
    justify-content: space-between;
    padding-bottom: 6px;
    margin-bottom: 6px;
    border-bottom: 1px solid var(--el-border-color-lighter);
  }

  .code-cell__title {
    font-size: 12px;
    font-weight: 600;
    color: var(--el-text-color-regular);
  }

  .code-cell__code {
    max-height: 300px;
    padding: 8px 10px;
    margin: 0;
    overflow: auto;
    font-family: var(--el-font-family-mono, monospace);
    font-size: 11.8px;
    line-height: 1.75;
    color: var(--el-text-color-primary);
    white-space: pre;
    background: var(--el-bg-color-overlay);
    border: 1px solid var(--el-border-color-lighter);
    border-radius: 6px;
  }

  .code-cell__tree {
    max-height: 300px;
    padding: 6px 10px;
    overflow: auto;
    background: var(--el-bg-color-overlay);
    border: 1px solid var(--el-border-color-lighter);
    border-radius: 6px;

    .vjs-tree {
      font-family: var(--el-font-family-mono, monospace);
      font-size: 11.8px;
      line-height: 1.8;
    }

    .vjs-tree-node:hover {
      background-color: var(--el-fill-color-light);
    }

    .vjs-value-string {
      color: #1a7f4b;
    }

    .vjs-key {
      color: #1a5fa8;
    }
  }
}
</style>
