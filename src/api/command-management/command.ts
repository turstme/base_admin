import type { AxiosRequestConfig } from "axios";
import request from "@/utils/request";

/**
 * ============================================================
 * 指令管理 / 指令下发与查询接口
 * ------------------------------------------------------------
 * 对齐后端 OpenAPI: http://backend.example.com:18080/v3/api-docs
 *   tag = 指令管理 / CommandController
 *
 * 仅对接前端页面真实需要的接口:
 *   列表分页 / 高级检索 / 详情 / 更新 / 报文读写 /
 *   新增五类指令 / 批量导入 / 模板下载
 *
 * 不在本文件内(非前端调用面):
 *   策略下发 policy/dispatch/**、policy/status/sync
 *   运维监控 ops/**
 *   指令概览统计 commands/summary
 * ============================================================
 */

/** axios 实例的响应拦截器已解包统一响应体, 这里按业务数据类型收窄返回 */
type Api = <T>(config: AxiosRequestConfig) => Promise<T>;
const api = request as unknown as Api;

/* ============================================================
 * 指令类型
 * ============================================================ */

/**
 * 指令类型, 与后端路径变量 `{type}` 取值完全一致
 *
 * 后端实测(2026-11-12): collect / monitor / filter / nofilter / blacklist 五值均已支持。
 * 注意 nofilter 为全小写, 用 `noFilter` 会被后端判为不支持的指令类型。
 *
 * baseinfo / domaincycle 为规范 9.4.1.18 / 9.4.1.8 的另两类指令。
 * 注意「活跃资源上报周期指令」的路径变量为 domaincycle, 用 activecycle 会被后端判为
 * 不支持的指令类型(实测 500)。
 *
 * 编辑统一走 `PUT /api/commands/{type}`, commandId 放在请求体里, 没有 `{type}/{commandId}` 的 PUT。
 */
export type CommandType =
  | "collect"
  | "monitor"
  | "filter"
  | "nofilter"
  | "blacklist"
  | "baseinfo"
  | "domaincycle";

/** 后端真实支持的指令类型(当前与 CommandType 等价, 保留别名便于日后收窄) */
export type SupportedCommandType = CommandType;

/** 指令状态码: 1 待下发 / 2 生效中 / 3 下发失败 / 4 已失效 */
export const CMD_STATUS_MAP: Record<string, string> = {
  "1": "待下发",
  "2": "生效中",
  "3": "下发失败",
  "4": "已失效",
};

/** 指令状态下拉/检索选项 */
export const CMD_STATUS_OPTIONS = Object.entries(CMD_STATUS_MAP).map(
  ([value, label]) => ({ label, value })
);

/** 指令状态标签类型 */
export const getCmdStatusTag = (
  code?: string | number | null
): "success" | "warning" | "danger" | "info" => {
  const key = String(code ?? "");
  if (key === "2") return "success";
  if (key === "1") return "warning";
  if (key === "3") return "danger";
  return "info";
};

/**
 * 解析后端 cmdStatus 字段
 * 后端可能返回单状态 `"2"`, 也可能返回多设备状态 `"192.0.2.10=2,192.0.2.11=3"`
 */
export const parseCmdStatus = (
  raw?: string | null
): { deviceIp?: string; code: string; label: string }[] => {
  if (!raw) return [];
  return String(raw)
    .split(/[,，;；]/)
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item) => {
      const [left, right] = item.split("=");
      const hasIp = right !== undefined;
      const code = (hasIp ? right : left).trim();
      return {
        deviceIp: hasIp ? left.trim() : undefined,
        code,
        label: CMD_STATUS_MAP[code] || code,
      };
    });
};

/** 指令状态的纯文本表示(详情抽屉用): 多设备状态拼为 "IP 状态、IP 状态" */
export const formatCmdStatusText = (raw?: string | null): string =>
  parseCmdStatus(raw)
    .map((item) =>
      item.deviceIp ? `${item.deviceIp} ${item.label}` : item.label
    )
    .join("、");

