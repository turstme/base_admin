import type { AxiosRequestConfig } from "axios";
import request from "@/utils/request";
import type { QueryCondition } from "@/utils/queryCondition";
import { useFileStore } from "@/store/modules/file";
import { updateDownloadProgress } from "@/utils/downloadProgress";

/**
 * ============================================================
 * 日志管理 / 日志列表查询接口
 * ------------------------------------------------------------
 * 对齐后端 OpenAPI: http://backend.example.com:8080/v3/api-docs
 *   POST /api/logs/{type}/advanced/page  高级检索分页
 *   GET  /api/logs/{type}/{logId}        日志详情
 *   POST /api/logs/flow-files/advanced/page  流量文件台账高级检索(独立路径, 无详情接口)
 *
 * 日志列表页(流量采集 / 过滤 / 监测 / 访问 / 审计 / 活跃IP / 活跃URL)共用本文件,
 * 差异只在路径变量 {type} 与各自的字段白名单; 时间字段差异(accessTime /
 * gatherTime / findIpListFirstTime)在各自的 Row 类型里体现。
 * ============================================================
 */

/** axios 实例的响应拦截器已解包统一响应体, 这里按业务数据类型收窄返回 */
type Api = <T>(config: AxiosRequestConfig) => Promise<T>;
const api = request as unknown as Api;

/**
 * 日志类型, 与后端路径变量 `{type}` 取值完全一致
 *
 * 后端实测(2026-11) GET /api/ops/log-types 返回 7 类:
 * flow-collect / monitor / filter / access / audit / active-ip / active-url
 * 注意 flow-collect 带连字符, 写成 flowCollect 会被后端判为不支持的类型。
 */
export type LogType =
  | "flow-collect"
  | "monitor"
  | "filter"
  | "access"
  | "audit"
  | "active-ip"
  | "active-url";

/** 高级检索请求体, 对应后端 GeneralPageQueryRequest */
export interface LogPageQueryRequest {
  /** ⚠️ 日志接口用 pageNo, 与指令接口简单查询的 pageNum 不同 */
  basePageParam: { pageNo: number; pageSize: number };
  /** 为空时等价于全量分页 */
  conditions?: QueryCondition[];
}

/** 高级检索分页结果, 对应后端 PageResultObject */
export interface LogPageResult<T> {
  total: number;
  pageNum: number;
  pageSize: number;
  list: T[];
}

/**
 * 日志行公共字段
 *
 * 后端 `PageResultObject.list` 在 OpenAPI 里声明为空 schema, 字段名取自
 * 各 type 的检索白名单(后端接受实体驼峰名, 列表返回同名字段)。
 * 数字类字段(日志ID / 指令编号 / 机房编号)后端为无符号整型。
 */
export interface LogRowBase {
  /** 日志ID */
  logId?: number | string;
  /** 接口版本 */
  version?: string;
  /** 指令编号 */
  commandId?: number | string;
  /** IDC 编号 */
  idcId?: string;
  /** 机房编号 */
  houseId?: number | string;
  /** 源IP */
  srcIp?: string;
  /** 目的IP */
  destIp?: string;
  /** 源端口 */
  srcPort?: number | string;
  /** 目的端口 */
  destPort?: number | string;
  /** URL */
  url?: string;
  /** 传输层协议类型 */
  protocolType?: number | string;
  /** 应用层协议类型 */
  applicationProtocol?: number | string;
  /** 业务协议类型 */
  businessProtocol?: number | string;
  /** 上报时间 */
  timeStamp?: string;
  /** 分区日期 yyyyMMdd, 后端按时间字段自动补上下界 */
  day?: number;
}

/** 流量采集日志行(flow-collect) */
export interface FlowCollectLogRow extends LogRowBase {
  /** 域名 */
  domain?: string;
  /** 访问时间(flow-collect 用 accessTime, 没有 gatherTime) */
  accessTime?: string;
  /** 采集文件列表, 规范中以 "|" 分隔 */
  pcapList?: string | string[];
}

/**
 * 监测日志行(monitor)
 * 后端白名单里传输层协议是 protocolType(数字), 域名是 domain
 */
export interface MonitorLogRow extends LogRowBase {
  /** 域名 */
  domain?: string;
  /** 流量类型(8.11) */
  trafficType?: number | string;
  /** 上报省份 */
  provinceId?: number | string;
  /** 标题 */
  title?: string;
  /** 内容 */
  content?: string;
  /** 取证时间 */
  gatherTime?: string;
  /** 累积访问量 */
  view?: number | string;
  /** 代理类型 */
  proxyType?: number | string;
  /** 代理IP */
  proxyIp?: string;
  /** 代理端口 */
  proxyPort?: number | string;
}

