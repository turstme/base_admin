<template>
  <div :id="id" :class="className" :style="{ height, width }" />
</template>

<script setup lang="ts">
import * as echarts from "echarts";

const props = defineProps<{
  id?: string;
  title?: string;
  className?: string;
  width: string;
  height: string;
  data?: {
    dates: string[];
    series: {
      name: string;
      data: number[];
      type?: "line" | "bar";
      smooth?: boolean;
      color?: string;
    }[];
  };
  dataZoom?: boolean;
}>();

const chart = ref<echarts.ECharts | null>(null);

const setChartOptions = () => {
  if (!chart.value || !props.data || !props.data.series) {
    return;
  }

  const { dates = [], series = [] } = props.data;

  const options: echarts.EChartsOption = {
    color: ["#FE524E", "#FF9A2E", "#FF84BC", "#564FF7", "#29F1FA"],
    title: {
      text: props.title,
    },
    tooltip: {
      trigger: "axis",
      // 限制在图表容器内，避免超出被 overflow:hidden 的卡片裁剪
      confine: true,
      // 允许鼠标进入悬浮框（配合内部滚动条滚动查看内容）
      enterable: true,
      // 悬浮框内容过多时内部滚动，避免撑出图表区域
      extraCssText: "max-height: 200px; overflow-y: auto;",
    },
    legend: {
      type: "scroll",
      data: series.map((s: { name: any }) => s.name),
      // 卡片 header 已显示标题，图表内 title 为空时不占位，图例贴顶（保留边距避免文字被截断）
      top: props.title ? "8%" : 14,
      // 紧凑样式，图例过多时横向滚动，不换行挤压图表区域
      icon: "circle",
      itemWidth: 8,
      // itemHeight 需大于字体实际行高（微软雅黑 11px 约 15px），否则文字上下被裁剪
      itemHeight: 18,
      textStyle: {
        fontSize: 11,
      },
    },
    grid: {
      left: "1%",
      right: "5%",
      bottom: props.dataZoom ? "18%" : "10%",
      containLabel: true,
    },
    xAxis: {
      type: "category",
      data: dates,
      axisTick: {
        alignWithLabel: true,
      },
    },
    yAxis: {
      type: "value",
      splitLine: {
        show: true,
        lineStyle: {
          type: "dashed",
        },
      },
    },
    dataZoom: props.dataZoom
      ? [
          {
            type: "inside",
            xAxisIndex: 0,
            start: 0,
            end: 100,
          },
          {
            type: "slider",
            xAxisIndex: 0,
            start: 0,
            end: 100,
            bottom: "2%",
            height: 20,
            left: "12%",
            right: "12%",
          },
        ]
      : undefined,
    series: series.map(
      (
        item: { name: any; type: any; data: any; smooth: any; color: any },
        index: any
      ) => ({
        name: item.name,
        type: item.type || "line",
        data: item.data,
        smooth: item.smooth ?? true,
        itemStyle: {
          color: item.color || undefined,
        },
        lineStyle: {
          color: item.color || undefined,
        },
      })
    ),
  };

  chart.value.setOption(options);
};

const loadData = () => {
  setChartOptions();
};

const handleDownloadChart = () => {
  if (!chart.value) {
    return;
  }

  const img = new Image();
  img.src = chart.value.getDataURL({
    type: "png",
    pixelRatio: 1,
    backgroundColor: "#fff",
  });

  img.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.drawImage(img, 0, 0, img.width, img.height);
      const link = document.createElement("a");
      link.download = "趋势分析图表.png";
      link.href = canvas.toDataURL("image/png", 0.9);
      document.body.appendChild(link);
      link.click();
      link.remove();
    }
  };
};

const handleResize = () => {
  setTimeout(() => {
    if (chart.value) {
      chart.value.resize();
    }
  }, 100);
};

watch(
  () => props.data,
  () => {
    loadData();
  },
  { deep: true }
);

onMounted(() => {
  chart.value = markRaw(
    echarts.init(
      document.getElementById(
        props.id || Math.random().toString()
      ) as HTMLDivElement
    )
  );

  loadData();

  window.addEventListener("resize", handleResize);
});

onBeforeUnmount(() => {
  window.removeEventListener("resize", handleResize);
});

onActivated(() => {
  handleResize();
});
</script>

<style lang="scss" scoped></style>
