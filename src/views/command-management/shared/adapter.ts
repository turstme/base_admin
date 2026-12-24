/**
 * ============================================================
 * 指令管理 / 后端字段适配
 * ------------------------------------------------------------
 * 前端列表与表单按《接口规范》的 XML 通道字段命名,
 * 后端落库实体是扁平字段且命名不同, 统一在这里做转换。
 *
 * 检索条件转换是跨模块共用的, 实现放在 @/utils/queryCondition,
 * 这里只做转出, 保证各页面的引用路径不变。
 * ============================================================
 */

export { toQueryConditions } from "@/utils/queryCondition";
export type { SearchCondition } from "@/utils/queryCondition";

/** 后端数字字段可能返回数字或字符串, 统一成字符串给表格展示 */
export const toText = (value: unknown): string =>
  value === undefined || value === null ? "" : String(value);

/** 后端数字字段 → number, 非法值返回 undefined */
export const toNumber = (value: unknown): number | undefined => {
  if (value === undefined || value === null || value === "") return undefined;
  const num = Number(value);
  return Number.isFinite(num) ? num : undefined;
};

/**
 * 后端多值字段 → 字符串数组
 * 兼容数组、JSON 数组字符串, 以及 "1,2" / "1，2" / "1、2" / 空格分隔
 */
export const toTextList = (value: unknown): string[] => {
  if (value === undefined || value === null || value === "") return [];
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }
  const text = String(value).trim();
  if (!text) return [];
  const plain = /^\[.*\]$/.test(text)
    ? text.slice(1, -1).replace(/["']/g, "")
    : text;
  return plain
    .split(/[,，、\s]+/)
    .map((item) => item.trim())
    .filter(Boolean);
};

/** 后端 houseIds 形如 "1001,1002" → [1001, 1002] */
export const toIdList = (value: unknown): number[] => {
  if (Array.isArray(value)) {
    return value
      .map((item) => Number(item))
      .filter((item) => !Number.isNaN(item));
  }
  if (value === undefined || value === null || value === "") return [];
  return String(value)
    .split(",")
    .map((item) => Number(item.trim()))
    .filter((item) => !Number.isNaN(item));
};

/** 当前时间 yyyy-MM-dd HH:mm:ss */
export const nowText = () => {
  const date = new Date();
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(
    date.getSeconds()
  )}`;
};

/** "a-b" 形式的 IP 段 → { startIp, endIp } */
export const toIpSegment = (value?: string) => {
  if (!value) return undefined;
  const [startIp, endIp] = value.split("-");
  return { startIp: startIp?.trim() || "", endIp: (endIp || startIp).trim() };
};
