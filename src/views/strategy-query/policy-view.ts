import type { PolicyRow, StatResult } from "@/api/strategy-query";
import type { SpecField, StrategySpec } from "./spec";

/**
 * 接口响应 → 页面视图模型的适配层。
 * 列表列 / 检索项 / 详情分组由 spec.ts 前端定义，这里只负责把接口数据摊平。
 */

/** 表格行: 指令字段摊平 + 设备/加载执行状态 */
export interface ViewRow {
  _rk: string;
  /** 设备列文案(汇总口径为「N 台」, 单设备口径为设备编码) */
  deviceId: string;
  loadStatus: "success" | "fail";
  loadStatusText: string;
  loadFailReason: string;
  commandId: string;
  status: string;
  statusText: string;
  statusSource: string;
  devices: PolicyRow["devices"];
  rules: PolicyRow["rules"];
  [key: string]: unknown;
}

/**
 * 表单值 → 接口 conditions。
 * 时间字段为起止范围, 按后端约定拆成 `${code}From` / `${code}To`, 下发 yyyy-MM-dd HH:mm:ss。
 * 字段带 emit 时以 emit 为准（如 srcIp → srcStartIp / srcEndIp）。
 */
export function buildConditions(
  fields: SpecField[],
  model: Record<string, string | string[]>
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const f of fields) {
    const raw = model[f.c];
    if (f.t === "date") {
      const range = Array.isArray(raw)
        ? raw.map((v) => String(v ?? "").trim())
        : String(raw ?? "")
            .split(",")
            .map((v) => v.trim());
      const from = range[0] || "";
      const to = range[1] || "";
      const key = f.emit?.[0] ?? f.c;
      if (from) out[`${key}From`] = from;
      if (to) out[`${key}To`] = to;
      continue;
    }

    const v = String(raw ?? "").trim();
    if (!v) continue;

    // 一个输入框拆成「起始/结束」两个键
    if (f.emit && f.emit.length === 2) {
      const re = new RegExp(`\\s*[${f.sep ?? "-~"}]\\s*`);
      const parts = v.split(re).filter(Boolean);
      out[f.emit[0]] = parts[0] ?? "";
      out[f.emit[1]] = parts[1] ?? parts[0] ?? "";
      continue;
    }

    const key = f.emit?.[0] ?? f.c;
    out[key] = v;
  }
  return out;
}

/** 指令状态码 3 = 下发失败 */
const STATUS_FAIL = "3";

/** PolicyRow → 表格行 */
export function toViewRow(r: PolicyRow, scopeCode: string): ViewRow {
  const devices = r.devices || [];
  const failed = devices.filter((d) => d.status === STATUS_FAIL);
  const values = (r.values || {}) as Record<string, unknown>;
  const commandId = String(r.commandId || values.commandId || "");
  return {
    ...values,
    _rk: String(r.id || commandId || `${Date.now()}-${Math.random()}`),
    deviceId: scopeCode || (devices.length ? `${devices.length} 台` : "—"),
    loadStatus: failed.length ? "fail" : "success",
    loadStatusText: r.statusText || "—",
    loadFailReason: failed
      .map((d) => `${d.code}：${d.failReason || "下发失败"}`)
      .join("；"),
    commandId,
    status: r.status,
    statusText: r.statusText,
    statusSource: r.statusSource || "",
    devices,
    rules: r.rules || [],
  };
}

/** 指令状态码 2 = 生效中 */
const STATUS_EFFECTIVE = "2";

/** houseJson 里的机房节点 */
interface HouseNode {
  houseId?: unknown;
  houseName?: unknown;
  ipSegs?: HouseSegNode[];
  [key: string]: unknown;
}

/** houseJson 里的 IP 段节点 */
interface HouseSegNode {
  id?: unknown;
  startIp?: unknown;
  endIp?: unknown;
  type?: unknown;
}

