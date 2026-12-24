<!-- 排名图组件 - 使用 Element Plus Progress -->
<template>
  <div
    ref="rootRef"
    class="ranking-chart"
    :class="className"
    :style="{ height, width }"
  >
    <div v-if="title" class="chart-title">{{ title }}</div>
    <div
      class="ranking-list"
      :class="{ 'ranking-list--vertical': isVerticalLayout }"
    >
      <div
        v-for="(item, index) in data"
        :key="index"
        class="ranking-item"
        :class="{ 'ranking-item--vertical': isVerticalLayout }"
        @mouseenter="hoveredIndex = index"
        @mouseleave="hoveredIndex = -1"
      >
        <template v-if="isVerticalLayout">
          <span class="item-value--vertical">
            {{ formatValue(item.value) }}
          </span>
          <div class="progress-wrapper--vertical">
            <div
              class="progress-bar--vertical"
              :style="{
                height: `${getPercentage(item.value)}%`,
                backgroundColor: getProgressColor(index),
              }"
            />
          </div>
          <span class="item-name--vertical">{{ item.name }}</span>
        </template>
        <template v-else>
          <span class="rank-circle" :style="getRankCircleStyle(index)">
            {{ +index + 1 }}
          </span>
          <div class="progress-area">
            <div class="item-header">
              <!-- 名称过长时被省略号截断, 悬停显示完整名称 -->
              <el-tooltip
                effect="dark"
                placement="top"
                :show-after="200"
                :content="item.name"
                :disabled="!isNameOverflow(index)"
              >
                <span class="item-name">{{ item.name }}</span>
              </el-tooltip>
              <span class="item-value">{{ formatValue(item.value) }}</span>
            </div>
            <div class="progress-wrapper">
              <el-progress
                :percentage="getPercentage(item.value)"
                :color="getProgressColor(index)"
                :stroke-width="4"
                :show-text="false"
                :stroke-linecap="'round'"
              />
            </div>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const hoveredIndex = ref(-1);
// 名称是否被省略号截断(按下标记录), 仅截断时悬停才提示完整名称
const nameOverflow = ref<boolean[]>([]);
const rootRef = ref<HTMLElement | null>(null);
let resizeObserver: ResizeObserver | null = null;

const props = defineProps({
  id: {
    type: String,
    default: Math.random().toString(),
  },
  title: {
    type: String,
    default: "",
  },
  className: {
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
    type: Array as PropType<{ name: string; value: number }[]>,
    default: () => [],
  },
  layout: {
    type: String,
    default: "auto", // auto: 按名字长度自动判断; horizontal: 强制横向; vertical: 强制竖向
  },
  valuePrecision: {
    type: Number,
    default: 0, // 数值保留的小数位数(不足补 0)
  },
  valueSuffix: {
    type: String,
    default: "", // 数值后缀, 如 "%"
  },
});

// 计算最大值用于百分比计算
const maxValue = computed(() => {
  if (!props.data || props.data.length === 0) return 100;
  return Math.max(
    ...props.data.map((item: { value: any }) => parseFloat(String(item.value)))
  );
});

const isVerticalLayout = computed(() => {
  if (props.layout === "horizontal") return false;
  if (props.layout === "vertical") return true;
  return props.data.every((item: { name: string }) => item.name.length <= 6);
});

// 进度条颜色配置（前3条用不同颜色，其余用蓝色）
const progressColors = [
  ["#FF7E7E", "#FF7E7E"], // 红色系
  ["#FFB116", "#FFB116"], // 橙色系
  ["#6FE7FF", "#6FE7FF"], // 黄色系
  ["#4358FF", "#4358FF"], // 蓝色系
];

// 深色序号颜色
const rankColors = ["#FF7E7E", "#FFB116", "#6FE7FF", "#4358FF"];

