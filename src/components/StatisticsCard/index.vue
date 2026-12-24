<template>
  <div class="statistics-container" :class="{ 'use-flex': !hasCustomSpan }">
    <el-row v-if="hasCustomSpan" class="statistics-row" :gutter="0">
      <el-col
        v-for="(item, index) in items"
        :key="index"
        :xs="xsSpan"
        :sm="smSpan"
        :md="mdSpan"
        :lg="lgSpan"
        :xl="xlSpan"
        class="statistics-col"
      >
        <div
          class="statistics-item"
          :class="{ 'no-border': index === items.length - 1 }"
          :style="getItemStyle(item)"
        >
          <img
            v-if="item.icon"
            :src="item.icon"
            :alt="item.label"
            :style="getIconStyle(item)"
          />
          <div v-else-if="item.iconSvg" class="icon-svg">
            <slot :name="`icon-${index}`">
              <SvgIcon :icon="item.iconSvg" />
            </slot>
          </div>
          <div class="right">
            <div class="statistics-label" :style="getLabelStyle(item)">
              {{ item.label }}
            </div>
            <div class="statistics-number" :style="getValueStyle(item)">
              {{ item.value }}
            </div>
          </div>
        </div>
      </el-col>
    </el-row>

    <div v-else class="statistics-flex-row">
      <div
        v-for="(item, index) in items"
        :key="index"
        class="statistics-item"
        :class="{ 'no-border': index === items.length - 1 }"
        :style="getItemStyle(item)"
      >
        <img
          v-if="item.icon"
          :src="item.icon"
          :alt="item.label"
          :style="getIconStyle(item)"
        />
        <div v-else-if="item.iconSvg" class="icon-svg">
          <slot :name="`icon-${index}`">
            <SvgIcon :icon="item.iconSvg" />
          </slot>
        </div>
        <div class="right">
          <div class="statistics-label" :style="getLabelStyle(item)">
            {{ item.label }}
          </div>
          <div class="statistics-number" :style="getValueStyle(item)">
            {{ item.value }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import SvgIcon from "@/components/SvgIcon/index.vue";

export interface StatisticsItem {
  icon?: string;
  iconSvg?: string;
  label: string;
  value: string | number;
  iconStyle?: Record<string, string>;
  labelStyle?: Record<string, string>;
  valueStyle?: Record<string, string>;
  itemStyle?: Record<string, string>;
}

const props = withDefaults(
  defineProps<{
    items: StatisticsItem[];
    customSpan?: {
      xs?: number;
      sm?: number;
      md?: number;
      lg?: number;
      xl?: number;
    };
  }>(),
  {
    customSpan: () => ({}),
  }
);

const calculateSpan = (): number => {
  const count = props.items.length;
  if (count === 0) return 24;

  const span = Math.floor(24 / count);
  return Math.max(span, 1);
};

const hasCustomSpan = computed(() => {
  return props.customSpan && Object.keys(props.customSpan).length > 0;
});

const xsSpan = computed(() => {
  if (!hasCustomSpan.value) return calculateSpan();
  return props.customSpan?.xs ?? calculateSpan();
});
const smSpan = computed(() => {
  if (!hasCustomSpan.value) return calculateSpan();
  return props.customSpan?.sm ?? calculateSpan();
});
const mdSpan = computed(() => {
  if (!hasCustomSpan.value) return calculateSpan();
  return props.customSpan?.md ?? calculateSpan();
});
const lgSpan = computed(() => {
  if (!hasCustomSpan.value) return calculateSpan();
  return props.customSpan?.lg ?? calculateSpan();
});
const xlSpan = computed(() => {
  if (!hasCustomSpan.value) return calculateSpan();
  return props.customSpan?.xl ?? calculateSpan();
});

const getItemStyle = (item: StatisticsItem) => {
  return {
    ...item.itemStyle,
  };
};

const getIconStyle = (item: StatisticsItem) => {
  const defaultStyle: Record<string, string> = {
    width: "84px",
    height: "73px",
  };
  return {
    ...defaultStyle,
    ...item.iconStyle,
  };
};

const getLabelStyle = (item: StatisticsItem) => {
  const defaultStyle: Record<string, string> = {
    fontFamily: "Alibaba PuHuiTi 3, Alibaba PuHuiTi 30",
    fontWeight: "400",
    fontSize: "14px",
    color: "#8f95b2",
    lineHeight: "20px",
    textAlign: "left",
  };
  return {
    ...defaultStyle,
    ...item.labelStyle,
  };
};

const getValueStyle = (item: StatisticsItem) => {
  const defaultStyle: Record<string, string> = {
    fontSize: "24px",
    fontWeight: "bold",
    color: "#409eff",
  };
  return {
    ...defaultStyle,
    ...item.valueStyle,
  };
};
</script>

<style scoped>
.statistics-container {
  width: 100%;
  min-height: 76px;
}

.statistics-row {
  width: 100%;
}

/* 栅格分支: 列用 flex 撑满行高, 让同一行的卡片等高
   (窄屏下标签会换行成 2 行, 不等高时竖分隔线长短不一) */
.statistics-row .statistics-col {
  display: flex;
}

.statistics-flex-row {
  display: flex;
  width: 100%;
}

.statistics-flex-row .statistics-item {
  flex: 1;
}

/* 栅格(多行)分支: 内容左对齐排布, 图标固定在左, 文字/数字左对齐跟随 */
.statistics-row .statistics-item {
  flex: 1;
  justify-content: flex-start;
  padding-left: 24px;
}

/* 栅格分支: 每行末列去掉右边框, 避免行尾出现多余竖线 */
@media (width >= 1200px) {
  .statistics-row .statistics-col:nth-child(4n) .statistics-item {
    border-right: none;
  }
}

@media (width >= 992px) and (width <= 1199.98px) {
  .statistics-row .statistics-col:nth-child(3n) .statistics-item {
    border-right: none;
  }
}

@media (width <= 991.98px) {
  .statistics-row .statistics-col:nth-child(2n) .statistics-item {
    border-right: none;
  }
}

.statistics-item {
  display: flex;
  flex-direction: row;
  gap: 10px;
  align-items: center;
  justify-content: center;
  min-height: 76px;
  text-align: center;
  border-right: 1px solid #e6e8f0;
}

.statistics-item.no-border {
  border-right: none;
}

.statistics-item .right {
  display: flex;
  flex-direction: column;
  text-align: left;
}

.statistics-label {
  font-family: "Alibaba PuHuiTi 3", "Alibaba PuHuiTi 30";
  font-size: 14px;
  font-weight: 400;
  line-height: 20px;
  color: #8f95b2;
  text-align: left;
}

.statistics-number {
  margin-top: 4px;
  font-size: 24px;
  font-weight: bold;
  color: #409eff;
}

.icon-svg {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 84px;
  height: 73px;
}
</style>
