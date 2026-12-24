<template>
  <el-tag :style="tagStyle" class="app-tag">
    <span class="app-tag__inner">
      <span v-if="size === 'small'" class="app-tag__dot" />
      <span class="app-tag__label">{{ label }}</span>
    </span>
  </el-tag>
</template>

<script setup lang="ts">
/**
 * 标签组件
 *
 * 表格内(size=small)不再铺满色块, 改为「语义色圆点 + 常规文字」:
 * 一屏几十个标签时色块会互相抢注意力, 圆点既能表达语义又不干扰阅读;
 * 文字统一用正文色, 也顺带解决了浅色系(如 success 的青色)对比度不足的问题。
 * 卡片/详情(default)仍保留浅色底胶囊样式。
 */
const props = defineProps({
  label: {
    type: String,
    default: "",
  },
  type: {
    type: String,
    default: "primary",
    validator: (value: string) => {
      return ["primary", "info", "success", "warning", "danger"].includes(
        value
      );
    },
  },
  // 尺寸：default 用于卡片/详情，small 用于表格单元格
  size: {
    type: String,
    default: "default",
    validator: (value: string) => ["default", "small"].includes(value),
  },
});

// 语义色来源：全部跟随主题变量，主题换色后标签自动跟随
const TAG_TONES: Record<string, string> = {
  primary: "var(--btn-color-primary, #2c43ff)",
  // 主题里的 info 是 #BDC3C9 浅灰, 圆点用它在白底上几乎看不见, 取常规中性灰
  info: "#909399",
  success: "var(--el-color-success, #67c23a)",
  warning: "var(--el-color-warning, #e6a23c)",
  danger: "var(--el-color-danger, #f56c6c)",
};

const tagStyle = computed(() => {
  const tone = TAG_TONES[props.type] ?? TAG_TONES.info!;
  const toneVar = { "--app-tag-tone": tone };

  if (props.size === "small") {
    return {
      ...toneVar,
      // 高度/字号/行高/颜色全部继承单元格, 保证与同行其它文字完全对齐、字号一致
      height: "auto",
      padding: "0",
      fontSize: "inherit",
      fontWeight: "inherit",
      lineHeight: "inherit",
      color: "inherit",
      background: "transparent",
      border: "none",
      boxShadow: "none",
      verticalAlign: "baseline",
    };
  }

  return {
    ...toneVar,
    height: "28px",
    padding: "0 12px",
    fontSize: "13px",
    fontWeight: "500",
    lineHeight: "28px",
    color: `color-mix(in srgb, ${tone} 55%, #000)`,
    background: `color-mix(in srgb, ${tone} 8%, #fff)`,
    border: "1px solid color-mix(in srgb, ${tone} 18%, #fff)",
    borderRadius: "6px",
  };
});
</script>

<style scoped lang="scss">
.app-tag {
  &__inner {
    display: inline-flex;
    gap: 6px;
    align-items: center;
  }

  &__dot {
    flex: none;
    width: 6px;
    height: 6px;

    /* 直接用主题语义色, 保持色相纯正、彼此易区分 */
    background: var(--app-tag-tone);
    border-radius: 50%;
  }

  &__label {
    white-space: nowrap;
  }
}
</style>
