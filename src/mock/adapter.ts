/**
 * 全量后端接口 Mock 适配器
 *
 * 挂载在 src/utils/request.ts 的 axios 实例上，拦截所有请求并返回
 * 与真实后端一致的 { code, msg, data, timestamp } 统一响应体。
 *
 * 关闭方式：在 .env.development / .env.production 中设置 VITE_ENABLE_MOCK=false
 * 即可恢复请求真实后端，无需改动任何业务 API 文件。
 */
import { CanceledError, type AxiosAdapter, type InternalAxiosRequestConfig } from "axios";
import qs from "qs";
import {
  DEMO_SYSTEM_INFO,
  STRATEGY_BY_KEY,
  formatTime,
  makeActiveResourceRow,
  makeBatchRow,
  makeCommandId,
  makeCommandRow,
  makeFlowFileRecord,
  makeLogRow,
  makePaginated,
  makePolicyRow,
  makePolicyStats,
} from "./data";

type Dict = Record<string, any>;

function abortable(config: InternalAxiosRequestConfig, ms: number): Promise<void> {
  const signal = config.signal;
  if (signal?.aborted) return Promise.reject(new CanceledError());
  return new Promise((resolve, reject) => {
    let timer: ReturnType<typeof setTimeout>;
    const cleanup = () => {
      clearTimeout(timer);
      signal?.removeEventListener?.("abort", onAbort);
      if (signal) signal.onabort = null;
    };
    const onAbort = () => {
      cleanup();
      reject(new CanceledError());
    };
    timer = setTimeout(() => {
      cleanup();
      resolve();
    }, ms);
    if (signal) {
      if (signal.addEventListener) {
        signal.addEventListener("abort", onAbort, { once: true });
      } else {
        signal.onabort = onAbort;
      }
    }
  });
}

function parseBody(data: unknown): Dict {
  if (!data) return {};
  if (typeof data === "string") {
    try {
      return JSON.parse(data) as Dict;
    } catch {
      return {};
    }
  }
  if (typeof data === "object") return data as Dict;
  return {};
}

function queryOf(params: unknown): Dict {
  if (!params || typeof params !== "object") return {};
  const parsed = qs.parse(qs.stringify(params)) as Dict;
  return parsed || {};
}

function pathOf(config: InternalAxiosRequestConfig): string {
  const base = (config.baseURL || "").replace(/\/+$/, "");
  let url = config.url || "";
  const qIndex = url.indexOf("?");
  if (qIndex >= 0) url = url.slice(0, qIndex);
  if (base && url.startsWith(base)) url = url.slice(base.length);
  return url.startsWith("/") ? url : `/${url}`;
}

function wrap(config: InternalAxiosRequestConfig, data: unknown, headers: Dict = {}) {
  return {
    data: { code: 0, msg: "success", data, timestamp: Date.now() },
    status: 200,
    statusText: "OK",
    headers: { "content-type": "application/json;charset=utf-8", ...headers },
    config,
    request: { mock: true },
  };
}

function raw(
  config: InternalAxiosRequestConfig,
  data: Blob,
  headers: Dict = {}
) {
  return {
    data,
    status: 200,
    statusText: "OK",
    headers,
    config,
    request: { mock: true },
  };
}

/** 通用高级检索条件过滤：仅对可识别字段做包含匹配，避免误清空列表 */
function applyConditions<T extends Dict>(rows: T[], conditions?: Dict[]): T[] {
  if (!Array.isArray(conditions) || !conditions.length) return rows;
  return rows.filter((row) =>
    conditions.every((cond) => {
      if (!cond || !cond.field || cond.value === undefined || cond.value === "") return true;
      if (cond.operator === "IS_NULL" || cond.operator === "IS_EMPTY") {
        return row[cond.field] === undefined || row[cond.field] === null || row[cond.field] === "";
      }
      if (cond.operator === "IS_NOT_NULL" || cond.operator === "IS_NOT_EMPTY") {
        return row[cond.field] !== undefined && row[cond.field] !== null && row[cond.field] !== "";
      }
      if (!(cond.field in row)) return true;
      const target = String(row[cond.field] ?? "");
      const needle = String(cond.value);
      if (cond.operator === "EQ" || cond.operator === "IN") return target === needle;
      if (cond.operator === "NEQ" || cond.operator === "NOT_IN") return target !== needle;
      return target.toLowerCase().includes(needle.toLowerCase());
    })
  );
}

