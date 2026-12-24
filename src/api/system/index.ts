import type { AxiosRequestConfig } from "axios";
import request from "@/utils/request";

/**
 * ============================================================
 * 系统信息 / 运维监控入口
 * ------------------------------------------------------------
 * 对齐后端 OpenAPI: http://backend.example.com:18081/v3/api-docs
 *   GET /api/system/info  系统信息(应用信息 / 设备台账 / Grafana 地址)
 *
 * Grafana 地址一律由后端按部署环境下发, 前端不再写死 localhost:3000:
 * 生产环境里 localhost:3000 指向的是「浏览器所在的那台机器」,
 * 也就是客户端的机器, 而不是 Grafana 服务器。
 * ============================================================
 */

/** axios 实例的响应拦截器已解包统一响应体, 这里按业务数据类型收窄返回 */
type Api = <T>(config: AxiosRequestConfig) => Promise<T>;
const api = request as unknown as Api;

export interface SystemDevice {
  code: string;
  ip: string;
}

export interface SystemInfo {
  appName: string;
  specVersion: string;
  cuEnabled: boolean;
  /** Grafana 面板地址, 由后端按环境配置下发 */
  grafanaUrl?: string;
  /** Grafana 面板名称, 随 grafanaUrl 一起下发 */
  grafanaName?: string;
  devices: SystemDevice[];
}

/** 系统信息(含设备台账 / Grafana 地址) */
export const getSystemInfo = () =>
  api<SystemInfo>({
    url: "/api/system/info",
    method: "get",
  });

/** 同源兜底路径: nginx / vite 已把 /grafana/ 反代到 Grafana 服务器 */
export const GRAFANA_PROXY_ENTRY = "/grafana/";

export interface GrafanaEntry {
  url: string;
  name: string;
  /** api: 后端下发; proxy: 后端没给可用地址, 退回同源反代路径 */
  source: "api" | "proxy";
  /** 后端下发了但不可用的原始地址(本轮: 回环地址) */
  rejected?: string;
}

/** localhost / 127.0.0.1 / ::1 指向浏览器所在机器, 生产环境必然打不开 Grafana */
export function isLoopbackUrl(raw: string) {
  try {
    // 无协议头时按 http 解析, 兼容后端只下发 host:port 的写法
    const url = new URL(/^[a-z][\w+.-]*:/i.test(raw) ? raw : `http://${raw}`);
    const host = url.hostname.replace(/^\[|\]$/g, "").toLowerCase();
    return (
      host === "localhost" ||
      host === "::1" ||
      host === "0.0.0.0" ||
      /^127\./.test(host)
    );
  } catch {
    return false;
  }
}

let cachedEntry: GrafanaEntry | null = null;
let inflight: Promise<GrafanaEntry> | null = null;

/**
 * 取 Grafana 入口地址(带进程内缓存, 多个页面共用一次请求)。
 *
 * 后端没配 grafanaUrl 或配成回环地址时, 退回同源 /grafana/ 反代路径;
 * 绝不退到 localhost, 否则生产环境会打开客户端本机的 3000 端口。
 */
export function getGrafanaEntry(force = false): Promise<GrafanaEntry> {
  if (force) {
    cachedEntry = null;
    inflight = null;
  }
  if (cachedEntry) return Promise.resolve(cachedEntry);
  if (inflight) return inflight;

  inflight = getSystemInfo()
    .then((info): GrafanaEntry => {
      const raw = (info.grafanaUrl || "").trim();
      const name = (info.grafanaName || "").trim();
      if (!raw) {
        return { url: GRAFANA_PROXY_ENTRY, name, source: "proxy" };
      }
      if (isLoopbackUrl(raw)) {
        return {
          url: GRAFANA_PROXY_ENTRY,
          name,
          source: "proxy",
          rejected: raw,
        };
      }
      return { url: raw, name, source: "api" };
    })
    .then((entry) => {
      cachedEntry = entry;
      return entry;
    })
    .finally(() => {
      inflight = null;
    });

  return inflight;
}