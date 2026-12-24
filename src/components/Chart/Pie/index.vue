<template>
  <div ref="rootRef" :style="{ height, width, position: 'relative' }">
    <div
      :id="id"
      :class="className"
      :style="{
        width: '100%',
        // 上下结构：图表区让出底部一行图例的高度
        height: stacked ? `calc(100% - ${STACK_LEGEND_HEIGHT}px)` : '100%',
        zIndex: 1,
      }"
    />
    <div
      :style="{
        position: 'absolute',
        backgroundSize: 'cover',
        ...bgStyle,
      }"
      class="bg-circle"
    >
      <span class="title">{{ props.title }}</span>
    </div>

    <!-- 上下结构：图表下方一行图例，放不下时左右翻页 -->
    <div v-if="stacked" class="pie-legend">
      <span
        v-if="canScrollLeft"
        class="pie-legend__arrow pie-legend__arrow--left"
        @click="scrollLegend(-1)"
      >
        ‹
      </span>
      <div
        ref="legendTrackRef"
        class="pie-legend__track"
        :class="{
          'is-fit': !canScrollLeft && !canScrollRight,
          'is-scrollable-left': canScrollLeft,
          'is-scrollable-right': canScrollRight,
        }"
        @scroll="updateLegendArrows"
      >
        <el-tooltip
          v-for="item in legendItems"
          :key="item.name"
          :content="`${item.name} ${item.percent}%`"
          placement="top"
        >
          <span class="pie-legend__item">
            <i class="pie-legend__dot" :style="{ background: item.color }" />
            <span class="pie-legend__name">{{ item.name }}</span>
            <span class="pie-legend__percent">{{ item.percent }}%</span>
          </span>
        </el-tooltip>
      </div>
      <span
        v-if="canScrollRight"
        class="pie-legend__arrow pie-legend__arrow--right"
        @click="scrollLegend(1)"
      >
        ›
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import * as echarts from "echarts";

const dataRange = ref(1);
const chart: Ref<echarts.ECharts | null> = ref(null);
import { EMBED_PIE_BG } from "@/assets/embedded";
const bgImgDefault = EMBED_PIE_BG;
// 16色配色：暖冷交替排列，前8位高区分度主色，绿色/青色统一后置，
// 确保少量数据时相邻颜色差异明显，且红绿不会过早同框
const FULL_COLORS = [
  "#FE524E", // 红
  "#4FA0F7", // 蓝（与红强对比）
  "#FAA63E", // 橙
  "#564FF7", // 紫
  "#F396FF", // 品红
  "#02C0FF", // 天蓝
  "#FF8E81", // 珊瑚
  "#8A85FA", // 薰衣草
  "#F57C5B", // 橙红
  "#62D3FF", // 浅蓝
  "#FFA8A5", // 浅粉
  "#6CFFEB", // 青
  "#84FFCC", // 浅绿
  "#8BFFDE", // 薄荷
  "#6FE7FF", // 浅青
  "#84FFA9", // 嫩绿
];

const props = defineProps({
  id: {
    type: String,
    default: Math.random().toString(),
  },
  className: {
    type: String,
    default: "",
  },
  title: {
    type: String,
    default: "",
  },
  width: {
    type: String,
    default: "100%",
  },
  height: {
    type: String,
    default: "100%",
  },
  data: {
    type: Array,
    default: () => [],
  },
  bgOptions: {
    type: Object,
    default: () => ({
      top: "50%",
      left: "75%",
      width: "200px",
      height: "200px",
      backgroundImage: `url(${bgImgDefault})`,
      transform: "translate(-50%, -50%)",
    }),
  },
  radiusScale: {
    type: Number,
    default: 1,
  },
});

const rootRef = ref<HTMLElement | null>(null);
// 容器实际尺寸(px)，用于推算饼图/图例的可用空间
const containerSize = ref({ width: 0, height: 0 });
// 设计基准尺寸：容器较小边等于此值时 scale=1（即当前默认外观）。
// 小于此值按比例缩小，大于此值按比例放大。可按实际容器调整。
const BASE_SIZE = 260;
// 背景圆的设计直径(px)，与 bgOptions 默认值保持一致
const BG_BASE_SIZE = 200;
// 上下结构时图例占用的高度(px)：一行图例 + 翻页按钮
const STACK_LEGEND_HEIGHT = 24;
// 图例图标宽度 + 图标与文字的间距(px)，用于估算图例总宽
const LEGEND_ICON_TOTAL = 16;
// 侧边布局的百分比列宽度(px)
const PERCENT_WIDTH = 46;
// 侧边布局要求：背景圆左边缘与图例右边缘至少保留的间距(px)
const SIDE_MIN_GAP = 12;
let resizeObserver: ResizeObserver | null = null;