const hexToRgba = (hex: string, alpha: number) => {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

/** 计算百分比 */
const getPercentage = (value: number) => {
  const val = parseFloat(String(value));
  if (maxValue.value === 0) return 0;
  return Math.round((val / maxValue.value) * 100);
};

/** 格式化数值: 按 valuePrecision 保留小数(不足补 0)并拼接单位后缀 */
const formatValue = (value: number) => {
  const num = parseFloat(String(value));
  const text = Number.isFinite(num) ? num.toFixed(props.valuePrecision) : "-";
  return `${text}${props.valueSuffix}`;
};

/** 获取进度条颜色 */
const getProgressColor = (index: number) => {
  const colorIdx = index < 3 ? index : 3;
  return progressColors[colorIdx][0];
};

/** 获取序号圆圈样式 */
const getRankCircleStyle = (index: number) => {
  const colorIdx = index < 3 ? index : 3;
  return {
    background: hexToRgba(rankColors[colorIdx], 0.2),
    color: rankColors[colorIdx],
  };
};

/** 该下标名称是否被截断 */
const isNameOverflow = (index: number) => !!nameOverflow.value[index];

/**
 * 测量名称是否被省略号截断。
 * .item-name 是 flex 子项且 overflow:hidden, 已是块级盒,
 * 因此 scrollWidth > clientWidth 即代表文字被截断。
 */
const updateNameOverflow = () => {
  const root = rootRef.value;
  if (!root) return;
  const nodes = root.querySelectorAll<HTMLElement>(".item-name");
  const next: boolean[] = [];
  nodes.forEach((el, i) => {
    next[i] = el.scrollWidth - el.clientWidth > 1;
  });
  const changed =
    next.length !== nameOverflow.value.length ||
    next.some((v, i) => v !== nameOverflow.value[i]);
  if (changed) nameOverflow.value = next;
};

watch(
  () => [props.data, props.layout, props.width],
  () => nextTick(updateNameOverflow),
  { deep: true }
);

onMounted(() => {
  nextTick(updateNameOverflow);
  if (rootRef.value && typeof ResizeObserver !== "undefined") {
    resizeObserver = new ResizeObserver(() => updateNameOverflow());
    resizeObserver.observe(rootRef.value);
  }
});

onBeforeUnmount(() => {
  resizeObserver?.disconnect();
  resizeObserver = null;
});
</script>

<style lang="scss" scoped>
.ranking-chart {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  overflow: auto;
  background-color: #fff;
}

.chart-title {
  flex-shrink: 0;
  padding-top: 4px;
  margin-bottom: 16px;
  font-size: 15px;
  font-weight: 500;
  color: #333;
  text-align: center;
}

.ranking-list {
  display: flex;
  flex: 1;
  flex-direction: column;
  justify-content: space-between;
  min-height: 0;
}

.ranking-item {
  display: flex;
  flex-shrink: 0;
  gap: 12px;
  align-items: center;
  height: 30px;
  padding: 0 16px;
  cursor: default;
  border-radius: 20px;
  transition: background-color 0.3s ease;

  &:hover {
    background-color: rgb(244 245 255 / 80%);
  }
}

.rank-circle {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  font-size: 12px;
  font-weight: bold;
  border-radius: 50%;
}

.progress-area {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 0;
  justify-content: flex-start;
  min-width: 0;
  vertical-align: top;
}

.item-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.item-name {
  overflow: hidden;
  font-family: "Alibaba PuHuiTi3";
  font-size: 12px;
  font-weight: 500;
  color: #333;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.item-value {
  flex-shrink: 0;
  margin-left: 8px;
  font-family: "Alibaba PuHuiTi3";
  font-size: 12px;
  font-weight: 500;
  color: #666;
}

.progress-wrapper {
  :deep(.el-progress-bar__outer) {
    height: 4px !important;
    background-color: #f0f0f0;
    border-radius: 2px;
  }

  :deep(.el-progress-bar__inner) {
    height: 4px !important;
    border-radius: 2px;
  }

  :deep(.el-progress) {
    line-height: 4px;
  }
}

.ranking-list--vertical {
  flex-direction: row;
  align-items: flex-end;
  justify-content: space-around;
  padding: 0 16px;
}

.ranking-item--vertical {
  flex-direction: column;
  gap: 4px;
  align-items: center;
  justify-content: flex-start;
  width: 50px;
  height: auto;
  padding: 8px 4px;
  border-radius: 40px;
  transition: background-color 0.3s ease;

  &:hover {
    background-color: rgb(244 245 255 / 80%);
  }
}

.item-value--vertical {
  font-family: "Alibaba PuHuiTi3";
  font-size: 12px;
  font-weight: 500;
  color: #666;
}

.progress-wrapper--vertical {
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  width: 4px;
  height: 120px;
  overflow: hidden;
  background-color: #f0f0f0;
  border-radius: 2px;
}

.progress-bar--vertical {
  width: 100%;
  border-radius: 2px;
  transition: height 0.3s ease;
}

.item-name--vertical {
  font-family: "Alibaba PuHuiTi3";
  font-size: 12px;
  font-weight: 500;
  color: #333;
  text-align: center;
  white-space: nowrap;
}
</style>
