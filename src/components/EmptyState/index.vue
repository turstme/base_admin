<template>
  <div class="app-empty" :class="{ 'is-compact': compact }">
    <svg class="app-empty__art" viewBox="0 0 160 120" aria-hidden="true">
      <ellipse class="art-shadow" cx="80" cy="101" rx="43" ry="6" />
      <circle class="art-halo" cx="80" cy="54" r="38" />
      <g transform="rotate(-6 80 56)">
        <rect class="art-card" x="50" y="27" width="60" height="57" rx="8" />
        <rect class="art-line" x="62" y="41" width="36" height="5" rx="2.5" />
        <rect class="art-line" x="62" y="53" width="25" height="5" rx="2.5" />
        <rect class="art-line" x="62" y="65" width="31" height="5" rx="2.5" />
      </g>
      <circle class="art-dot" cx="36" cy="46" r="3" />
      <circle class="art-dot" cx="126" cy="38" r="2.2" />
    </svg>
    <p class="app-empty__text">{{ description }}</p>
    <slot />
  </div>
</template>

<script setup lang="ts">
/**
 * 列表/表格空状态
 *
 * 插画用内联 SVG 而不是位图: 取色走 CSS 变量, 浅色页和深色大屏都不用另备素材, 缩放也不会糊。
 * 表格空行等窄空间传 compact 收紧留白。
 */
withDefaults(
  defineProps<{
    /** 空状态文案 */
    description?: string;
    /** 紧凑模式: 表格空行等窄空间用 */
    compact?: boolean;
  }>(),
  { description: "暂无数据", compact: false }
);
</script>

<style scoped lang="scss">
.app-empty {
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: center;
  justify-content: center;
  padding: 32px 0;

  &.is-compact {
    gap: 6px;
    padding: 16px 0;
  }

  &__art {
    width: 132px;
    height: auto;
    overflow: visible;
  }

  &.is-compact &__art {
    width: 96px;
  }

  &__text {
    margin: 0;
    font-size: 13px;
    line-height: 20px;
    color: var(--el-text-color-secondary);
  }

  &.is-compact &__text {
    font-size: 12.5px;
  }
}

.art-shadow {
  opacity: 0.5;
  fill: var(--el-fill-color-dark, #ebedf0);
}

.art-halo {
  fill: color-mix(in srgb, var(--el-color-primary, #2c43ff) 7%, transparent);
}

.art-card {
  fill: var(--el-bg-color, #fff);
  stroke: var(--el-border-color, #dcdfe6);
  stroke-width: 2;
}

.art-line {
  fill: var(--el-fill-color-dark, #ebedf0);
}

.art-dot {
  fill: color-mix(in srgb, var(--el-color-primary, #2c43ff) 30%, transparent);
}
</style>