/** bgOptions 合并默认值后的最终配置 */
const mergedBgOptions = computed<Record<string, any>>(() => ({
  ...props.bgOptions.bgDefault,
  ...props.bgOptions,
}));

/** 背景圆的设计直径(px)：bgOptions 未指定时取 BG_BASE_SIZE */
const bgBaseSize = computed(() => {
  const raw = mergedBgOptions.value.width;
  const num = typeof raw === "string" ? parseFloat(raw) : Number(raw);
  return Number.isFinite(num) && num > 0 ? num : BG_BASE_SIZE;
});

/**
 * 由「图形可用半径」推出缩放系数：
 * - designLimit：容器较小边等于设计基准时 scale=1（原行为，小屏缩小、大屏放大）
 * - fitLimit：背景圆直径不超过可用半径的 90%，避免贴边/压住图例
 */
const calcScale = (availRadius: number, width: number, height: number) => {
  const designLimit = Math.min(width, height) / BASE_SIZE;
  const fitLimit = Number.isFinite(availRadius)
    ? (availRadius * 0.9 * 2) / bgBaseSize.value
    : Number.POSITIVE_INFINITY;
  return Math.min(designLimit, fitLimit);
};

/**
 * 侧边布局下饼图/背景圆的可用半径：
 * 圆心固定在 75% 宽、50% 高处，因此取圆心到右边与到上下的较小值。
 */
const sideAvailRadius = computed(() => {
  const { width, height } = containerSize.value;
  if (!width || !height) return Number.POSITIVE_INFINITY;
  return Math.min(width * 0.25, height * 0.5);
});

/**
 * 图例名称列宽度（侧边布局）：随容器宽度收缩，
 * 使右侧百分比列整体左移，避免与环形图重叠。
 */
const legendNameWidth = computed(() => {
  const w = containerSize.value.width;
  if (!w) return 64;
  return Math.round(Math.min(120, Math.max(64, w * 0.26)));
});

/**
 * 是否改用「上图表 + 下方一行图例」的上下结构：
 * 侧边布局下背景圆左边缘会压到图例的百分比列时，说明这个尺寸放不下。
 */
const stacked = computed(() => {
  const { width, height } = containerSize.value;
  if (!width || !height) return false;
  const bgRadius =
    (bgBaseSize.value / 2) *
    calcScale(sideAvailRadius.value, width, height) *
    props.radiusScale;
  const bgLeft = width * 0.75 - bgRadius;
  const legendRight =
    width * 0.02 + LEGEND_ICON_TOTAL + legendNameWidth.value + PERCENT_WIDTH;
  return bgLeft - legendRight < SIDE_MIN_GAP;
});

/** 上下结构下图表区域的高度(px)：容器高度扣掉图例行 */
const stackChartHeight = computed(() =>
  Math.max(0, containerSize.value.height - STACK_LEGEND_HEIGHT)
);

/** 图形可用半径：按当前布局取圆心到最近边的较小值 */
const availRadius = computed(() => {
  const { width, height } = containerSize.value;
  if (!width || !height) return Number.POSITIVE_INFINITY;
  if (stacked.value) {
    return Math.min(width * 0.5, stackChartHeight.value * 0.5);
  }
  return sideAvailRadius.value;
});

/** 饼图与背景圆共用的缩放系数 */
const chartScale = computed(() => {
  const { width, height } = containerSize.value;
  if (!width || !height) return 1;
  return calcScale(availRadius.value, width, height) * props.radiusScale;
});

/** 背景样式：随容器等比缩放 */
const bgStyle = computed(() => {
  const merged = mergedBgOptions.value;
  const scaleBg = (val: unknown) => {
    if (typeof val === "string") {
      const m = val.match(/^([\d.]+)px$/);
      if (m) return `${parseFloat(m[1]) * chartScale.value}px`;
    }
    return val;
  };
  const style: Record<string, any> = {
    ...merged,
    width: scaleBg(merged.width),
    height: scaleBg(merged.height),
    fontSize: scaleBg(merged.fontSize ?? "12px"),
  };
  // 上下结构：图形水平居中，垂直居中于「减掉图例行」的图表区
  if (stacked.value) {
    style.left = "50%";
    style.top = `${stackChartHeight.value / 2}px`;
  }
  return style;
});