/**
 * 过滤日志行(filter)
 * ⚠️ 后端白名单里传输层协议是 protocol, 域名字段是 domainName,
 *    没有 protocolType / domain; 附件标题、附件文件不在白名单(列表可能不回)
 */
export interface FilterLogRow extends LogRowBase {
  /** 域名 */
  domainName?: string;
  /** 流量类型(8.11) */
  trafficType?: number | string;
  /** 上报省份 */
  provinceId?: number | string;
  /** 传输层协议类型 */
  protocol?: number | string;
  /** 标题 */
  title?: string;
  /** 内容 */
  content?: string;
  /** 取证时间 */
  gatherTime?: string;
  /** 病毒主机操作系统 */
  virusOs?: number | string;
  /** 代理类型 */
  proxyType?: number | string;
  /** 代理IP */
  proxyIp?: string;
  /** 代理端口 */
  proxyPort?: number | string;
  /** 附件标题 */
  attachTitle?: string;
  /** 附件文件 */
  attachFile?: string;
}

/**
 * 审计日志行(audit)
 * ⚠️ 审计日志的 logId 是字符串(其它三类是数字), 且没有 commandId / srcIp / destIp
 */
export interface AuditLogRow extends LogRowBase {
  /** 日志类型 */
  logType?: number | string;
  /** 设备类型 */
  deviceType?: number | string;
  /** 设备编号 */
  deviceId?: string;
  /** 用户名 */
  userName?: string;
  /** 操作内容 */
  operateContent?: string;
  /** 操作IP */
  operIp?: string;
  /** 设备IP */
  ipAddress?: string;
  /** 文件名称 */
  fileName?: string;
  /** 文件类型 */
  fileType?: number | string;
  /** 操作类型 */
  operateType?: number | string;
  /** 操作时间 */
  operateTime?: string;
}

/**
 * 访问日志行(access, 上报格式 CSV)
 *
 * ⚠️ 后端检索白名单实测(2026-11, POST /api/logs/access/advanced/page):
 *    支持 logId / version / idcId / houseId / srcIp / destIp / srcPort / destPort /
 *    url / domain / protocolType / applicationProtocol / businessProtocol /
 *    accessTime / day; 没有 commandId / timeStamp / pcapList, 这三项不能加检索项。
 */
export interface AccessLogRow extends LogRowBase {
  /** 域名 */
  domain?: string;
  /** 访问时间(后端为 LocalDateTime) */
  accessTime?: string;
}

/**
 * 活跃IP和域名资源统计信息行(active-ip, 接口规范 9.4.1.9 表 9-4-11)
 *
 * ⚠️ 后端检索白名单只有表 9-4-11 的 16 个上报节点 + day, 没有 logId /
 *    commandId / srcIp / destIp / timeStamp / url / content; 传输层协议字段名
 *    是 protocol(不是 protocolType), 与流采/监测日志不同。
 */
export interface ActiveIpLogRow {
  /** 接口版本(3.2) */
  version?: string;
  /** 省ID */
  provinceId?: number | string;
  /** IDC/ISP经营者ID */
  idcId?: string;
  /** 机房ID */
  houseId?: number | string;
  /** 在线活跃的域名(只有活跃IP时填活跃IP) */
  findDomainListDomain?: string;
  /** 活跃IP对应IP地址 */
  ip?: string;
  /** 活跃域名对应IP地址 */
  ipdomain?: string;
  /** 应用端口 */
  port?: number | string;
  /** 流量类型(1入向 / 2出向) */
  trafficType?: number | string;
  /** 传输层协议类型 */
  protocol?: number | string;
  /** 应用层协议类型(8.12) */
  applicationProtocol?: number | string;
  /** 业务协议类型(8.13) */
  businessProtocol?: number | string;
  /** 首次采集时间 */
  findIpListFirstTime?: string;
  /** 最后活跃时间 */
  findIpListLastTime?: string;
  /** 标题(规范要求 base64 编码) */
  title?: string;
  /** 访问量(当天累积) */
  visitsCount?: number | string;
  /** 分区日期 yyyyMMdd */
  day?: number;
}

/**
 * 活跃URL资源统计信息行(active-url, 接口规范 9.4.1.10 表 9-4-12)
 *
 * ⚠️ 没有 findDomainListDomain / ipdomain / port / protocol / businessProtocol,
 *    url / referer / location / title / content 按规范是 base64 编码。
 */
