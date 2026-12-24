import { ElMessage } from "element-plus";
import { downloadByHelfAndName } from "@/utils";
import { getCommandTemplateBlob } from "./command";
import type { ImportableCommandType } from "./command";

/**
 * ============================================================
 * 指令管理 / 指令导入模板
 * ------------------------------------------------------------
 * 五类指令后端都提供模板下载接口, 基础信息下发指令同步开放:
 *   GET /api/commands/{collect|filter|monitor|nofilter|blacklist|baseinfo}/template
 * 模板文件名与后缀完全沿用后端 Content-Disposition, 前端不改名不改格式。
 * ============================================================ */

/** 指令类型, 与指令管理下的各类指令页一一对应 */
export type CommandTemplateType =
  | "traffic"
  | "filter"
  | "monitor"
  | "noFilter"
  | "blacklist"
  | "baseInfo";

/** 前端页面用词 → 后端路径变量 */
const BACKEND_TYPE: Record<CommandTemplateType, ImportableCommandType> = {
  traffic: "collect",
  filter: "filter",
  monitor: "monitor",
  noFilter: "nofilter",
  blacklist: "blacklist",
  baseInfo: "baseinfo",
};

/** 前端页面用词 → 后端路径变量 */
export const toBackendCommandType = (type: CommandTemplateType) =>
  BACKEND_TYPE[type];

/** 兜底: 后端没给文件名时, 按响应 MIME 定后缀, 不改写后端返回的名字/格式 */
const EXT_BY_MIME: Record<string, string> = {
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": ".xlsx",
  "application/vnd.ms-excel": ".xls",
  "text/csv": ".csv",
  "application/zip": ".zip",
};

const fallbackFileName = (blob: Blob) => {
  const mime = (blob.type || "").split(";")[0].trim();
  return `指令导入模板${EXT_BY_MIME[mime] || ""}`;
};

/**
 * 下载指令导入模板
 *
 * 文件名与后缀完全沿用后端 Content-Disposition, 前端不改名不改格式。
 */
export const downloadImportTemplate = async (type: CommandTemplateType) => {
  const { blob, fileName } = await getCommandTemplateBlob(
    toBackendCommandType(type)
  );
  downloadByHelfAndName(
    URL.createObjectURL(blob),
    fileName || fallbackFileName(blob)
  );
  ElMessage.success("模板下载成功");
};
