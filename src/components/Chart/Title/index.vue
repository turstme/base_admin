<template>
  <div ref="rootRef" class="chart-fit-title chart_title">
    <span
      ref="textRef"
      class="chart-fit-title__text"
      :class="{ 'is-clamped': clamped }"
      :style="{ fontSize: `${fontSize}px` }"
    >
      {{ text }}
    </span>
  </div>
</template>

<script setup lang="ts" name="ChartFitTitle">
/**
 * 图表卡片标题(自适应字号)
 *
 * 强制单行显示: 文字变长 / 容器变窄时**收小字号**, 而不是换行折成两行。
 *
 * 为什么不能只靠 CSS: 同一排的卡片宽度相同, 标题字数却不一样
 * (如「标准VPN协议识别准确率排名」13 字 vs「违规跨境行为的取证固证完备度排名」16 字)。
 * 用 `font-size: clamp(...vw...)` 只能按视口统一缩放, 字多的那张仍会折行 →
 * 该卡片头部被撑高, 与同排其它卡片不齐(图表区高度 / 缩放比例也跟着不一致)。
 *
 * 算法: 文字宽度随字号线性变化, 所以用「当前宽度 ÷ 当前字号」求出每 1px 字号
 * 占多少宽度, 再用「可用宽度 ÷ k」直接算出刚好铺满所需的字号, 夹在
 * [minFontSize, maxFontSize] 之间。收敛后稳定, 不会来回抖动。
 */
const props = withDefaults(
  defineProps<{
    text: string;
    /** 字号上限(px) */
    maxFontSize?: number;
    /** 字号下限(px) */
    minFontSize?: number;
  }>(),
  { maxFontSize: 16, minFontSize: 11 }
);

const rootRef = ref<HTMLElement>();
const textRef = ref<HTMLElement>();
const fontSize = ref(props.maxFontSize);
// 字号已压到下限(仍放不下): 交给 CSS 做省略号截断
const clamped = ref(false);

let resizeObserver: ResizeObserver | null = null;

// 按可用宽度算出合适的字号(单行铺满, 不换行)
const fitFontSize = () => {
  const root = rootRef.value;
  const textEl = textRef.value;
  if (!root || !textEl) return;

  const available = root.clientWidth;
  const currentWidth = textEl.getBoundingClientRect().width;
  if (!available || !currentWidth) return;

  // 每 1px 字号对应的文字宽度
  const widthPerFontSize = currentWidth / fontSize.value;
  const ideal = available / widthPerFontSize;
  const next = Math.min(
    props.maxFontSize,
    Math.max(props.minFontSize, Math.floor(ideal * 100) / 100)
  );
  // 同值时赋同值不会触发更新, 天然防抖
  fontSize.value = next;
  clamped.value = next <= props.minFontSize;
};

onMounted(() => {
  fitFontSize();
  if (rootRef.value && typeof ResizeObserver !== "undefined") {
    resizeObserver = new ResizeObserver(fitFontSize);
    resizeObserver.observe(rootRef.value);
  }
});

onBeforeUnmount(() => {
  resizeObserver?.disconnect();
  resizeObserver = null;
});

// 标题变了要重新量(字号已是最小值时宽度变化不会触发 root 尺寸变化)
watch(
  () => props.text,
  () => {
    fontSize.value = props.maxFontSize;
    clamped.value = false;
    nextTick(fitFontSize);
  }
);
</script>

<style scoped lang="scss">
.chart-fit-title {
  display: flex;
  // 作为 el-card__header 里 flex 容器的子项: 占满剩余宽度, 且允许被压缩
  flex: 1 1 auto;
  align-items: center;
  min-width: 0;
  // 固定高度: 字号是按各自文字长度算出来的, 不固定高度的话
  // 各卡片头部高度会差几 px, 同排卡片的图表区高度就不一致了
  height: 22px;
  // 字号已到下限仍放不下时截断, 不让它溢出/换行
  overflow: hidden;
}

.chart-fit-title__text {
  // flex: none 很关键: 否则 flex 子项默认 flex-shrink:1 会被容器压窄,
  // 量到的宽度就变成了「容器宽度」而不是文字真实宽度, 字号算不出来。
  flex: none;
  // 字号由 JS 内联控制, 这里只保留字重(继承 .chart_title 的全套样式)
  font-weight: 700;
  line-height: 1.2;
  white-space: nowrap;
}

// 字号已到下限、确实放不下时才允许被压窄 → 由 CSS 打省略号
// (文字放得下时 text-overflow 不会画省略号, 所以放宽条件没有副作用)
.chart-fit-title__text.is-clamped {
  flex: 0 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