function pagination(body: Dict): { pageNo: number; pageSize: number } {
  const base = body.basePageParam || {};
  return {
    pageNo: Number(base.pageNo ?? base.pageNum ?? body.pageNum ?? 1),
    pageSize: Number(base.pageSize ?? body.pageSize ?? 20),
  };
}

/* ============================================================
 * 内存态数据集（刷新页面重置；同一次会话内增删改可见）
 * ============================================================ */
const commandDatasets = new Map<string, Dict[]>();
const logDatasets = new Map<string, Dict[]>();
const activeDatasets = new Map<string, Dict[]>();
const policyDatasets = new Map<string, Dict[]>();
const batchDataset = makeBatchList();
const flowFileDataset = Array.from({ length: 48 }, (_, i) => makeFlowFileRecord(i));
let uploadedFiles: Dict[] = [];

function makeCommandList(type: string): Dict[] {
  return Array.from({ length: 64 }, (_, i) => makeCommandRow(type, i));
}

function makeLogList(type: string): Dict[] {
  return Array.from({ length: 72 }, (_, i) => makeLogRow(type, i));
}

function makeActiveList(view: string): Dict[] {
  return Array.from({ length: 60 }, (_, i) => makeActiveResourceRow(view as "domain" | "ip" | "url", i));
}

function makePolicyList(key: string): Dict[] {
  const spec = STRATEGY_BY_KEY.get(key) || Array.from(STRATEGY_BY_KEY.values())[0];
  return Array.from({ length: 42 }, (_, i) => makePolicyRow(spec, i));
}

function makeBatchList(): Dict[] {
  return Array.from({ length: 24 }, (_, i) => makeBatchRow(i));
}

function commands(type: string): Dict[] {
  let list = commandDatasets.get(type);
  if (!list) {
    list = makeCommandList(type);
    commandDatasets.set(type, list);
  }
  return list;
}

function logs(type: string): Dict[] {
  let list = logDatasets.get(type);
  if (!list) {
    list = makeLogList(type);
    logDatasets.set(type, list);
  }
  return list;
}

function activeResources(view: string): Dict[] {
  let list = activeDatasets.get(view);
  if (!list) {
    list = makeActiveList(view);
    activeDatasets.set(view, list);
  }
  return list;
}

function policies(key: string): Dict[] {
  let list = policyDatasets.get(key);
  if (!list) {
    list = makePolicyList(key);
    policyDatasets.set(key, list);
  }
  return list;
}

function demoBlob(content: string, type: string, filename: string): { blob: Blob; headers: Dict } {
  const blob = new Blob([content], { type });
  return {
    blob,
    headers: {
      "content-type": type,
      "content-disposition": `attachment; filename=${encodeURIComponent(filename)}`,
      "x-file-usage": "preview",
    },
  };
}

/** 生成一个可被 <img> 直接显示的 SVG 图标（用于 mock 系统 Logo 下载） */
const MOCK_LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#2C43FF"/><circle cx="32" cy="32" r="16" fill="none" stroke="#4DE3C6" stroke-width="4"/><circle cx="32" cy="32" r="5" fill="#FFFFFF"/></svg>`;

/* ============================================================
 * 路由分发
 * ============================================================ */
