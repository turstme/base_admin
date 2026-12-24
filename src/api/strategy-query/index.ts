import type { AxiosRequestConfig } from "axios";
import request from "@/utils/request";

/**
 * ============================================================
 * 策略查询 / 策略规则检索
 * ------------------------------------------------------------
 * 对齐后端 OpenAPI: http://backend.example.com:18081/v3/api-docs
 *   POST /api/policy/query   策略分页检索(12 个页签共用)
 *   GET  /api/policy/stats   规则数量统计(全部设备 / 单台设备)
 *   GET  /api/system/info    系统信息(含设备台账)
 *
 * 页签结构(检索条件/列表列/详情分组)由前端 ../views/strategy-query/spec.ts 静态定义,
 * 后端 /api/policy/meta 不再调用。
 *
 * 统一响应体 { code, msg, data, timestamp }: code === 0 成功,
 * 其余为业务失败, 由 axios 响应拦截器统一 reject 并提示 msg。
 * ============================================================
 */

/** axios 实例的响应拦截器已解包统一响应体, 这里按业务数据类型收窄返回 */
type Api = <T>(config: AxiosRequestConfig) => Promise<T>;
const api = request as unknown as Api;

/** 页签的键(与后端 type 枚举一致; 代码表数据格式页签已移除) */
export type PolicyType =
  | "monitor"
  | "filter"
  | "collect"
  /** 代码表发布指令(后端 type 为 codelist, 不是 codepub) */
  | "codelist"
  | "nofilter"
  | "blacklist"
  | "batch"
  | "baseinfo"
  | "houseinfo"
  | "domaincycle";

/** 单台设备在某条策略上的状态 */
export interface DeviceStatus {
  code: string;
  ip: string;
  /** 0 未回执 / 1 待下发 / 2 生效中 / 3 下发失败 / 4 已失效 / 5 未生效 */
  status: string;
  statusText: string;
  /** db 库内状态 / cu 实时状态 */
  source?: string;
  failReason?: string;
  operate?: string;
}

/** 策略行(指令级或规则级, 取决于后端是否命中规则投影) */
export interface PolicyRow {
  id: string;
  commandId: string;
  status: string;
  statusText: string;
  statusSource?: string;
  notice?: string;
  devices: DeviceStatus[];
  rules: Record<string, unknown>[];
  values: Record<string, unknown>;
}

export interface PageResult<T> {
  total: number;
  pages?: number;
  pageNum?: number;
  pageSize?: number;
  list: T[];
}

export interface PolicyQueryRequest {
  /** 页签键, 也接受数字字符串 "1".."12" */
  type: PolicyType | string;
  /** 单台设备过滤, 传设备台账里的 IP */
  deviceIp?: string;
  /** 检索条件: 键取 spec.ts 中 fields[].c; 日期型用 `${c}From` / `${c}To` */
  conditions?: Record<string, string | number>;
  /** 页码, 从 1 开始 */
  pageNum: number;
  /** 每页条数, 1..500(实测服务端单页上限 200) */
  pageSize: number;
  /** true 时逐行回查 cu 实时状态(较慢) */
  refreshStatus?: boolean;
}

export interface StatRow {
  key: PolicyType;
  no: number;
  name: string;
  total: number;
  success: number;
  fail: number;
  rate: number;
  /** 部分成功 / 全部失败 / 未下发执行 / — */
  status: string;
  /** 仅统计规则数时 > 0 */
  ruleOnly?: number;
  /** 该页签是否参与统计 */
  applicable: boolean;
  notice?: string;
}

export interface StatResult {
  mode: "all" | "bydev";
  deviceCode?: string;
  deviceIp?: string;
  /** db 库内统计 / cu 实时统计 */
  source?: string;
  total: number;
  success: number;
  fail: number;
  rate: number;
  computedAt?: string;
  /** 统计范围说明 */
  scope?: string;
  notice?: string;
  rows: StatRow[];
}

// 系统信息类型统一由 @/api/system 定义(含 grafanaUrl / grafanaName), 此处仅转出, 避免两处漂移
export type { SystemDevice, SystemInfo } from "@/api/system";

/**
 * 策略分页检索
 *
 * signal 用于页面侧主动取消(如切换设备时中断上一次查询): 传入后不再挂载路由级取消信号,
 * 由调用方负责在组件卸载时一并 abort。
 */
export const queryPolicy = (data: PolicyQueryRequest, signal?: AbortSignal) =>
  api<PageResult<PolicyRow>>({
    url: "/api/policy/query",
    method: "post",
    data,
    signal,
  });

/**
 * 规则数量统计: mode=all 全部设备汇总, mode=bydev 需指定 deviceIp
 *
 * signal 同 queryPolicy: 传入后由调用方负责取消与卸载时 abort。
 */
export const getPolicyStats = (
  params: {
    mode: "all" | "bydev";
    deviceIp?: string;
  },
  signal?: AbortSignal
) =>
  api<StatResult>({
    url: "/api/policy/stats",
    method: "get",
    params,
    signal,
  });

/** 系统信息(设备台账 / Grafana 地址), 实现见 @/api/system */
export { getSystemInfo } from "@/api/system";