/** 容器尺寸变化：以固定设计基准换算缩放比例，小屏自动缩小 */
const handleContainerResize = (entries: ResizeObserverEntry[]) => {
  const entry = entries[0];
  if (!entry) return;
  const { width, height } = entry.contentRect;
  containerSize.value = { width, height };
  chart.value?.resize();
  updateLegendArrows();
};

/** 上下结构的图例数据（名称 + 占比 + 与扇区一致的颜色） */
const legendItems = computed(() => {
  const list = (props.data || []) as Array<{ name: string; value: number }>;
  const total = list.reduce((sum, d) => sum + (d.value || 0), 0);
  return list.map((d, i) => ({
    name: d.name,
    percent: total > 0 ? (((d.value || 0) / total) * 100).toFixed(1) : "0.0",
    color: FULL_COLORS[i % FULL_COLORS.length],
  }));
});

const legendTrackRef = ref<HTMLElement | null>(null);
const canScrollLeft = ref(false);
const canScrollRight = ref(false);

/** 同步翻页按钮的可用状态 */
const updateLegendArrows = () => {
  const el = legendTrackRef.value;
  if (!el) {
    canScrollLeft.value = false;
    canScrollRight.value = false;
    return;
  }
  canScrollLeft.value = el.scrollLeft > 1;
  canScrollRight.value = el.scrollLeft + el.clientWidth < el.scrollWidth - 1;
};

/** 图例左右翻页（按一屏宽度滚动） */
const scrollLegend = (direction: number) => {
  const el = legendTrackRef.value;
  if (!el) return;
  el.scrollBy({ left: direction * el.clientWidth * 0.9, behavior: "smooth" });
};

// 结构与图例内容变化后重新计算翻页状态
watch([stacked, legendItems], () => {
  nextTick(updateLegendArrows);
});

// 监听daterange， 不为空则请求数据
watch(
  () => props.data,
  () => {
    if (props.data) {
      console.log(props.data);
      loadData();
    }
  }
);

// 布局方式变化后图表区高度会变，需要重设图表并按新尺寸 resize
watch(stacked, () => {
  if (props.data && chart.value) {
    setChartOptions(props.data);
  }
  nextTick(() => {
    chart.value?.resize();
    updateLegendArrows();
  });
});

// 缩放比例/图例宽度变化时重设饼图半径，保证与背景圆同步
watch([chartScale, legendNameWidth], () => {
  if (props.data && chart.value) {
    setChartOptions(props.data);
  }
});

/** 设置图表  */
const setChartOptions = (data: any) => {
  if (!chart.value) {
    return;
  }

  const isStacked = stacked.value;

  const options = {
    title: {
      // text: props.title,
      // left: "center",
      // top: "10%",
      // textStyle: {
      //   color: "#333",
      //   fontWeight: "normal",
      //   fontSize: 16,
      // },
    },
    legend: {
      // 上下结构时图例由组件自己渲染在图表下方（右侧可左右翻页），
      // ECharts 自带的滚动图例在窄卡片里翻页按钮会压住条目，这里不再使用
      show: !isStacked,
      type: "scroll",
      orient: "vertical",
      pageIconSize: 10,
      left: "2%",
      bottom: "10%",
      top: "12%",
      height: "78%",
      pageTextStyle: { color: "#666" },
      itemWidth: 10,
      itemHeight: 10,
      itemGap: 8,

      formatter: (name: string) => {
        const item = data.find((d: any) => d.name === name);
        if (!item) return name;
        const total = data.reduce(
          (sum: number, d: any) => sum + (d.value || 0),
          0
        );
        const percent =
          total > 0 ? (((item.value || 0) / total) * 100).toFixed(1) : "0.0";
        return `{name|${name}}{percent|${percent}%}`;
      },

      textStyle: {
        fontSize: 12,
        rich: {
          // 限制名称列宽度：让百分比列纵向对齐，且整体左移不压到环形图
          name: {
            align: "left",
            width: legendNameWidth.value,
            overflow: "truncate",
          },
          percent: {
            align: "right",
            width: PERCENT_WIDTH,
            fontSize: 12,
            color: "#999",
          },
        },
      },

      data: data.legendData,
    },

    tooltip: {
      trigger: "item",
      formatter: (params: any) => {
        return `${params.name}: ${params.value} (${params.percent}%)`;
      },
    },
    color: FULL_COLORS,

    series: {
      type: "pie",
      radius: [`${56 * chartScale.value}px`, `${80 * chartScale.value}px`],
      center: isStacked
        ? ["50%", `${stackChartHeight.value / 2}px`]
        : ["75%", "50%"],
      itemStyle: {
        borderColor: "#fff",
        borderWidth: 1,
      },
      label: {
        show: false,
      },
      emphasis: {
        label: {
          show: true,
          formatter: "{d}%",
          fontSize: 14,
          fontWeight: "bold",
          color: "#fff",
        },
        labelLine: {
          show: false,
        },
      },

      data,
    },
  };
  // notMerge：侧边/上下两种布局的图例配置不同（orient、top、height 等），
  // 合并更新会残留上一套布局的属性
  chart.value.setOption(options, true);
};