/** houseJson → 机房数组；已是数组/对象时直接用，空值或解析失败按空数组处理 */
export function parseHouseJson(raw: unknown): HouseNode[] {
  if (Array.isArray(raw))
    return raw.filter((x): x is HouseNode => !!x && typeof x === "object");
  if (raw && typeof raw === "object") return [raw as HouseNode];
  const text = segText(raw);
  if (!text) return [];
  try {
    const data = JSON.parse(text);
    const list = Array.isArray(data) ? data : [data];
    return list.filter((x): x is HouseNode => !!x && typeof x === "object");
  } catch {
    return [];
  }
}

function segText(v: unknown) {
  return String(v ?? "").trim();
}

/** 指令是否「生效中」：优先取行状态, 缺失时回落到多设备 cmdStatus */
function isEffectiveCommand(r: PolicyRow) {
  const status = segText(r.status);
  if (status) return status === STATUS_EFFECTIVE;
  const codes = segText((r.values || {}).cmdStatus)
    .split(/[,，;；]/)
    .map((item) => segText(item.split("=").pop()))
    .filter(Boolean);
  return codes.length > 0 && codes.every((c) => c === STATUS_EFFECTIVE);
}

/** 机房下的 IP 段（兼容 ipSegInfo 别名） */
function houseSegs(h: HouseNode): HouseSegNode[] {
  const segs = h.ipSegs ?? h.ipSegInfo;
  return Array.isArray(segs) ? (segs as HouseSegNode[]) : [];
}

/**
 * 基础信息指令 → 机房ID信息行。
 * 只取「生效中」的指令, 解析 values.houseJson, 一条 IP 段一行;
 * houseJson 缺失时退回指令行上的 houseId / houseName。
 */
export function flattenHouseInfoRows(
  list: PolicyRow[],
  scopeCode: string
): ViewRow[] {
  const out: ViewRow[] = [];
  for (const r of list) {
    if (!isEffectiveCommand(r)) continue;
    const base = toViewRow(r, scopeCode);
    const values = (r.values || {}) as Record<string, unknown>;
    const houses = parseHouseJson(values.houseJson);

    if (!houses.length) {
      const houseId = segText(values.houseId);
      if (!houseId) continue;
      out.push({
        ...base,
        houseId,
        houseName: segText(values.houseName),
        segId: "",
        startIp: "",
        endIp: "",
        ipType: "",
      });
      continue;
    }

    for (const h of houses) {
      const houseId = segText(h.houseId);
      const houseName = segText(h.houseName);
      const segs = houseSegs(h);
      if (!segs.length) {
        out.push({
          ...base,
          _rk: `${base._rk}#${houseId}`,
          houseId,
          houseName,
          segId: "",
          startIp: "",
          endIp: "",
          ipType: "",
        });
        continue;
      }
      for (const seg of segs) {
        const segId = segText(seg.id);
        out.push({
          ...base,
          _rk: `${base._rk}#${houseId}#${segId}`,
          houseId,
          houseName,
          segId,
          startIp: segText(seg.startIp),
          endIp: segText(seg.endIp),
          ipType: segText(seg.type) || "0",
        });
      }
    }
  }
  return out;
}

/** 点分十进制 IPv4 → 32 位无符号整数；非法返回 null */
function ipv4ToNum(ip: string): number | null {
  const parts = ip.trim().split(".");
  if (parts.length !== 4) return null;
  let num = 0;
  for (const p of parts) {
    if (!/^\d{1,3}$/.test(p)) return null;
    const n = Number(p);
    if (n > 255) return null;
    num = num * 256 + n;
  }
  return num;
}

/**
 * 判断 IP 是否落在 [startIp, endIp] 区间内（含端点，区间反向也成立）。
 * 查询值或端点不是合法 IPv4 时退回子串匹配，兼容「192.0.2」这类模糊输入。
 */
export function ipInRange(
  ip: string,
  startIp: unknown,
  endIp: unknown
): boolean {
  const start = segText(startIp);
  const end = segText(endIp);
  const target = ipv4ToNum(ip);
  const from = ipv4ToNum(start);
  const to = ipv4ToNum(end);
  if (target === null || from === null || to === null) {
    const t = ip.trim().toLowerCase();
    return start.toLowerCase().includes(t) || end.toLowerCase().includes(t);
  }
  return target >= Math.min(from, to) && target <= Math.max(from, to);
}