export interface ActiveUrlLogRow {
  /** 接口版本(3.2) */
  version?: string;
  /** 省ID */
  provinceId?: number | string;
  /** IDC/ISP经营者ID */
  idcId?: string;
  /** 机房ID(无法明确到机房时可为空) */
  houseId?: number | string;
  /** 对应IP地址(目的IP) */
  ip?: string;
  /** 在线活跃的URL地址(base64) */
  url?: string;
  /** 流量类型(1入向 / 2出向) */
  trafficType?: number | string;
  /** 应用层协议类型(8.12) */
  applicationProtocol?: number | string;
  /** 对请求中URL的原始获取方(base64) */
  referer?: string;
  /** 令客户端重定向至指定URL(base64) */
  location?: string;
  /** 标题(base64) */
  title?: string;
  /** 内容(base64, 编码前不超过 10M) */
  content?: string;
  /** 首次采集时间 */
  findIpListFirstTime?: string;
  /** 最后活跃时间 */
  findIpListLastTime?: string;
  /** 访问量(当天累积) */
  visitsCount?: number | string;
  /** 分区日期 yyyyMMdd */
  day?: number;
}

/**
 * 流量文件台账行(设计文档 2.2.8 idc_flow_file_record)
 *
 * 与其它日志不同, 这类台账没有 `{type}` 路径变量, 也没有 `{logId}` 详情接口,
 * 查询只走 POST /api/logs/flow-files/advanced/page 一个口子。
 */
export interface FlowFileRecord {
  /** 流量文件名称, 文件后缀 zip */
  flowFileName?: string;
  /** 机房编号 */
  houseId?: number | string;
  /** 数据类型代码(1 基础模块 / 2 数安模块 / 3 统一 DPI) */
  dataType?: string;
  /** 上报日期 yyyy-MM-dd */
  reportDate?: string;
  /** 指令编号, 对应流量采集管理的管理指令 ID */
  commandId?: number | string;
  /** 上报省份, 2 位省 ID */
  provinceId?: number | string;
  /** 2 位厂商编号 */
  vendorId?: number | string;
  /** 2 位设备(模块)类型 */
  deviceType?: number | string;
  /** 设备编号 */
  deviceId?: string;
  /** 文件存放路径 */
  filePath?: string;
  /** 插入时间 */
  insertTime?: string;
  /** 分区日期 yyyyMMdd */
  day?: number;
}

/** 流量文件台账高级检索分页(POST /api/logs/flow-files/advanced/page) */
export const getFlowFileAdvancedPage = (data: LogPageQueryRequest) =>
  api<LogPageResult<FlowFileRecord>>({
    url: "/api/logs/flow-files/advanced/page",
    method: "post",
    data,
  });

/** 后端直接给二进制与文件名的下载结果(前端不参与命名) */
export interface LogDownloadResult {
  /** 文件二进制 */
  blob: Blob;
  /** 后端 Content-Disposition 里的文件名(含后缀), 拿不到时为空串 */
  fileName: string;
}

/**
 * 下载流量(PCAP)文件(GET /api/logs/flow-files/download?filePath=)
 *
 * filePath 直接取台账列表行里的值(绝对路径, 或相对流量根目录的路径)。
 * 后端原样返回, 不解密不解压(zip 内是含密钥加密的 PCAP):
 * 越界返回 403、文件不存在返回 404, 且都以 HTTP 200 + 统一 JSON 错误体返回,
 * 由 request 响应拦截器解析 blob 后统一提示。
 */
export const getFlowFileBlob = (filePath: string) =>
  api<LogDownloadResult>({
    url: "/api/logs/flow-files/download",
    method: "get",
    params: { filePath },
    responseType: "blob",
    // 让响应拦截器跳过自动落盘, 由调用方决定保存的文件名
    headers: { "X-File-Usage": "preview" },
    // 流量包动辄几十上百 MB, 需要进度反馈(供 useDownloadLoading 的全屏遮罩展示)
    onDownloadProgress: (progressEvent: any) =>
      updateDownloadProgress(useFileStore(), progressEvent),
  });

/** 高级检索分页(POST /api/logs/{type}/advanced/page) */
export const getLogAdvancedPage = <T = LogRowBase>(
  type: LogType,
  data: LogPageQueryRequest
) =>
  api<LogPageResult<T>>({
    url: `/api/logs/${type}/advanced/page`,
    method: "post",
    data,
  });

/** 日志详情(GET /api/logs/{type}/{logId}) */
export const getLogDetail = <T = LogRowBase>(
  type: LogType,
  logId: number | string
) =>
  api<T>({
    url: `/api/logs/${type}/${logId}`,
    method: "get",
  });
