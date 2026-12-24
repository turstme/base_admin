import type { AxiosRequestConfig } from "axios";
import request from "@/utils/request";
import type { PageResult, QueryCondition } from "./command";

/**
 * ============================================================
 * 指令管理 / 批量导入任务(批次)
 * ------------------------------------------------------------
 * 每次批量导入生成一个批次(batchNo), 任务列表用于跟踪该批次内
 * 指令的下发状态, 并支持手动触发同步。
 *
 * 契约来自后端 OpenAPI(doc.html):
 *   POST /api/commands/batches/advanced/page   分页查询
 *   POST /api/commands/batches/{batchNo}/sync  手动同步
 *   GET  /api/commands/batches/{batchNo}       批次详情
 *
 * 可检索字段白名单(其余字段 400): batchNo / cmdType / cmdStatus(别名 status)
 * ============================================================
 */

type Api = <T>(config: AxiosRequestConfig) => Promise<T>;
const api = request as unknown as Api;

/** 导入批次(后端 CommandBatch) */
export interface ImportTaskRow {
  /** 批次号: B + yyyyMMddHHmmss + 3 位序号 */
  batchNo?: string;
  /** 指令类型: collect / monitor / filter / nofilter / blacklist / baseinfo */
  cmdType?: string;
  /** 来源文件名 */
  fileName?: string;
  /** 本批次成功入库的指令条数 */
  total?: number;
  /**
   * 下发状态: 纯状态码, 或按设备回传 "设备IP=状态码"(多台设备分隔),
   * 解析与展示统一走 command.ts 的 parseCmdStatus / CmdStatusCell。
   */
  cmdStatus?: string;
  /** 批次下发完成时间(指令判定基准) */
  dispatchTime?: string;
  /** 最近一次状态刷新时间(定时任务每分钟一次 / 手动同步) */
  refreshTime?: string;
  /** 导入阶段解析失败的指令条数 */
  failedCount?: number;
  /** 创建时间 */
  createTime?: string;
  /** 更新时间 */
  updateTime?: string;
}

/** 手动同步结果 */
export interface BatchSyncResult {
  /** 本次同步涉及的设备数 */
  deviceCount?: number;
  /** 状态有变化的指令数 */
  updatedCommands?: number;
  /** 已到终态(生效中 / 下发失败 / 已失效)的指令数 */
  finishedCommands?: number;
}

/** 导入任务(批次)分页查询 */
export const getImportTaskPage = (data: {
  basePageParam: { pageNo: number; pageSize: number };
  conditions?: QueryCondition[];
}) =>
  api<PageResult<ImportTaskRow>>({
    url: "/api/commands/batches/advanced/page",
    method: "post",
    data,
  });

/** 批次详情 */
export const getImportTaskDetail = (batchNo: string) =>
  api<ImportTaskRow>({
    url: `/api/commands/batches/${batchNo}`,
    method: "get",
  });

/** 手动同步某个导入批次 */
export const syncImportTask = (batchNo: string) =>
  api<BatchSyncResult>({
    url: `/api/commands/batches/${batchNo}/sync`,
    method: "post",
  });
