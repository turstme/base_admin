import type { AxiosRequestConfig } from "axios";
import request from "@/utils/request";

/**
 * ============================================================
 * 日志管理 / 活跃资源访问量统计(接口规范 2.2.9)
 * ------------------------------------------------------------
 * 对齐后端 OpenAPI: http://backend.example.com:18080/v3/api-docs
 *   POST /api/active-resource/domain/page  域名活跃资源聚合分页
 *   POST /api/active-resource/ip/page      IP 活跃资源聚合分页
 *   POST /api/active-resource/url/page     URL 活跃资源聚合分页
 *
 * 三个接口共用同一份请求体与行结构, 差异只在聚合维度与受支持的检索项:
 * - domain: 活跃域名 + IP + 方向, 检索 时间范围 / 活跃域名 / 顶级域名 / 机房ID;
 * - ip:     活跃IP + IP + 方向 + 端口, 检索 时间范围 / 活跃IP / 机房ID / 方向 / 端口;
 * - url:    URL + IP + 方向, 检索 时间范围 / URL / 机房ID / 方向。
 * ============================================================
 */

/** axios 实例的响应拦截器已解包统一响应体, 这里按业务数据类型收窄返回 */
type Api = <T>(config: AxiosRequestConfig) => Promise<T>;
const api = request as unknown as Api;

/** 三个统计视图: 域名 / IP / URL 活跃资源 */
export type ActiveStatView = "domain" | "ip" | "url";

/** 分页参数 */
export interface ActivePageParam {
  /** 页码, 从 1 开始 */
  pageNo: number;
  /** 每页条数, 上限 200 */
  pageSize: number;
}

/**
 * 聚合查询请求体
 *
 * keyword 是「主体」的模糊匹配: 域名视图匹配活跃域名, IP 视图匹配活跃 IP,
 * URL 视图匹配 URL, 因此三个视图共用一个字段。
 */
export interface ActiveResourceQueryRequest {
  basePageParam: ActivePageParam;
  /** 首次发现时间起, yyyy-MM-dd HH:mm:ss */
  startTime?: string;
  /** 首次发现时间止, yyyy-MM-dd HH:mm:ss */
  endTime?: string;
  /** 主体值模糊匹配 */
  keyword?: string;
  /** 顶级域名, 仅域名资源支持 */
  topDomain?: string;
  /** 机房 ID */
  houseId?: number;
  /** 流量类型: 1 入向, 2 出向 */
  trafficType?: number;
  /** 应用端口, 仅 IP 资源支持 */
  port?: number;
}

/**
 * 聚合统计行
 *
 * domain 是「主体」的通用字段: 域名视图为活跃域名, IP 视图为活跃 IP,
 * URL 视图为 URL; 对应 IP 统一在 ip 里, 只有 IP 视图会返回 port。
 */
export interface ActiveResourceStatRow {
  /** 主体: 活跃域名 / 活跃 IP / URL */
  domain?: string;
  /** 顶级域名 */
  topDomain?: string;
  /** 对应 IP 地址 */
  ip?: string;
  /** 应用端口, 仅 IP 资源返回 */
  port?: number;
  /** 流量类型: 1 入向, 2 出向 */
  trafficType?: number;
  /** 首次发现时间 */
  firstTime?: string;
  /** 最后发现时间 */
  lastTime?: string;
  /** 标题 */
  title?: string;
  /** 机房 ID */
  houseId?: number;
  /** 统计更新时间 */
  updateTime?: string;
  /** 访问量 */
  visitsCount?: number;
}

/** 聚合分页结果 */
export interface ActiveResourcePageResult {
  total: number;
  pageNum: number;
  pageSize: number;
  list: ActiveResourceStatRow[];
}

/** 活跃资源聚合分页(POST /api/active-resource/{view}/page) */
export const getActiveResourcePage = (
  view: ActiveStatView,
  data: ActiveResourceQueryRequest
) =>
  api<ActiveResourcePageResult>({
    url: `/api/active-resource/${view}/page`,
    method: "post",
    data,
  });
