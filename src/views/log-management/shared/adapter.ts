/**
 * ============================================================
 * 日志管理 / 列表行字段适配
 * ------------------------------------------------------------
 * 后端日志实体的数字字段(日志ID / 指令编号 / 机房编号 / 端口)返回类型
 * 不统一, 直接渲染会出现 undefined 或科学计数法; 时间字段也可能带
 * ISO 的 T / 毫秒 / 时区后缀。日志列表页统一在这里收敛。
 * ============================================================
 */

import { fromBase64 } from "@/utils/specCodec";

/** 任意值 → 展示用字符串(空值统一成空串, 由表格显示占位符) */
export const toText = (value: unknown): string =>
  value === undefined || value === null ? "" : String(value);

/** base64 字符集, 用于判断字段值是否「形似」base64 */
const BASE64_PATTERN = /^[A-Za-z0-9+/]+={0,2}$/;

/**
 * 规范中要求 base64 编码的文本字段 → 明文
 *
 * 活跃IP / 活跃URL 两类日志的 url / referer / location / title / content
 * 在规范(表 9-4-11、表 9-4-12)里要求 base64 编码上报, 但后端也可能直接回明文。
 * 这里只在「值本身形似合法 base64 且解码结果不是替换字符」时才解码,
 * 避免把 abc 这类普通明文解成乱码。
 */
export const toSpecText = (value: unknown): string => {
  const text = toText(value).trim();
  if (!text || !BASE64_PATTERN.test(text)) return text;
  const decoded = fromBase64(text);
  // 出现 U+FFFD 说明原文并非合法 base64 文本, 直接返回原值
  return decoded.includes("\uFFFD") ? text : decoded;
};

/** 任意值 → "yyyy-MM-dd HH:mm:ss", 兼容 ISO 带 T 格式 */
export const toDateTime = (value: unknown): string => {
  const text = toText(value).trim();
  if (!text) return "";
  return text
    .replace("T", " ")
    .replace(/\.\d+/, "")
    .replace(/(Z|[+-]\d{2}:?\d{2})$/, "");
};

/**
 * 多值字段 → 字符串数组
 * 规范用 "|" 分隔(如 PCAP 文件列表), 后端也可能直接返回数组
 */
export const toMultiText = (value: unknown, separator = "|"): string[] => {
  if (Array.isArray(value)) return value.map(toText).filter(Boolean);
  const text = toText(value).trim();
  return text
    ? text
        .split(separator)
        .map((item) => item.trim())
        .filter(Boolean)
    : [];
};

/** 详情里正文的最大展示长度(规范允许编码前 10M, 全量渲染会拖垮抽屉) */
export const DETAIL_TEXT_LIMIT = 2000;

/**
 * 超长正文 → 截断 + 说明尾巴
 *
 * 只影响详情展示, 不改列表字段也不改接口返回值。
 */
export const toLongText = (
  value: unknown,
  limit = DETAIL_TEXT_LIMIT
): string => {
  const text = toText(value);
  return text.length > limit
    ? `${text.slice(0, limit)}\n……(正文共 ${text.length} 字符, 仅展示前 ${limit} 字符)`
    : text;
};
