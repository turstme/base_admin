/**
 * 指令表单用的日期时间格式化工具
 * ------------------------------------------------------------
 * 接口规范中 effectTime / expiredTime / rule.startTime / rule.endTime
 * 均为 19 位字符串 "yyyy-MM-dd HH:mm:ss"。
 */

const pad = (value: number) => String(value).padStart(2, "0");

/** 格式化为 yyyy-MM-dd HH:mm:ss(接口规范要求 19 位) */
export const formatDateTime = (date: Date): string =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(
    date.getSeconds()
  )}`;

/** 以当前时间为基准偏移若干天(默认保留当前时分秒) */
export const shiftDays = (days: number, from: Date = new Date()): Date => {
  const date = new Date(from.getTime());
  date.setDate(date.getDate() + days);
  return date;
};

/** 当天 00:00:00 */
export const startOfToday = (): string =>
  `${formatDateTime(new Date()).slice(0, 10)} 00:00:00`;

/** 指定偏移天数后的 23:59:59 */
export const endOfDayAfter = (days: number): string =>
  `${formatDateTime(shiftDays(days)).slice(0, 10)} 23:59:59`;
