<template>
  <div class="time-range-selector">
    <el-radio-group
      v-if="showQuickRanges"
      v-model="currentType"
      class="time-range-selector__group"
      :size="size"
    >
      <el-radio-button :value="TimeRangeType.ALL">全部</el-radio-button>
      <el-radio-button :value="TimeRangeType.HALF_YEAR">近半年</el-radio-button>
      <el-radio-button :value="TimeRangeType.THREE_MONTH">
        近三月
      </el-radio-button>
      <el-radio-button :value="TimeRangeType.MONTH">近一月</el-radio-button>
      <el-radio-button :value="TimeRangeType.WEEK">近一周</el-radio-button>
      <el-radio-button :value="TimeRangeType.TODAY">今日</el-radio-button>
      <el-radio-button v-if="showCustom" :value="TimeRangeType.CUSTOM">
        自定义
      </el-radio-button>
    </el-radio-group>
    <el-date-picker
      v-if="enableCustom && currentType === TimeRangeType.CUSTOM"
      v-model="customDateRange"
      :editable="false"
      type="datetimerange"
      range-separator="~"
      start-placeholder="开始时间"
      end-placeholder="截止时间"
      format="YYYY-MM-DD HH:mm:ss"
      value-format="YYYY-MM-DD HH:mm:ss"
      :default-time="defaultTime"
      :disabled-date="disabledDate"
      :shortcuts="shortcuts"
    />
  </div>
</template>

<script setup lang="ts">
import { TimeRangeType } from "@/enums/TimeRangeType";
import { calculateTimeRange } from "@/utils";

const props = withDefaults(
  defineProps<{
    modelValue?: TimeRangeType;
    size?: "small" | "medium" | "large";
    showCustom?: boolean;
    /** 是否展示「全部/近半年/...」等快捷区间, 关闭后只保留自定义日期区间 */
    showQuickRanges?: boolean;
    /**
     * 可选日期范围: past-仅今天之前(默认); future-仅今天及之后; all-不限制
     */
    dateMode?: "past" | "future" | "all";
    /** 日期选择面板的快捷选项(如 futureShortcuts / shortcuts) */
    shortcuts?: { text: string; value: () => Date | Date[] }[];
  }>(),
  {
    showCustom: false,
    showQuickRanges: true,
    dateMode: "past",
    shortcuts: undefined,
  }
);

const emit = defineEmits<{
  (e: "update:modelValue", value: TimeRangeType): void;
  (
    e: "change",
    value: { startTime: string; endTime: string; type: TimeRangeType }
  ): void;
}>();

const currentType = ref<TimeRangeType>(
  props.modelValue ||
    (props.showQuickRanges ? TimeRangeType.ALL : TimeRangeType.CUSTOM)
);
const currentStartTime = ref("");
const currentEndTime = ref("");

/** 快捷区间关闭时, 自定义区间即为主区间, 直接常显日期选择器 */
const enableCustom = computed(() => props.showCustom || !props.showQuickRanges);

// 自定义时间范围
const customDateRange = ref<[string, string] | null>(null);

// 选日期时的默认时分秒: 开始取 00:00:00, 截止取 23:59:59
const defaultTime: [Date, Date] = [
  new Date(2000, 0, 1, 0, 0, 0),
  new Date(2000, 0, 1, 23, 59, 59),
];

const updateTimeRange = (type: TimeRangeType) => {
  const { startTime, endTime } = calculateTimeRange(type);
  currentStartTime.value = `${startTime} 00:00:00`;
  currentEndTime.value = `${endTime} 23:59:59`;
};

// past: 禁用今天及之后; future: 禁用今天之前; all: 不限制
const disabledDate = (time: Date) => {
  if (props.dateMode === "all") return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return props.dateMode === "future"
    ? time.getTime() < today.getTime()
    : time.getTime() >= today.getTime();
};

const handleChange = () => {
  emit("update:modelValue", currentType.value);
  emit("change", {
    startTime: currentStartTime.value,
    endTime: currentEndTime.value,
    type: currentType.value,
  });
};

// 自定义日期变化(含面板快捷选项, 其点击不会触发 change 事件), 变化后回写并派发
watch(customDateRange, (val: [string, string] | null) => {
  if (!val || val.length !== 2) return;
  if (currentStartTime.value === val[0] && currentEndTime.value === val[1])
    return;
  currentStartTime.value = val[0];
  currentEndTime.value = val[1];
  handleChange();
});

// 格式化日期为 YYYY-MM-DD
const formatDay = (date: Date): string => {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

// 切换到自定义时，初始化默认范围
// past(默认): 近一周，但因今天被禁用，结束日期取昨天
// future: 今天 ~ 一周后（生效时间常用）
const initCustomRange = () => {
  if (!customDateRange.value) {
    let startTime: string;
    let endTime: string;
    if (props.dateMode === "future") {
      const today = new Date();
      const nextWeek = new Date();
      nextWeek.setDate(nextWeek.getDate() + 7);
      startTime = `${formatDay(today)} 00:00:00`;
      endTime = `${formatDay(nextWeek)} 23:59:59`;
    } else {
      const range = calculateTimeRange(TimeRangeType.WEEK);
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      startTime = `${range.startTime} 00:00:00`;
      endTime = `${formatDay(yesterday)} 23:59:59`;
    }
    customDateRange.value = [startTime, endTime];
    currentStartTime.value = startTime;
    currentEndTime.value = endTime;
  } else {
    currentStartTime.value = customDateRange.value[0];
    currentEndTime.value = customDateRange.value[1];
  }
};

watch(
  currentType,
  (newType: TimeRangeType) => {
    if (newType === TimeRangeType.CUSTOM) {
      initCustomRange();
    } else {
      updateTimeRange(newType);
    }
    handleChange();
  },
  { immediate: false }
);

watch(
  () => props.modelValue,
  (newVal: TimeRangeType | undefined) => {
    if (newVal !== undefined && newVal !== currentType.value) {
      currentType.value = newVal;
    }
  }
);

onMounted(() => {
  if (currentType.value === TimeRangeType.CUSTOM) {
    initCustomRange();
  } else {
    updateTimeRange(currentType.value);
  }
  handleChange();
});

const getStartTime = (): string => currentStartTime.value;
const getEndTime = (): string => currentEndTime.value;
const getTimeRange = (): { startTime: string; endTime: string } => ({
  startTime: currentStartTime.value,
  endTime: currentEndTime.value,
});

const setTimeRangeType = (type: TimeRangeType) => {
  currentType.value = type;
};

defineExpose({
  startTime: currentStartTime,
  endTime: currentEndTime,
  getStartTime,
  getEndTime,
  getTimeRange,
  setTimeRangeType,
});
</script>

<style scoped lang="scss">
.time-range-selector {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 12px;
  align-items: center;

  :deep(.el-radio-group) {
    flex-shrink: 0;
    white-space: nowrap;
  }

  :deep(.el-date-editor) {
    flex-shrink: 0;
    width: auto;
    max-width: 260px;
  }
}
</style>