/** 前端过滤时各字段的匹配方式：机房/段序号/使用方式精确，名称与 IP 模糊 */
const MATCH_MODE: Record<string, "eq" | "like"> = {
  houseId: "eq",
  houseName: "like",
  segId: "eq",
  startIp: "like",
  endIp: "like",
  ipType: "eq",
};

/**
 * 检索键 → 行上的起止字段：值落在区间内即命中（houseinfo 的「IP地址」条件）。
 * 这类键在行上没有同名字段，不能走 MATCH_MODE 的等值/包含判断。
 */
const RANGE_KEYS: Record<string, [string, string]> = {
  ip: ["startIp", "endIp"],
};

/**
 * 指令状态检索：条件值是状态码（2 生效中 / 3 下发失败 / 4 已失效），
 * 行上的状态可能来自 status / devices[].status / values.cmdStatus(`IP=code` 或纯 code)，
 * 不能直接文本包含匹配（IP 里的数字会误命中）。
 */
function cmdStatusHit(row: ViewRow, want: string): boolean {
  const w = want.trim();
  if (!w) return true;
  const codes = new Set<string>();
  const push = (v: unknown) => {
    const s = segText(v);
    if (s) codes.add(s);
  };
  push(row.status);
  String((row as Record<string, unknown>).cmdStatus ?? "")
    .split(/[,，;；]/)
    .forEach((seg) => push(seg.split("=").pop()));
  (row.devices || []).forEach((d) => push(d.status));
  return codes.has(w);
}

/** 按检索条件过滤已展开的行（后端没有机房ID的独立查询） */
export function filterViewRows(
  rows: ViewRow[],
  conditions: Record<string, string>
): ViewRow[] {
  const entries = Object.entries(conditions).filter(
    ([, v]) => String(v ?? "").trim() !== ""
  );
  if (!entries.length) return rows;
  return rows.filter((row) =>
    entries.every(([k, v]) => {
      if (k === "cmdStatus") return cmdStatusHit(row, String(v));
      const range = RANGE_KEYS[k];
      if (range) {
        const r = row as Record<string, unknown>;
        return ipInRange(String(v).trim(), r[range[0]], r[range[1]]);
      }
      const want = String(v).trim().toLowerCase();
      const got = String((row as Record<string, unknown>)[k] ?? "")
        .trim()
        .toLowerCase();
      return (MATCH_MODE[k] ?? "like") === "eq"
        ? got === want
        : got.includes(want);
    })
  );
}

export interface ViewStatRow {
  total: number;
  success: number;
  fail: number;
  /** 后端返回的成功率(0~100) */
  rate: number;
  status: string;
  applicable: boolean;
  notice: string;
}

export interface ViewStat {
  total: number;
  success: number;
  fail: number;
  /** 后端返回的总成功率(0~100) */
  rate: number;
  rows: ViewStatRow[];
  scope: string;
  computedAt: string;
  source: string;
}

const EMPTY_STAT_ROW: ViewStatRow = {
  total: 0,
  success: 0,
  fail: 0,
  rate: 0,
  status: "—",
  applicable: false,
  notice: "",
};

/** 统计结果按页签顺序对齐(缺失页签填 0) */
export function toViewStat(
  strategies: StrategySpec[],
  data: StatResult | null
): ViewStat {
  const byKey = new Map((data?.rows || []).map((r) => [r.key, r]));
  return {
    total: data?.total ?? 0,
    success: data?.success ?? 0,
    fail: data?.fail ?? 0,
    rate: data?.rate ?? 0,
    scope: data?.scope || "",
    computedAt: data?.computedAt || "",
    source: data?.source || "",
    rows: strategies.map((s) => {
      const r = byKey.get(s.key);
      if (!r) return { ...EMPTY_STAT_ROW };
      return {
        total: r.total ?? 0,
        success: r.success ?? 0,
        fail: r.fail ?? 0,
        rate: r.rate ?? 0,
        status: r.status || "—",
        applicable: !!r.applicable,
        notice: r.notice || "",
      };
    }),
  };
}
