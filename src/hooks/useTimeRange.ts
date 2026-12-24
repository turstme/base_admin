import { ref, watch } from "vue";

export enum TimeRangeType {
  ALL = "all",
  HALF_YEAR = "halfYear",
  THREE_MONTH = "threeMonth",
  MONTH = "month",
  WEEK = "week",
  TODAY = "today",
}

const formatDateTime = (date: Date): string => {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
};

const calculateTimeRange = (
  type: TimeRangeType
): { startTime: string; endTime: string } => {
  const now = new Date();
  const endTime = formatDateTime(now);
  let startTime = "1970-01-01 00:00:00";

  switch (type) {
    case TimeRangeType.ALL:
      startTime = "1970-01-01 00:00:00";
      break;
    case TimeRangeType.HALF_YEAR:
      startTime = formatDateTime(
        new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000)
      );
      break;
    case TimeRangeType.THREE_MONTH:
      startTime = formatDateTime(
        new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000)
      );
      break;
    case TimeRangeType.MONTH:
      startTime = formatDateTime(
        new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
      );
      break;
    case TimeRangeType.WEEK:
      startTime = formatDateTime(
        new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
      );
      break;
    case TimeRangeType.TODAY:
      startTime = formatDateTime(
        new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0)
      );
      break;
  }

  return { startTime, endTime };
};

export const useTimeRange = (
  initialType: TimeRangeType = TimeRangeType.ALL
) => {
  const timeRangeType = ref<TimeRangeType>(initialType);
  const startTime = ref("");
  const endTime = ref("");

  const updateTimeRange = () => {
    const { startTime: start, endTime: end } = calculateTimeRange(
      timeRangeType.value
    );
    startTime.value = start;
    endTime.value = end;
  };

  watch(timeRangeType, updateTimeRange, { immediate: true });

  return {
    timeRangeType,
    startTime,
    endTime,
    TimeRangeType,
  };
};