/**
 * ruleJson 单条规则里的设备属性
 *
 * 约定(待后端实现):
 *   "device": "192.0.2.10=2,192.0.2.11=3"
 * - 字符串, 多设备以逗号分隔(兼容中文逗号/分号);
 * - 每段为 `设备IP=状态码`, 状态码与 cmdStatus 同源:
 *   1 待下发 / 2 生效中 / 3 下发失败 / 4 已失效;
 * - 规则未下发到任何设备时该属性可缺省或为空串。
 *
 * 后端命名若有变动, 先按候选 key 取, 取不到再按 "IP=状态" 格式兜底识别。
 */
const RULE_DEVICE_KEYS = [
  "device",
  /** 兼容早期文档里的中文键 */
  "设备",
  "devices",
  "deviceStatus",
  "deviceList",
  "deviceState",
  "deviceStates",
];

/** 设备串以 IPv4 开头, 形如 "192.0.2.10=2" */
const DEVICE_TEXT_RE = /^\d{1,3}(?:\.\d{1,3}){3}=/;

/** ruleJson 中单条规则 → 「设备」原始串("ip=状态,ip=状态"), 取不到返回空串 */
export const pickRuleDeviceText = (rule: Record<string, unknown>): string => {
  if (!rule) return "";
  for (const key of RULE_DEVICE_KEYS) {
    const value = rule[key];
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  for (const value of Object.values(rule)) {
    if (typeof value !== "string") continue;
    const text = value.trim();
    if (text && DEVICE_TEXT_RE.test(text)) return text;
  }
  return "";
};

/* ============================================================
 * 通用结构
 * ============================================================ */

/** 分页结果, 对应后端 PageResultObject */
export interface PageResult<T> {
  total: number;
  /** 响应固定回 pageNum(即使请求用的是 pageNo) */
  pageNum: number;
  pageSize: number;
  list: T[];
}

/* ============================================================
 * 规则 DTO
 * ============================================================ */

/** IP 段 */
export interface IpSegmentDTO {
  startIp: string;
  endIp: string;
}

/** 流量采集指令规则(表 9-4-3 rule) */
export interface CollectRuleDTO {
  /** 1-snort 规则 2-一般规则 */
  ruleType?: number;
  /** ruleType=1 时的 snort 规则内容(base64) */
  snortRule?: string;
  url?: string;
  /** 1 正向 0 负向 */
  urlPositive?: number;
  domain?: string;
  domainPositive?: number;
  /** 规则起始时间 yyyy-MM-dd HH:mm:ss */
  startTime?: string;
  endTime?: string;
  srcIp?: IpSegmentDTO;
  srcIpPositive?: number;
  destIp?: IpSegmentDTO;
  destIpPositive?: number;
  srcPort?: number;
  srcPortPositive?: number;
  destPort?: number;
  destPortPositive?: number;
  protocolType?: number;
  protocolTypePositive?: number;
  applicationProtocol?: number;
  applicationProtocolPositive?: number;
  businessProtocol?: number;
  businessProtocolPositive?: number;
  /**
   * 规则下发到的设备及其状态, 形如 `"192.0.2.10=2,192.0.2.11=3"`。
   *
   * 约定(后端待实现, 前端详情「按设备」视图依赖此字段):
   * - 字符串, 多设备以逗号分隔(兼容中文逗号/分号);
   * - 每段为 `设备IP=状态码`, 状态码与 cmdStatus 同源:
   *   1 待下发 / 2 生效中 / 3 下发失败 / 4 已失效;
   * - 规则未下发到任何设备时该属性可缺省或为空串。
   */
  device?: string;
}

/** 过滤 / 监测指令规则(表 9-4-1 rule) */
export interface RuleDTO {
  /** 规则类型, 见规范 8.7 */
  subtype?: number;
  /** subtype=14 时为 snort 规则内容(base64) */
  valueStart?: string;
  /** 仅 IP 类规则有效 */
  valueEnd?: string;
  /** 关键词匹配范围: 0 正文标题及正文 1 附件题目 2 附件正文 */
  keywordRange?: number[];
  /** 1 正向 0 负向 */
  positive?: number;
}

/* ============================================================
 * 新增指令 DTO
 * ============================================================ */

/** 流量采集指令, 对应 POST /api/commands/collect */
export interface CollectCommandDTO {
  version?: string;
  /**
   * 13 位指令 ID
   *
   * 业务裁定由后端生成; 但后端当前仍标 @NotNull(实测空值返回 400),
   * 待其去掉必填后本字段才能省略, 在此之前前端暂不传.
   */
  commandId?: number;
  source: number;
  collectType: number;
  dataArea: number;
  cycleType: number;
  rules?: CollectRuleDTO[];
  idcId: string;
  houseIds?: number[];
  userIds?: number[];
  /** 采集比例, 小数形式 0.05 表示 5% */
  proportion: number;
  collectWay: number;
  storageAmount?: number;
  saveTime?: number;
  log?: number;
  report?: number;
  dataRecovery?: number;
  protocolReport?: number;
  protocolReportType?: string;
  /** yyyy-MM-dd HH:mm:ss */
  timeStamp?: string;
  operationType?: number;
  batchNo?: string;
}

/** 过滤指令, 对应 POST /api/commands/filter */
export interface FilterCommandDTO {
  version?: string;
  provinceId?: number;
  /** 生效省市区县, 最多 8 个; 全国填 1 */
  areas?: string[];
  /** 13 位指令 ID, 待后端去掉 @NotNull 改由其生成; 见 CollectCommandDTO 说明 */
  commandId?: number;
  source: number;
  commandType: number;
  batchType?: number;
  batchRuleFile?: string;
  rules?: RuleDTO[];
  /** 是否过滤 */
  block: number;
  reason?: string;
  log: number;
  report: number;
  /** block=2/3 时必填, base64 编码的重定向地址 */
  redirect?: string;
  effectTime: string;
  expiredTime: string;
  idcId: string;
  houseIds?: number[];
  owner: string;
  visible: number;
  operationType?: number;
  level: string;
  /** yyyy-MM-dd HH:mm:ss */
  timestamp?: string;
}

/** 监测指令, 对应 POST /api/commands/monitor */
export interface MonitorCommandDTO {
  version?: string;
  provinceId?: number;
  /** 13 位指令 ID, 待后端去掉 @NotNull 改由其生成; 见 CollectCommandDTO 说明 */
  commandId?: number;
  source: number;
  commandType: number;
  batchType?: number;
  batchRuleFile?: string;
  rules?: RuleDTO[];
  effectTime: string;
  expiredTime: string;
  idcId: string;
  houseIds?: number[];
  owner: string;
  visible: number;
  operationType?: number;
  level: string;
  /** yyyy-MM-dd HH:mm:ss */
  timestamp?: string;
}

/** 免过滤网站列表指令, 对应 POST /api/commands/nofilter */
export interface NoFilterCommandDTO {
  version?: string;
  provinceId?: number;
  /** 13 位指令 ID, 待后端去掉 @NotNull 改由其生成; 见 CollectCommandDTO 说明 */
  commandId?: number;
  source: number;
  idcId: string;
  /** 0 新增 1 删除 */
  operationType?: number;
  /** 1 域名 2 IP */
  type: number;
  contents: string;
  /** 指令优先级, 二进制代码 */
  level: string;
  /** yyyy-MM-dd HH:mm:ss */
  timeStamp?: string;
}

/** 违法网站列表指令单条黑名单 */
export interface BlacklistItemDTO {
  /** 1 域名 2 IP */
  type: number;
  contents: string;
  level: string;
  reason: string;
}

/** 违法网站列表指令, 对应 POST /api/commands/blacklist */
export interface BlacklistCommandDTO {
  version?: string;
  provinceId?: number;
  /** 13 位指令 ID, 待后端去掉 @NotNull 改由其生成; 见 CollectCommandDTO 说明 */
  commandId?: number;
  source: number;
  idcId: string;
  /** 0 新增 1 删除 */
  operationType?: number;
  /**
   * 黑名单条目(上限 100 条)
   *
   * ⚠️ 字段名按通道不同, 不可混用:
   *   写(POST/PUT)   → `lists`
   *   读(列表/详情) → `listJson` + `listSummary`
   *   XML 报文      → 可重复的 `<blackList>` 节点
   */
  lists?: BlacklistItemDTO[];
  /** yyyy-MM-dd HH:mm:ss */
  timeStamp?: string;
}

/* ============================================================
 * 基础信息下发指令 / 活跃资源上报周期指令 DTO
 * ============================================================ */

/** IP 地址段信息(表 9-4-22 ipSegInfo, 可重复多次) */
export interface IpSegInfoDTO {
  /** IP 地址段序号, 当前机房内唯一 */
  id?: number;
  startIp: string;
  endIp: string;
  /** 0 静态 1 动态 2 保留 3 专线 */
  type: number;
}

/** 机房ID信息(表 9-4-22 houseIdInfo, 接口字段名 houses, 可重复多次) */
export interface HouseIdInfoDTO {
  /** 机房编号, 由经营者产生, 本单位唯一 */
  houseId?: number;
  houseName: string;
  /** 接口字段名 ipSegs, 对应报文 ipSegInfo 子节点 */
  ipSegs: IpSegInfoDTO[];
}

/**
 * 基础信息下发指令, 对应 POST /api/commands/baseinfo
 * 规范 9.4.1.18 · 表 9-4-21(节点 baseihipInfo)
 */
export interface BasicInfoCommandDTO {
  version?: string;
  /** 13 位指令 ID, 待后端去掉 @NotNull 改由其生成; 见 CollectCommandDTO 说明 */
  commandId?: number;
  provinceId?: number;
  source: number;
  /** 0 新增 1 删除 */
  operationType?: number;
  idcId: string;
  /** 运营商标识, 选填, 下发给信息安全管理模块时才必填 */
  yysbs?: string;
  /** 机房列表(接口字段名 houses), 至少一条 */
  houses: HouseIdInfoDTO[];
  /** yyyy-MM-dd HH:mm:ss */
  timeStamp?: string;
}

/**
 * 活跃资源上报周期指令, 对应 POST /api/commands/domaincycle
 * 规范 9.4.1.8 · 表 9-4-10(节点 findDomainCycle)
 */
export interface ActiveResourceCycleCommandDTO {
  version?: string;
  /** 13 位指令 ID, 待后端去掉 @NotNull 改由其生成 */
  commandId?: number;
  provinceId?: number;
  source: number;
  /** 0 新增 1 删除 */
  operationType?: number;
  /** 机房ID, 无法明确到机房时可不填 */
  houseId?: number;
  /** 上报周期(分钟), 0-1440 且须为 5 的整数倍; 0 表示不统计 */
  reportTime: number;
  /** yyyy-MM-dd HH:mm:ss */
  timeStamp?: string;
}

/* ============================================================
 * 列表查询
 * ============================================================ */

/** 高级检索运算符 */
export type CommandConditionOperator =
  | "EQ"
  | "NEQ"
  | "LIKE"
  | "NOT_LIKE"
  | "GT"
  | "LT"
  | "GE"
  | "LE"
  | "BETWEEN"
  | "IN"
  | "NOT_IN"
  | "IS_NULL"
  | "IS_NOT_NULL"
  | "IS_EMPTY"
  | "IS_NOT_EMPTY"
  | "CONTAIN_SEPARATE";

/** 高级检索单条件 */
export interface QueryCondition {
  /** 取指令实体属性名, 如 cmdStatus / idcId / houseIds / startTime */
  field: string;
  operator: CommandConditionOperator;
  /** IS_NULL 等无值运算符可不传 */
  value?: string;
  /** BETWEEN 的第二个值 */
  secondValue?: string;
  /** 与前一条件的逻辑关系, 默认 AND */
  logicRelation?: "AND" | "OR" | "NOT";
  /** CONTAIN_SEPARATE 的集合分隔符, 默认逗号 */
  separator?: string;
}

/** 高级检索分页参数 */
export interface BasePageParam {
  pageNo: number;
  pageSize: number;
}

/** 高级检索请求体, 对应后端 GeneralPageQueryRequest */
export interface GeneralPageQueryRequest {
  basePageParam: BasePageParam;
  /** 为空时等价于全量分页 */
  conditions?: QueryCondition[];
}

/**
 * 指令列表行(后端实际返回的扁平字段)
 *
 * 后端列表接口返回的是实体字段, 与前端展示字段命名不一致,
 * 各页面在自己的 `toRow()` 里做映射, 这里保留后端原名并允许附加字段。
 */
export interface CommandListRow {
  /** 管理指令 ID, 后端为数字(13 位) */
  commandId?: number | string;
  version?: string;
  provinceId?: number;
  source?: number;
  idcId?: string;
  /** 0 新增 1 删除 */
  operationType?: number;
  cmdStatus?: string;
  batchNo?: string;
  rawXml?: string;
  ruleJson?: string;
  ruleSummary?: string;
  createTime?: string;
  updateTime?: string;
  /** 下发时间, 全部指令类型统一返回 */
  dispatchTime?: string;
  /** 报文里的生成时间字段(大写 S), 部分实体落库为 timestamp */
  timeStamp?: string;
  timestamp?: string;
  /* --- 网站列表类(9.4.1.15 / 9.4.1.16)读通道字段 --- */
  /** 列表项类型 1 域名 2 IP(nofilter 直接返回, blacklist 在 listJson 内) */
  type?: number;
  /** 列表内容(nofilter 直接返回, blacklist 在 listJson 内) */
  contents?: string;
  /** 指令优先级(nofilter 直接返回, blacklist 在 listJson 内) */
  level?: string;
  /** blacklist 专用: 黑名单条目 JSON 数组字符串 */
  listJson?: string;
  /** blacklist 专用: 列表内容摘要, 形如「a.com、192.0.2.98」 */
  listSummary?: string;
  /* --- 基础信息下发(9.4.1.18)读通道字段 --- */
  /** 运营商标识(表 9-4-21, 接口字段 yysbs) */
  yysbs?: string;
  /** 机房 JSON: 数组元素含 houseId / houseName / ipSegs */
  houseJson?: string;
  /** 机房摘要, 形如「2个机房/4段IP：88001(测试机房A)3段」 */
  houseSummary?: string;
  /** 单机房指令直接回传的机房ID */
  houseId?: number;
  /** 单机房指令直接回传的机房名称 */
  houseName?: string;
  /* --- 活跃资源上报周期(9.4.1.8)读通道字段 --- */
  /** 上报周期(分钟) */
  reportTime?: number;
  /** 状态集合里的设备痕迹, 形如 "192.0.2.10=2" */
  [key: string]: unknown;
}

/* ============================================================
 * 批量导入
 * ============================================================ */

/** 流量采集指令批量导入结果 */
export interface CollectImportResult {
  fileName?: string;
  /** 本次导入的批次号 */
  batchNo?: string;
  /** 参与解析的数据行数 */
  dataRows?: number;
  /** 被跳过的行数: 空行 / 模板说明行 / 指令 ID 非数字的示例行 */
  skippedRows?: number;
  /** 识别出的指令条数 */
  commandCount?: number;
  successCount?: number;
  failedCount?: number;
  costMs?: number;
  subFileCount?: number;
  /** 切出的子文件绝对路径清单 */
  subFiles?: string[];
  /** 失败明细: 指令 xxx（第 3 行）：原因 */
  errors?: string[];
}

/* ============================================================
 * 接口实现
 * ============================================================ */

/** 指令高级检索: 所有指令列表页统一走这里(POST /api/commands/{type}/advanced/page) */
export const getCommandAdvancedPage = (
  type: SupportedCommandType,
  data: GeneralPageQueryRequest
) =>
  api<PageResult<CommandListRow>>({
    url: `/api/commands/${type}/advanced/page`,
    method: "post",
    data,
  });

/** 查询指令详情 */
export const getCommandDetail = (
  type: CommandType,
  commandId: number | string
) =>
  api<CommandListRow>({
    url: `/api/commands/${type}/${commandId}`,
    method: "get",
  });

/** 获取指令下发报文原文 */
export const getCommandXml = (type: CommandType, commandId: number | string) =>
  api<string>({
    url: `/api/commands/${type}/${commandId}/xml`,
    method: "get",
  });

/** 新增流量采集指令 */
export const createCollectCommand = (data: CollectCommandDTO) =>
  api<unknown>({ url: "/api/commands/collect", method: "post", data });

/** 编辑流量采集指令: PUT /api/commands/collect, commandId 走请求体 */
export const updateCollectCommand = (
  commandId: number | string,
  data: CollectCommandDTO
) =>
  api<unknown>({
    url: "/api/commands/collect",
    method: "put",
    data: { ...data, commandId: Number(commandId) },
  });

/** 新增过滤指令 */
export const createFilterCommand = (data: FilterCommandDTO) =>
  api<unknown>({ url: "/api/commands/filter", method: "post", data });

/** 编辑过滤指令: PUT /api/commands/filter, commandId 走请求体 */
export const updateFilterCommand = (
  commandId: number | string,
  data: FilterCommandDTO
) =>
  api<unknown>({
    url: "/api/commands/filter",
    method: "put",
    data: { ...data, commandId: Number(commandId) },
  });

/** 新增监测指令 */
export const createMonitorCommand = (data: MonitorCommandDTO) =>
  api<unknown>({ url: "/api/commands/monitor", method: "post", data });

/** 编辑监测指令: PUT /api/commands/monitor, commandId 走请求体 */
export const updateMonitorCommand = (
  commandId: number | string,
  data: MonitorCommandDTO
) =>
  api<unknown>({
    url: "/api/commands/monitor",
    method: "put",
    data: { ...data, commandId: Number(commandId) },
  });

/** 新增免过滤网站列表指令 */
export const createNoFilterCommand = (data: NoFilterCommandDTO) =>
  api<unknown>({ url: "/api/commands/nofilter", method: "post", data });

/** 编辑免过滤网站列表指令: PUT /api/commands/nofilter, commandId 走请求体 */
export const updateNoFilterCommand = (
  commandId: number | string,
  data: NoFilterCommandDTO
) =>
  api<unknown>({
    url: "/api/commands/nofilter",
    method: "put",
    data: { ...data, commandId: Number(commandId) },
  });

/** 新增违法网站列表指令 */
export const createBlacklistCommand = (data: BlacklistCommandDTO) =>
  api<unknown>({ url: "/api/commands/blacklist", method: "post", data });

/** 编辑违法网站列表指令: PUT /api/commands/blacklist, commandId 走请求体 */
export const updateBlacklistCommand = (
  commandId: number | string,
  data: BlacklistCommandDTO
) =>
  api<unknown>({
    url: "/api/commands/blacklist",
    method: "put",
    data: { ...data, commandId: Number(commandId) },
  });

/** 新增基础信息下发指令 */
export const createBasicInfoCommand = (data: BasicInfoCommandDTO) =>
  api<unknown>({ url: "/api/commands/baseinfo", method: "post", data });

/** 编辑基础信息下发指令: PUT /api/commands/baseinfo, commandId 走请求体 */
export const updateBasicInfoCommand = (
  commandId: number | string,
  data: BasicInfoCommandDTO
) =>
  api<unknown>({
    url: "/api/commands/baseinfo",
    method: "put",
    data: { ...data, commandId: Number(commandId) },
  });

/** 新增活跃资源上报周期指令 */
export const createActiveResourceCycleCommand = (
  data: ActiveResourceCycleCommandDTO
) => api<unknown>({ url: "/api/commands/domaincycle", method: "post", data });

/** 编辑活跃资源上报周期指令: PUT /api/commands/domaincycle, commandId 走请求体 */
export const updateActiveResourceCycleCommand = (
  commandId: number | string,
  data: ActiveResourceCycleCommandDTO
) =>
  api<unknown>({
    url: "/api/commands/domaincycle",
    method: "put",
    data: { ...data, commandId: Number(commandId) },
  });

/**
 * 支持批量导入 / 模板下载的指令类型
 *
 * 后端实测: collect / filter / monitor / nofilter / blacklist 五类指令
 * 都提供 `/{type}/import` 与 `/{type}/template`; 基础信息下发按需求同步开放导入。
 * 活跃资源上报周期指令(9.4.1.8)字段仅 3 项, 不做批量导入。
 */
export type ImportableCommandType = Exclude<CommandType, "domaincycle">;

/**
 * 批量导入指令
 *
 * 后端为单次 multipart 上传(字段名 file), 由后端自行按 1 万数据行切子文件。
 * 前端口径(已与业务确认): 仅 .csv、单次 1 个文件、不限大小。
 *
 * signal 用于页面侧主动取消(如关闭导入弹框): 传入后不再挂载路由级取消信号,
 * 由调用方负责在组件卸载时一并 abort。
 */
export const importCommands = (
  type: ImportableCommandType,
  file: File,
  signal?: AbortSignal
) => {
  const formData = new FormData();
  formData.append("file", file);
  return api<CollectImportResult>({
    url: `/api/commands/${type}/import`,
    method: "post",
    data: formData,
    headers: { "Content-Type": "multipart/form-data" },
    timeout: 0,
    signal,
  });
};

/** 批量导入流量采集指令 */
export const importCollectCommands = (file: File, signal?: AbortSignal) =>
  importCommands("collect", file, signal);

/** 后端直接给文件名的下载结果(前端不参与命名) */
export interface DownloadFileResult {
  /** 文件二进制 */
  blob: Blob;
  /** 后端 Content-Disposition 里的文件名(含后缀), 拿不到时为空串 */
  fileName: string;
}

/** 下载指令导入模板(文件名与后缀全部沿用后端返回, 前端不改写) */
export const getCommandTemplateBlob = (type: ImportableCommandType) =>
  api<DownloadFileResult>({
    url: `/api/commands/${type}/template`,
    method: "get",
    responseType: "blob",
    // 让响应拦截器跳过自动落盘, 由调用方决定预览还是保存
    headers: { "X-File-Usage": "preview" },
  });

/* ------------------------------------------------------------------
 * 删除 / 清库
 * 契约来自后端 OpenAPI(doc.html):
 *   POST   /api/commands/{type}/batch-delete   body { commandIds: number[] }
 *   DELETE /api/commands/{type}/{commandId}
 *   DELETE /api/commands/{type}/data?dryRun=&confirm=
 * ------------------------------------------------------------------ */

/** 支持删除的指令类型(后端批量删除仅开放这 5 类) */
export type DeletableCommandType =
  | "collect"
  | "monitor"
  | "filter"
  | "nofilter"
  | "blacklist";

/** 支持清库的指令类型(额外支持基础信息 / 活跃周期, all 为全库) */
export type ClearableCommandType =
  | DeletableCommandType
  | "baseinfo"
  | "domaincycle"
  | "all";

/** 单次批量删除上限 */
export const BATCH_DELETE_LIMIT = 10;

/** 删除单条指令 */
export const deleteCommand = (
  type: DeletableCommandType,
  commandId: number | string
) =>
  api<unknown>({
    url: `/api/commands/${type}/${commandId}`,
    method: "delete",
  });

/** 批量删除结果(部分失败时 failures 逐条给出原因) */
export interface BatchDeleteResult {
  /** 请求删除条数 */
  requested?: number;
  /** 下发成功条数 */
  successCount?: number;
  /** 失败条数 */
  failedCount?: number;
  /** 实际删除条数 */
  deletedCount?: number;
  /** 是否全部成功 */
  allAccepted?: boolean;
  /** 逐条失败原因 */
  items?: Array<{
    commandId?: number | string;
    success?: boolean;
    message?: string;
  }>;
}

/** 批量删除指令(单次最多 {@link BATCH_DELETE_LIMIT} 条) */
export const batchDeleteCommands = (
  type: DeletableCommandType,
  commandIds: (number | string)[]
) =>
  api<BatchDeleteResult>({
    url: `/api/commands/${type}/batch-delete`,
    method: "post",
    data: { commandIds },
  });

/** 清库结果(dryRun=true 时是待删条数, false 时是实删结果) */
export interface CommandClearResult {
  /** 本次操作的指令类型, all 表示全库 */
  type?: string;
  /** true 表示只统计未删除 */
  dryRun?: boolean;
  /** 指令条数(type=all 时为合计) */
  commandCount?: number;
  /** 下发批次条数 */
  batchCount?: number;
  /** 回执执行记录条数 */
  ackCount?: number;
}

/** 清库预统计: 只返回待删除条数, 不删除任何数据 */
export const previewClearCommands = (type: ClearableCommandType) =>
  api<CommandClearResult>({
    url: `/api/commands/${type}/data`,
    method: "delete",
    params: { dryRun: true },
  });

/** 清空指定类型的全部指令(全局清库, 必须 confirm=true 才会真正删除) */
export const clearCommands = (type: ClearableCommandType) =>
  api<CommandClearResult>({
    url: `/api/commands/${type}/data`,
    method: "delete",
    params: { confirm: true },
  });

/* ------------------------------------------------------------------
 * 批次失效
 * 契约来自后端 OpenAPI(doc.html):
 *   DELETE /api/commands/batches/{batchNo}?dryRun=&confirm=
 *   后端 operationId 为 CommandController_clearBatch(「按批次号删库」),
 *   同一个事务内删掉该批次的指令主表行 → 关联回执 → 批次台账。
 *   支持流采 / 监测 / 过滤 / 免过滤 / 违法网站 / 基础信息六类;
 *   活跃资源上报周期不做导入、没有批次, 后端返回 code=-1。
 * ------------------------------------------------------------------ */

/** 批次失效结果(dryRun=true 时是待删行数, false 时是实际删除行数) */
export interface BatchInvalidateResult {
  /** 批次号, 如 B20261111103012001 */
  batchNo?: string;
  /** 该批次的指令类型: collect / monitor / filter / nofilter / blacklist / baseinfo */
  cmdType?: string;
  /** true 表示只统计, 没有删除任何数据 */
  dryRun?: boolean;
  /** 该批次在指令主表里的行数 */
  commandCount?: number;
  /** 关联回执行数 */
  ackCount?: number;
  /** 批次台账行数 */
  batchCount?: number;
}

/** 批次失效预统计: 只返回该批次待删除条数, 不删除任何数据 */
export const previewInvalidateBatch = (batchNo: string) =>
  api<BatchInvalidateResult>({
    url: `/api/commands/batches/${encodeURIComponent(batchNo)}`,
    method: "delete",
    params: { dryRun: true },
  });

/** 失效指定批次的全部指令(必须 confirm=true 才会真正执行) */
export const invalidateBatch = (batchNo: string) =>
  api<BatchInvalidateResult>({
    url: `/api/commands/batches/${encodeURIComponent(batchNo)}`,
    method: "delete",
    params: { confirm: true },
  });