/** 加载数据 */
const loadData = () => {
  setChartOptions(props.data);
};

/** 下载图表 */
const handleDownloadChart = () => {
  if (!chart.value) {
    return;
  }

  // 获取画布图表地址信息
  const img = new Image();
  img.src = chart.value.getDataURL({
    type: "png",
    pixelRatio: 1,
    backgroundColor: "#fff",
  });
  // 当图片加载完成后，生成 URL 并下载
  img.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.drawImage(img, 0, 0, img.width, img.height);
      const link = document.createElement("a");
      link.download = "诈骗类型分析.png";
      link.href = canvas.toDataURL("image/png", 0.9);
      document.body.appendChild(link);
      link.click();
      link.remove();
    }
  };
};

/** 窗口大小变化时，重置图表大小 */
const handleResize = () => {
  setTimeout(() => {
    if (chart.value) {
      chart.value.resize();
    }
  }, 100);
};
/** 初始化图表  */
onMounted(() => {
  chart.value = markRaw(
    echarts.init(document.getElementById(props.id) as HTMLDivElement)
  );

  window.addEventListener("resize", handleResize);

  if (rootRef.value) {
    resizeObserver = new ResizeObserver(handleContainerResize);
    resizeObserver.observe(rootRef.value);
  }

  nextTick(updateLegendArrows);
});

onBeforeUnmount(() => {
  window.removeEventListener("resize", handleResize);
  resizeObserver?.disconnect();
  resizeObserver = null;
});

onActivated(() => {
  handleResize();
  nextTick(updateLegendArrows);
});
</script>
<style lang="scss" scoped>
.bg-circle {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: bold;
  color: #0f3dba;
}

.title {
  display: -webkit-box;
  max-width: 50%;
  overflow: hidden;
  line-height: 1.3;
  text-align: center;
  -webkit-line-clamp: 3;
  word-break: break-all;
  -webkit-box-orient: vertical;
}

/* 上下结构的底部单行图例：放不下时可左右翻页 */
.pie-legend {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  height: 24px;
  font-size: 12px;
  color: #666;
}

.pie-legend__track {
  display: flex;
  gap: 12px;
  align-items: center;
  height: 100%;
  padding: 0 2px;
  overflow: auto hidden;
  scrollbar-width: none;
  scroll-behavior: smooth;

  &::-webkit-scrollbar {
    display: none;
  }

  /* 翻页按钮浮在内容上方，滚动时给内容补上占位，避免被按钮压住 */
  &.is-fit {
    justify-content: center;
  }

  &.is-scrollable-left {
    padding-left: 14px;
  }

  &.is-scrollable-right {
    padding-right: 14px;
  }
}

.pie-legend__item {
  display: flex;
  flex: 0 0 auto;
  gap: 4px;
  align-items: center;
  line-height: 1;
  white-space: nowrap;
}

.pie-legend__dot {
  flex: 0 0 auto;
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.pie-legend__name {
  color: #666;
}

.pie-legend__percent {
  color: #999;
}

.pie-legend__arrow {
  position: absolute;
  top: 0;
  bottom: 0;
  z-index: 2;
  display: flex;
  align-items: center;
  width: 16px;
  font-size: 14px;
  line-height: 1;
  color: #909399;
  cursor: pointer;
  user-select: none;

  &:hover {
    color: #0f3dba;
  }

  &--left {
    left: 0;
    justify-content: flex-start;
    background: linear-gradient(to right, #fff 60%, rgb(255 255 255 / 0%));
  }

  &--right {
    right: 0;
    justify-content: flex-end;
    background: linear-gradient(to left, #fff 60%, rgb(255 255 255 / 0%));
  }
}
</style>