async function handle(config: InternalAxiosRequestConfig): Promise<any> {
  await abortable(config, 90);

  const method = (config.method || "get").toLowerCase();
  const path = pathOf(config);
  const body = parseBody(config.data);
  const query = queryOf(config.params);

  // 系统信息
  if (path === "/api/system/info" && method === "get") {
    return wrap(config, DEMO_SYSTEM_INFO);
  }

  // 策略查询
  if (path === "/api/policy/query" && method === "post") {
    const rawType = String(body.type || "monitor");
    const numeric = Number(rawType);
    const spec = Number.isFinite(numeric) && numeric >= 1 && numeric <= STRATEGY_BY_KEY.size
      ? Array.from(STRATEGY_BY_KEY.keys())[numeric - 1]
      : rawType;
    const { pageNo, pageSize } = pagination(body);
    const rows = policies(String(spec));
    return wrap(config, makePaginated(rows, pageNo, pageSize));
  }
  if (path === "/api/policy/stats" && method === "get") {
    const mode = query.mode === "bydev" ? "bydev" : "all";
    return wrap(config, makePolicyStats(mode, query.deviceIp ? String(query.deviceIp) : undefined));
  }

  // 导入批次
  if (path === "/api/commands/batches/advanced/page" && method === "post") {
    const { pageNo, pageSize } = pagination(body);
    return wrap(config, makePaginated(applyConditions(batchDataset, body.conditions), pageNo, pageSize));
  }
  const batchSync = /^\/api\/commands\/batches\/([^/]+)\/sync$/.exec(path);
  if (batchSync && method === "post") {
    return wrap(config, { deviceCount: 3, updatedCommands: 6, finishedCommands: 4 });
  }
  const batchItem = /^\/api\/commands\/batches\/([^/]+)$/.exec(path);
  if (batchItem) {
    const batchNo = decodeURIComponent(batchItem[1]);
    if (method === "get") {
      return wrap(config, batchDataset.find((b) => b.batchNo === batchNo) || makeBatchRow(0));
    }
    if (method === "delete") {
      const dryRun = query.dryRun === "true" || query.dryRun === true;
      const result = { batchNo, cmdType: "collect", dryRun, commandCount: 12, ackCount: 12, batchCount: 1 };
      if (!dryRun && query.confirm === "true") {
        const idx = batchDataset.findIndex((b) => b.batchNo === batchNo);
        if (idx >= 0) batchDataset.splice(idx, 1);
      }
      return wrap(config, result);
    }
  }

  // 指令列表分页（必须在单条详情之前匹配）
  const commandPage = /^\/api\/commands\/([^/]+)\/advanced\/page$/.exec(path);
  if (commandPage && method === "post") {
    const { pageNo, pageSize } = pagination(body);
    return wrap(config, makePaginated(applyConditions(commands(commandPage[1]), body.conditions), pageNo, pageSize));
  }
  const commandXml = /^\/api\/commands\/([^/]+)\/([^/]+)\/xml$/.exec(path);
  if (commandXml && method === "get") {
    const [, type, id] = commandXml;
    const row = commands(type).find((c) => String(c.commandId) === id);
    return wrap(config, row?.rawXml || `<?xml version="1.0" encoding="UTF-8"?>\n<Command commandId="${id}" type="${type}" />`);
  }
  const commandBatchDelete = /^\/api\/commands\/([^/]+)\/batch-delete$/.exec(path);
  if (commandBatchDelete && method === "post") {
    const ids = new Set((body.commandIds || []).map(String));
    const list = commands(commandBatchDelete[1]);
    const before = list.length;
    for (let i = list.length - 1; i >= 0; i--) {
      if (ids.has(String(list[i].commandId))) list.splice(i, 1);
    }
    return wrap(config, {
      requested: ids.size,
      successCount: before - list.length,
      failedCount: 0,
      deletedCount: before - list.length,
      allAccepted: true,
      items: Array.from(ids).map((commandId) => ({ commandId, success: true })),
    });
  }
  const commandImport = /^\/api\/commands\/([^/]+)\/import$/.exec(path);
  if (commandImport && method === "post") {
    return wrap(config, {
      fileName: "demo-import.csv",
      batchNo: `B${formatTime(0).replace(/[-: ]/g, "")}001`,
      dataRows: 24,
      skippedRows: 2,
      commandCount: 22,
      successCount: 22,
      failedCount: 0,
      costMs: 126,
      subFileCount: 1,
      errors: [],
    });
  }
  const commandTemplate = /^\/api\/commands\/([^/]+)\/template$/.exec(path);
  if (commandTemplate && method === "get") {
    const file = demoBlob(
      "commandId,version,source,idcId,operationType\n2026110100001,3.2,101,A1.B1-DEMO01,0\n",
      "text/csv;charset=utf-8",
      `${commandTemplate[1]}-template.csv`
    );
    return raw(config, file.blob, file.headers);
  }
  const commandData = /^\/api\/commands\/([^/]+)\/data$/.exec(path);
  if (commandData && method === "delete") {
    const type = commandData[1];
    const types = type === "all" ? Array.from(commandDatasets.keys()) : [type];
    const dryRun = query.dryRun === "true" || query.dryRun === true;
    const count = types.reduce((acc, t) => acc + commands(t).length, 0);
    if (!dryRun && query.confirm === "true") {
      types.forEach((t) => commands(t).splice(0));
    }
    return wrap(config, { type, dryRun, commandCount: count, batchCount: count, ackCount: count });
  }
  const commandItem = /^\/api\/commands\/([^/]+)\/([^/]+)$/.exec(path);
  if (commandItem) {
    const [, type, id] = commandItem;
    if (method === "get") {
      return wrap(config, commands(type).find((c) => String(c.commandId) === id) || makeCommandRow(type, 1));
    }
    if (method === "delete") {
      const list = commands(type);
      const idx = list.findIndex((c) => String(c.commandId) === id);
      if (idx >= 0) list.splice(idx, 1);
      return wrap(config, { commandId: id, deleted: true });
    }
  }
  const commandRoot = /^\/api\/commands\/([^/]+)$/.exec(path);
  if (commandRoot && (method === "post" || method === "put")) {
    const type = commandRoot[1];
    const list = commands(type);
    const id = Number(body.commandId) || makeCommandId(list.length + 100);
    const row = { ...makeCommandRow(type, list.length), ...body, commandId: id, updateTime: formatTime(0) };
    if (method === "put") {
      const idx = list.findIndex((c) => String(c.commandId) === String(id));
      if (idx >= 0) list[idx] = row;
      else list.unshift(row);
    } else {
      list.unshift(row);
    }
    return wrap(config, { commandId: id, success: true });
  }

  // 日志与流量文件
  if (path === "/api/logs/flow-files/advanced/page" && method === "post") {
    const { pageNo, pageSize } = pagination(body);
    return wrap(config, makePaginated(flowFileDataset, pageNo, pageSize));
  }
  if (path === "/api/logs/flow-files/download" && method === "get") {
    const file = demoBlob("mock flow file content", "application/zip", "demo-flow.zip");
    return raw(config, file.blob, file.headers);
  }
  const logPage = /^\/api\/logs\/([^/]+)\/advanced\/page$/.exec(path);
  if (logPage && method === "post") {
    const { pageNo, pageSize } = pagination(body);
    return wrap(config, makePaginated(applyConditions(logs(logPage[1]), body.conditions), pageNo, pageSize));
  }
  const logItem = /^\/api\/logs\/([^/]+)\/([^/]+)$/.exec(path);
  if (logItem && method === "get") {
    return wrap(config, logs(logItem[1]).find((r) => String(r.logId) === logItem[2]) || makeLogRow(logItem[1], 1));
  }

  // 活跃资源统计
  const activePage = /^\/api\/active-resource\/([^/]+)\/page$/.exec(path);
  if (activePage && method === "post") {
    const { pageNo, pageSize } = pagination(body);
    return wrap(config, makePaginated(activeResources(activePage[1]), pageNo, pageSize));
  }

  // 文件服务
  if (path === "/api/v1/files" && method === "delete") {
    return wrap(config, { deleted: true, filePath: query.filePath || "" });
  }
  if (path === "/biz/file/upload" && method === "post") {
    const info = {
      name: "demo-upload.png",
      url: "/mock/files/demo-upload.png",
      ossId: Date.now(),
    };
    uploadedFiles.push(info);
    return wrap(config, info);
  }
  if (path === "/biz/file/download/ossId" && method === "get") {
    const file = demoBlob(MOCK_LOGO_SVG, "image/svg+xml", "demo-image.svg");
    return raw(config, file.blob, file.headers);
  }
  if (path.includes("/file/download") && method === "get") {
    // request.ts 对该路径直接返回 apiData（供系统 Logo 使用）
    return raw(config, new Blob([MOCK_LOGO_SVG], { type: "image/svg+xml" }), {
      "content-type": "image/svg+xml",
    });
  }

  // 未显式声明的接口：返回成功空数据，保证页面不因未定义端点报错
  console.info(`[mock] fallback: ${method.toUpperCase()} ${path}`, { body, query });
  return wrap(config, {});
}

export const mockAdapter: AxiosAdapter = (config) =>
  handle(config as InternalAxiosRequestConfig).catch((error) => {
    if (error instanceof CanceledError || config.signal?.aborted) {
      return Promise.reject(new CanceledError());
    }
    return Promise.reject(error);
  });
