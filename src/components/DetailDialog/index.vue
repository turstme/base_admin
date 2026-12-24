<template>
  <el-dialog
    v-model="visible"
    :title="title"
    width="760px"
    append-to-body
    destroy-on-close
  >
    <el-descriptions :column="2" border>
      <el-descriptions-item
        v-for="item in items"
        :key="item.label"
        :label="item.label"
        :span="item.span ?? 1"
      >
        {{ isEmpty(item.value) ? "-" : item.value }}
      </el-descriptions-item>
    </el-descriptions>
    <template #footer>
      <el-button type="primary" @click="visible = false">关 闭</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts" name="DetailDialog">
/**
 * 通用「详情」弹框(仅展示, 不含表单)
 *
 * 演示版列表页的详情只是把行数据按字段罗列出来, 各页字段不同,
 * 用 items 传入 { label, value, span } 数组即可, 不必每页重复写 el-dialog。
 */
export interface DetailItem {
  /** 字段中文名 */
  label: string;
  /** 字段值(空值统一显示为 "-") */
  value?: string | number | null;
  /** 跨列数, 默认 1(长文本可传 2) */
  span?: number;
}

const props = withDefaults(
  defineProps<{
    /** 弹框标题 */
    title?: string;
    /** 详情项 */
    items?: DetailItem[];
  }>(),
  {
    title: "详情",
    items: () => [],
  }
);

const visible = defineModel<boolean>({ default: false });

const isEmpty = (value?: string | number | null) =>
  value === "" || value === null || value === undefined;
</script>
