import {
  APPLICATION_PROTOCOL_MAP,
  BUSINESS_PROTOCOL_MAP,
  COMMAND_SOURCE_MAP,
  TRANSPORT_PROTOCOL_MAP,
} from "@/constant/command";
import { CHINA_PROVINCE_MAP } from "@/constant/province";
import type { PolicyType } from "@/api/strategy-query";
/**
 * 策略查询 —— 页签 / 检索条件 / 列表列 / 详情分组 / 代码表的**前端定义**。
 *
 * 这里就是本页面的「规范落地文件」：列表展示哪些列、检索项长什么样、
 * 详情抽屉如何分组，全部由前端在此维护，不再依赖 /api/policy/meta。
 * 后端只负责返回数据（POST /api/policy/query 的 values），
 * 字段编码与接口返回的 values 键一一对应。
 */

/** 检索控件类型：文本 / 下拉 / 日期 */
export type FieldType = "text" | "sel" | "date";

export interface SpecField {
  /** 字段编码，默认也是 conditions 的条件键 */
  c: string;
  /** 中文名 */
  n: string;
  t: FieldType;
  /** 占位提示 */
  ph?: string;
  /** 下拉选项，[值, 展示名] */
  o?: string[][];
  /** 是否默认展开（否则收进「更多条件」） */
  hl?: boolean;
  /**
   * 实际提交的 conditions 键，与 c 不同时使用。
   * - 长度 1：原样提交（不写 From/To）
   * - 长度 2：把输入按「起-止」拆成两个键（如 srcIp → srcStartIp / srcEndIp），
   *   只填一个值时两端都填该值
   */
  emit?: string[];
  /** emit 拆分用的分隔符（默认 - 与 ~） */
  sep?: string;
}

export interface SpecCol {
  /** 取值键 */
  k: string;
  /** 列名 */
  n: string;
  /** 等宽字体（ID / IP / 编码类） */
  mono?: boolean;
  /** 后端已给出中文名的伴随字段，优先取它（如 subtype → subtypeName） */
  alt?: string;
  /** 默认隐藏（仍可在表格「列设置」里打开） */
  hidden?: boolean;
}

export interface SpecDetailItem {
  k: string;
  n: string;
  /** 标黄＝可作为检索条件 */
  hl?: boolean;
}

export interface SpecGroup {
  name: string;
  items: SpecDetailItem[];
}

export interface StrategySpec {
  key: PolicyType;
  no: number;
  name: string;
  /** 结果面板标题，缺省按页签名推导（「XX列表」） */
  listTitle?: string;
  /** 子页签：挂在某个一级页签之下，左栏缩进显示 */
  parent?: PolicyType;
  /**
   * 列表数据来源页签：后端没有该资源的独立查询时，
   * 取来源页签的行、再按本页签字段在内存里摊平（当前仅 houseinfo 使用）。
   */
  listFrom?: PolicyType;
  /** 指令类页签才展示「设备 / 指令状态」列 */
  statable: boolean;
  /** 是否为「指令」实体：false 时列表不提供详情抽屉（如由 houseJson 摊平的机房ID信息） */
  detail?: boolean;
  notice: string;
  fields: SpecField[];
  cols: SpecCol[];
  /** 规则级字段：详情抽屉的规则明细 + 自定义列的隐藏项 */
  ruleCols: SpecCol[];
  groups: SpecGroup[];
  /** 代码表：字段编码 → { 码值: 中文名 } */
  labels: Record<string, Record<string, string>>;
}

/** 规则类型码表（规范 8.7 节，与原型 1~14 一致） */
const SUBTYPE_NAMES: Record<string, string> = {
  "1": "域名",
  "2": "URL",
  "3": "关键字",
  "4": "源IP地址",
  "5": "目的IP地址",
  "6": "源端口",
  "7": "目的端口",
  "8": "传输层协议",
  "9": "应用层协议",
  "10": "业务层协议",
  "11": "图片",
  "12": "音频",
  "13": "视频",
  "14": "Snort规则",
};
const SUBTYPE_O: string[][] = Object.entries(SUBTYPE_NAMES).map(([v, n]) => [
  v,
  `${v}：${n}`,
]);

const COMMAND_TYPE_NAMES: Record<string, string> = {
  "1": "入向流量",
  "2": "出向流量",
  "3": "双向流量",
};
const COMMAND_TYPE_O: string[][] = Object.entries(COMMAND_TYPE_NAMES).map(
  ([v, n]) => [v, `${v}：${n}`]
);

const POSITIVE_NAMES: Record<string, string> = {
  "1": "正向匹配",
  "0": "负向匹配",
};
const POSITIVE_O: string[][] = [
  ["1", "1：正向匹配"],
  ["0", "0：负向匹配"],
];

const OPERATION_TYPE_NAMES: Record<string, string> = {
  "0": "新增",
  "1": "删除",
  "2": "解除处置",
};
const OPERATION_TYPE_O: string[][] = [
  ["0", "0：新增"],
  ["1", "1：删除"],
];
const OPERATION_TYPE_O_FULL: string[][] = [
  ...OPERATION_TYPE_O,
  ["2", "2：解除处置"],
];

/* ===== 以下码表与「运维管理平台原型」的 FLOW / POS / OPT_ADD / SUBTYPES 等常量一一对应 ===== */

/**
 * 指令来源：规范 8.25 指令来源代码表。
 * 后端 source 列存的是数字码值（如 101），条件必须提交码值而非中文，
 * 提交中文会直接触发 SQL 异常，因此下拉的值一律用码值。
 */
const SOURCE_NAMES: Record<string, string> = COMMAND_SOURCE_MAP;
const SOURCE_O: string[][] = Object.entries(COMMAND_SOURCE_MAP).map(
  ([v, n]) => [v, `${v}：${n}`]
);

/** 过滤指令处置动作（原型 filter 的 block） */
const BLOCK_O: string[][] = [
  ["0", "0：不过滤"],
  ["1", "1：过滤"],
  ["2", "2：重定向"],
  ["3", "3：弹窗预警页面跳转"],
];

/** 过滤指令的日志记录（原型 filter 的 log，只有 0/1） */
const LOG_FILTER_O: string[][] = [
  ["0", "0：不记录"],
  ["1", "1：记录"],
];

/** 流采指令的日志记录（原型 collect 的 log，四档） */
const LOG_COLLECT_O: string[][] = [
  ["0", "0：都不记录"],
  ["1", "1：都记录"],
  ["2", "2：采流记录，协议扩展不记录"],
  ["3", "3：采流不记录，协议扩展记录"],
];

/** 日志上传（原型 filter/collect 的 report 为同一码表） */
const REPORT_O: string[][] = [
  ["0", "0：不上传"],
  ["1", "1：上传"],
];

/** 列表类型：域名 / IP（原型 white 的 type、illegal 的 btype） */
const LIST_TYPE_O: string[][] = [
  ["1", "1：域名"],
  ["2", "2：IP"],
];

/** 传输层协议类型（原型 collect 的 protocolType，见规范 8.7 节） */
const TRANSPORT_O: string[][] = [
  ["0", "0：其他"],
  ["1", "1：TCP"],
  ["2", "2：UDP"],
  ["3", "3：SCTP"],
  ["4", "4：ICMP"],
  ["5", "5：ARP"],
];

/**
 * 省ID 下拉选项（行政编码）：
 * 接口规范《中国移动IDC/ISP信息安全管理接口规范》行政编码表为 2 位省码（11 北京市 … 82 澳门），
 * 与国标 GB/T 2260 行政区划代码前两位一致；后端 provinceId 存的是 6 位码（如 340000），
 * 且检索要求提交数字，因此值用 6 位码、展示用简称（与列表「省ID」列的翻译一致）。
 */
const PROVINCE_O: string[][] = Object.entries(CHINA_PROVINCE_MAP).map(
  ([v, n]) => [v, `${v}：${n}`]
);

/**
 * 指令状态检索选项：与 CMD_STATUS_MAP 同源，但剔除「1 待下发」
 * （后端检索只接受 2 生效中 / 3 下发失败 / 4 已失效）。
 */
const CMD_STATUS_O: string[][] = [
  ["2", "2：生效中"],
  ["3", "3：下发失败"],
  ["4", "4：已失效"],
];

/** 各页签通用的第二个检索条件：指令状态 */
const cmdStatusField: SpecField = {
  c: "cmdStatus",
  n: "指令状态",
  t: "sel",
  hl: true,
  o: CMD_STATUS_O,
};

export const STRATEGIES: StrategySpec[] = [
  {
    key: "monitor",
    no: 1,
    name: "监测指令",
    statable: true,
    notice: "",
    fields: [
      // —— 原型定义：顺序、名称、控件类型与原型一一对应 ——
      {
        c: "commandId",
        n: "管理指令ID",
        t: "text",
        ph: "13 位指令ID，如 102xxxxxxxxxx",
        hl: true,
      },
      cmdStatusField,
      { c: "source", n: "指令来源", t: "sel", hl: true, o: SOURCE_O },
      {
        c: "commandType",
        n: "流量类型",
        t: "sel",
        hl: true,
        o: COMMAND_TYPE_O,
      },
      { c: "subtype", n: "规则类型", t: "sel", hl: true, o: SUBTYPE_O },
      {
        c: "valueStart",
        n: "规则内容的起始值",
        t: "text",
        ph: "域名/URL/关键字/IP 起始值/snort 内容",
        hl: true,
      },
      {
        c: "valueEnd",
        n: "规则内容的结束值",
        t: "text",
        ph: "仅 IP 类规则有效",
        hl: true,
      },
      { c: "positive", n: "正负向匹配", t: "sel", hl: true, o: POSITIVE_O },
      {
        c: "effectTime",
        n: "生效时间",
        t: "date",
        ph: "yyyy-MM-dd HH:mm:ss",
        hl: true,
      },
      {
        c: "expiredTime",
        n: "过期时间",
        t: "date",
        ph: "yyyy-MM-dd HH:mm:ss",
        hl: true,
      },
      {
        c: "operationType",
        n: "操作类型",
        t: "sel",
        hl: true,
        o: OPERATION_TYPE_O,
      },
      {
        c: "level",
        n: "指令优先级",
        t: "text",
        ph: "8.10 节二进制代码，如 010000000000",
        hl: true,
      },
      {
        c: "timestamp",
        n: "生成时间",
        t: "date",
        ph: "yyyy-MM-dd HH:mm:ss",
        hl: true,
      },
    ],
    cols: [
      { k: "commandId", n: "管理指令ID", mono: true },
      { k: "source", n: "指令来源" },
      { k: "commandType", n: "流量类型" },
      { k: "subtype", n: "规则类型", alt: "subtypeName" },
      { k: "valueStart", n: "规则内容起始值", mono: true },
      { k: "valueEnd", n: "规则内容结束值", mono: true },
      { k: "positive", n: "正负向" },
      { k: "rules", n: "规则" },
      { k: "effectTime", n: "生效时间" },
      { k: "expiredTime", n: "过期时间" },
      { k: "operationType", n: "操作类型" },
      { k: "level", n: "指令优先级", mono: true },
      { k: "timestamp", n: "指令生成时间" },
    ],
    ruleCols: [
      { k: "ruleSeq", n: "序号", mono: true },
      { k: "subtypeName", n: "规则类型" },
      { k: "valueStart", n: "起始值" },
      { k: "valueEnd", n: "结束值" },
      { k: "keywordRange", n: "关键词范围" },
      { k: "positive", n: "匹配方向", alt: "positiveText" },
    ],
    groups: [
      {
        name: "指令主体",
        items: [
          { k: "commandId", n: "管理指令ID" },
          { k: "version", n: "协议版本号" },
          { k: "provinceId", n: "省ID" },
          { k: "source", n: "指令来源" },
          { k: "commandType", n: "流量类型" },
          { k: "batchType", n: "批量类型" },
          { k: "idcId", n: "IDC/ISP 标识" },
          { k: "houseIds", n: "生效机房ID" },
          { k: "owner", n: "指令属主" },
          { k: "visible", n: "可读标记" },
          { k: "operationType", n: "操作类型" },
          { k: "level", n: "指令优先级" },
          { k: "timestamp", n: "指令生成时间" },
          { k: "batchNo", n: "批次号" },
        ],
      },
      {
        name: "下发与状态",
        items: [
          { k: "cmdStatus", n: "逐设备状态集合" },
          { k: "dispatchTime", n: "下发受理时间" },
          { k: "createTime", n: "创建时间" },
          { k: "updateTime", n: "更新时间" },
        ],
      },
    ],
    labels: {
      provinceId: CHINA_PROVINCE_MAP,
      commandType: COMMAND_TYPE_NAMES,
      operationType: OPERATION_TYPE_NAMES,
      subtype: SUBTYPE_NAMES,
      positive: POSITIVE_NAMES,
      batchType: { "1": "是", "0": "否" },
      source: SOURCE_NAMES,
    },
  },
  {
    key: "filter",
    no: 2,
    name: "过滤指令",
    statable: true,
    notice:
      "本页只列单条过滤指令（batch_no 为空）；带批次号的批量下发指令在页签 8「过滤指令下发（批量下发）」，要按批次号反查指令时在「批次号」条件里填该批次号即可",
    fields: [
      // —— 原型定义：顺序、名称、控件类型与原型一一对应；
      // 条件键以后端 conditions 文档为准（日志类为 logFlag / reportFlag） ——
      {
        c: "commandId",
        n: "管理指令ID",
        t: "text",
        ph: "13 位指令ID",
        hl: true,
      },
      cmdStatusField,
      {
        c: "commandType",
        n: "流量类型",
        t: "sel",
        hl: true,
        o: COMMAND_TYPE_O,
      },
      { c: "subtype", n: "规则类型", t: "sel", hl: true, o: SUBTYPE_O },
      {
        c: "valueStart",
        n: "规则内容的起始值",
        t: "text",
        ph: "域名/URL/关键字/IP 起始值",
        hl: true,
      },
      {
        c: "valueEnd",
        n: "规则内容的结束值",
        t: "text",
        ph: "仅 IP 类规则有效",
        hl: true,
      },
      { c: "positive", n: "正负向匹配", t: "sel", hl: true, o: POSITIVE_O },
      { c: "block", n: "是否过滤", t: "sel", hl: true, o: BLOCK_O },
      { c: "logFlag", n: "日志记录", t: "sel", hl: true, o: LOG_FILTER_O },
      { c: "reportFlag", n: "日志上传", t: "sel", hl: true, o: REPORT_O },
      {
        c: "redirect",
        n: "重定向地址",
        t: "text",
        ph: "block=2/3 时必填，Base64 编码",
        hl: true,
      },
      {
        c: "effectTime",
        n: "生效时间",
        t: "date",
        ph: "yyyy-MM-dd HH:mm:ss",
        hl: true,
      },
      {
        c: "expiredTime",
        n: "过期时间",
        t: "date",
        ph: "yyyy-MM-dd HH:mm:ss",
        hl: true,
      },
      {
        c: "operationType",
        n: "操作类型",
        t: "sel",
        hl: true,
        o: OPERATION_TYPE_O_FULL,
      },
      {
        c: "level",
        n: "指令优先级",
        t: "text",
        ph: "8.10 节二进制代码",
        hl: true,
      },
      {
        c: "timestamp",
        n: "生成时间",
        t: "date",
        ph: "yyyy-MM-dd HH:mm:ss",
        hl: true,
      },
    ],
    cols: [
      { k: "commandId", n: "管理指令ID", mono: true },
      { k: "commandType", n: "流量类型" },
      { k: "subtype", n: "规则类型", alt: "subtypeName" },
      { k: "valueStart", n: "规则内容起始值", mono: true },
      { k: "rules", n: "规则" },
      { k: "block", n: "处置动作" },
      { k: "logFlag", n: "日志记录" },
      { k: "reportFlag", n: "日志上传" },
      { k: "redirect", n: "重定向地址" },
      { k: "effectTime", n: "生效时间" },
      { k: "operationType", n: "操作类型" },
      { k: "timestamp", n: "指令生成时间" },
    ],
    ruleCols: [
      { k: "ruleSeq", n: "序号", mono: true },
      { k: "subtypeName", n: "规则类型" },
      { k: "valueStart", n: "起始值" },
      { k: "valueEnd", n: "结束值" },
      { k: "keywordRange", n: "关键词范围" },
      { k: "positive", n: "匹配方向" },
    ],
    groups: [
      {
        name: "指令主体",
        items: [
          { k: "commandId", n: "管理指令ID" },
          { k: "version", n: "协议版本号" },
          { k: "provinceId", n: "省ID" },
          { k: "areas", n: "生效省市区县" },
          { k: "source", n: "指令来源" },
          { k: "commandType", n: "流量类型" },
          { k: "batchType", n: "批量类型" },
          { k: "block", n: "处置动作" },
          { k: "reason", n: "过滤原因" },
          { k: "logFlag", n: "日志记录" },
          { k: "reportFlag", n: "日志上传" },
          { k: "redirect", n: "重定向地址" },
          { k: "idcId", n: "IDC/ISP 标识" },
          { k: "houseIds", n: "生效机房ID" },
          { k: "owner", n: "指令属主" },
          { k: "visible", n: "可读标记" },
          { k: "operationType", n: "操作类型" },
          { k: "level", n: "指令优先级" },
          { k: "timestamp", n: "指令生成时间" },
          { k: "batchNo", n: "批次号" },
        ],
      },
      {
        name: "下发与状态",
        items: [
          { k: "cmdStatus", n: "逐设备状态集合" },
          { k: "dispatchTime", n: "下发受理时间" },
          { k: "createTime", n: "创建时间" },
          { k: "updateTime", n: "更新时间" },
        ],
      },
    ],
    labels: {
      provinceId: CHINA_PROVINCE_MAP,
      commandType: COMMAND_TYPE_NAMES,
      block: {
        "0": "不过滤",
        "1": "过滤",
        "2": "重定向",
        "3": "弹窗预警页面跳转",
      },
      logFlag: { "0": "不记录", "1": "记录" },
      reportFlag: { "0": "不上传", "1": "上传" },
      // 原型字段名（log / report）与当前响应字段名（logFlag / reportFlag）都做映射，
      // 后端按原型改名时不用再改这里
      log: { "0": "不记录", "1": "记录" },
      report: { "0": "不上传", "1": "上传" },
      operationType: OPERATION_TYPE_NAMES,
      subtype: SUBTYPE_NAMES,
      positive: POSITIVE_NAMES,
      batchType: { "1": "是", "0": "否" },
      source: SOURCE_NAMES,
    },
  },
  {
    key: "collect",
    no: 3,
    name: "流量采集指令",
    statable: true,
    notice: "",
    fields: [
      // —— 原型定义：顺序、名称、控件类型与原型一一对应 ——
      // 源IP / 目的IP 只输具体 IP，前端不做区间拆解/校验，
      // 后端按该 IP 自己去匹配所属 IP 段（列表里的段起止只做展示）
      {
        c: "commandId",
        n: "管理指令ID",
        t: "text",
        ph: "ISMI/SMMS 产生",
        hl: true,
      },
      cmdStatusField,
      {
        c: "collectType",
        n: "采集方式",
        t: "sel",
        hl: true,
        o: [
          ["1", "1：PCAP格式上报"],
          ["2", "2：原始流量上报"],
        ],
      },
      {
        c: "dataArea",
        n: "流量数据使用者",
        t: "sel",
        hl: true,
        o: [
          ["1", "1：基础设施"],
          ["2", "2：数安"],
          ["3", "3：网安"],
          ["4", "4：车联网"],
        ],
      },
      {
        c: "ruleType",
        n: "规则类型",
        t: "sel",
        hl: true,
        o: [
          ["1", "1：snort规则"],
          ["2", "2：一般规则"],
        ],
      },
      {
        c: "snortRule",
        n: "snort规则",
        t: "text",
        ph: "snort2.9 语法，Base64 传输",
        hl: true,
      },
      { c: "url", n: "URL", t: "text", ph: "待查询 url（精确查询）", hl: true },
      { c: "urlPositive", n: "url正向匹配", t: "sel", hl: true, o: POSITIVE_O },
      { c: "domain", n: "域名", t: "text", ph: "网站域名", hl: true },
      {
        c: "domainPositive",
        n: "域名正向匹配",
        t: "sel",
        hl: true,
        o: POSITIVE_O,
      },
      {
        c: "startTime",
        n: "起始时间",
        t: "date",
        ph: "yyyy-MM-dd HH:mm:ss",
        hl: true,
      },
      {
        c: "endTime",
        n: "终止时间",
        t: "date",
        ph: "yyyy-MM-dd HH:mm:ss",
        hl: true,
      },
      {
        c: "srcIp",
        n: "源IP",
        t: "text",
        ph: "如 10.0.0.1",
        hl: true,
        emit: ["srcStartIp", "srcEndIp"],
      },
      {
        c: "srcIpPositive",
        n: "源IP正向匹配",
        t: "sel",
        hl: true,
        o: POSITIVE_O,
      },
      {
        c: "destIp",
        n: "目的IP",
        t: "text",
        ph: "如 10.0.0.1",
        hl: true,
        emit: ["destStartIp", "destEndIp"],
      },
      {
        c: "destIpPositive",
        n: "目的IP正向匹配",
        t: "sel",
        hl: true,
        o: POSITIVE_O,
      },
      {
        c: "srcPort",
        n: "源端口",
        t: "text",
        ph: "srcIp 为空时不可填写",
        hl: true,
      },
      // { c: "srcPortPositive", n: "源端口正向匹配", t: "sel", hl: true, o: POSITIVE_O },  // 接口规范 表 9-4-3 rule 未定义，原型有、文档无，暂隐藏待后端确认
      {
        c: "destPort",
        n: "目的端口",
        t: "text",
        ph: "destIp 为空时不可填写",
        hl: true,
      },
      // { c: "destPortPositive", n: "目的端口正向匹配", t: "sel", hl: true, o: POSITIVE_O },  // 接口规范 表 9-4-3 rule 未定义，原型有、文档无，暂隐藏待后端确认
      {
        c: "protocolType",
        n: "传输层协议类型",
        t: "sel",
        hl: true,
        o: TRANSPORT_O,
      },
      // { c: "protocolTypePositive", n: "传输层协议类型正向匹配", t: "sel", hl: true, o: POSITIVE_O },  // 接口规范 表 9-4-3 rule 未定义，原型有、文档无，暂隐藏待后端确认
      {
        c: "applicationProtocol",
        n: "网络协议类型",
        t: "text",
        ph: "应用层协议，见 8.12 节",
        hl: true,
      },
      // { c: "applicationProtocolPositive", n: "网络协议类型正向匹配", t: "sel", hl: true, o: POSITIVE_O },  // 接口规范 表 9-4-3 rule 未定义，原型有、文档无，暂隐藏待后端确认
      {
        c: "businessProtocol",
        n: "业务协议类型",
        t: "text",
        ph: "业务协议类型，见 8.13 节",
        hl: true,
      },
      // { c: "businessProtocolPositive", n: "业务协议类型正向匹配", t: "sel", hl: true, o: POSITIVE_O },  // 接口规范 表 9-4-3 rule 未定义，原型有、文档无，暂隐藏待后端确认
      {
        c: "proportion",
        n: "采集比例",
        t: "text",
        ph: "0.01 表示 1%",
        hl: true,
      },
      {
        c: "collectWay",
        n: "采集方向",
        t: "sel",
        hl: true,
        o: [
          ["1", "1：入向"],
          ["2", "2：出向"],
          ["3", "3：双向"],
        ],
      },
      {
        c: "storageAmount",
        n: "存储量",
        t: "text",
        ph: "单位 MB，空=持续采集",
        hl: true,
      },
      {
        c: "saveTime",
        n: "流量存储时长",
        t: "text",
        ph: "单位：天，空默认 6 个月",
        hl: true,
      },
      { c: "logFlag", n: "日志记录", t: "sel", hl: true, o: LOG_COLLECT_O },
      {
        c: "reportFlag",
        n: "流量采集日志上传",
        t: "sel",
        hl: true,
        o: REPORT_O,
      },
      {
        c: "timestamp",
        n: "生成时间",
        t: "date",
        ph: "yyyy-MM-dd HH:mm:ss",
        hl: true,
      },
      {
        c: "operationType",
        n: "操作类型",
        t: "sel",
        hl: true,
        o: OPERATION_TYPE_O,
      },
    ],
    cols: [
      { k: "commandId", n: "管理指令ID", mono: true },
      { k: "collectType", n: "采集方式" },
      { k: "dataArea", n: "数据使用者" },
      { k: "ruleType", n: "规则类型", alt: "ruleTypeName" },
      { k: "rules", n: "规则" },
      { k: "startTime", n: "生效开始时间" },
      { k: "endTime", n: "生效结束时间" },
      { k: "proportion", n: "采集比例" },
      { k: "collectWay", n: "采集方向" },
      { k: "storageAmount", n: "存储量(MB)" },
      { k: "saveTime", n: "存储时长(天)" },
      { k: "logFlag", n: "日志记录" },
      { k: "reportFlag", n: "日志上传" },
      { k: "operationType", n: "操作类型" },
    ],
    ruleCols: [
      { k: "ruleSeq", n: "序号", mono: true },
      { k: "ruleId", n: "规则 ID", mono: true },
      { k: "ruleTypeName", n: "规则类型" },
      { k: "startTime", n: "生效时间" },
      { k: "endTime", n: "失效时间" },
      { k: "snortRule", n: "Snort 规则" },
      { k: "domain", n: "域名" },
      { k: "domainPositive", n: "域名匹配方向" },
      { k: "url", n: "URL" },
      { k: "urlPositive", n: "URL 匹配方向" },
      { k: "srcStartIp", n: "源 IP 段起", mono: true },
      { k: "srcEndIp", n: "源 IP 段止", mono: true },
      { k: "srcIpPositive", n: "源 IP 匹配方向" },
      { k: "srcPort", n: "源端口" },
      { k: "destStartIp", n: "目的 IP 段起", mono: true },
      { k: "destEndIp", n: "目的 IP 段止", mono: true },
      { k: "destIpPositive", n: "目的 IP 匹配方向" },
      { k: "destPort", n: "目的端口" },
      { k: "protocolType", n: "传输层协议" },
      { k: "applicationProtocol", n: "应用层协议" },
      { k: "businessProtocol", n: "业务协议" },
    ],
    groups: [
      {
        name: "指令主体",
        items: [
          { k: "commandId", n: "管理指令ID" },
          { k: "version", n: "协议版本号" },
          { k: "source", n: "指令来源" },
          { k: "collectType", n: "采集方式" },
          { k: "dataArea", n: "流量数据使用者" },
          { k: "cycleType", n: "指令轮巡标示" },
          { k: "operationType", n: "操作类型" },
          { k: "batchNo", n: "批次号" },
        ],
      },
      {
        name: "采集参数",
        items: [
          { k: "proportion", n: "采集比例" },
          { k: "collectWay", n: "采集方向" },
          { k: "storageAmount", n: "存储量(MB)" },
          { k: "saveTime", n: "存储时长(天)" },
          { k: "logFlag", n: "日志记录" },
          { k: "reportFlag", n: "日志上传" },
          { k: "dataRecovery", n: "文件还原" },
          { k: "protocolReport", n: "协议扩展信息报送" },
          { k: "protocolReportType", n: "协议扩展信息报送类型" },
        ],
      },
      {
        name: "生效范围",
        items: [
          { k: "idcId", n: "IDC/ISP 标识" },
          { k: "houseIds", n: "生效机房ID" },
          { k: "userIds", n: "生效用户ID" },
        ],
      },
      {
        name: "下发与状态",
        items: [
          { k: "cmdStatus", n: "逐设备状态集合" },
          { k: "startTime", n: "生效开始时间" },
          { k: "endTime", n: "生效结束时间" },
          { k: "timestamp", n: "指令生成时间" },
          { k: "dispatchTime", n: "下发受理时间" },
          { k: "createTime", n: "创建时间" },
          { k: "updateTime", n: "更新时间" },
        ],
      },
    ],
    labels: {
      provinceId: CHINA_PROVINCE_MAP,
      collectType: { "1": "PCAP格式上报", "2": "原始流量上报" },
      dataArea: { "1": "基础设施", "2": "数安", "3": "网安", "4": "车联网" },
      collectWay: { "1": "入向", "2": "出向", "3": "双向" },
      logFlag: {
        "0": "都不记录",
        "1": "都记录",
        "2": "采流记录，协议扩展不记录",
        "3": "采流不记录，协议扩展记录",
      },
      reportFlag: { "0": "不上传", "1": "上传" },
      // 原型字段名（log / report）与当前响应字段名（logFlag / reportFlag）都做映射
      log: {
        "0": "都不记录",
        "1": "都记录",
        "2": "采流记录，协议扩展不记录",
        "3": "采流不记录，协议扩展记录",
      },
      report: { "0": "不上传", "1": "上传" },
      operationType: OPERATION_TYPE_NAMES,
      ruleType: { "1": "snort规则", "2": "一般规则" },
      protocolType: TRANSPORT_PROTOCOL_MAP,
      applicationProtocol: APPLICATION_PROTOCOL_MAP,
      businessProtocol: BUSINESS_PROTOCOL_MAP,
      urlPositive: POSITIVE_NAMES,
      domainPositive: POSITIVE_NAMES,
      srcIpPositive: POSITIVE_NAMES,
      destIpPositive: POSITIVE_NAMES,
      // 以下 5 个接口规范 表 9-4-3 rule 未定义（只有原型有），检索条件已同步注释，待后端确认后再启用
      // srcPortPositive: POSITIVE_NAMES,
      // destPortPositive: POSITIVE_NAMES,
      // protocolTypePositive: POSITIVE_NAMES,
      // applicationProtocolPositive: POSITIVE_NAMES,
      // businessProtocolPositive: POSITIVE_NAMES,
      cycleType: {
        "1": "专项",
        "2": "传统轮巡",
        "3": "机房内轮巡",
        "4": "IP列表轮巡",
        "5": "用户列表轮巡",
      },
      source: SOURCE_NAMES,
    },
  },
  {
    // 后端 /api/policy/query 的页签 type 为 codelist（不是 codepub）
    key: "codelist",
    no: 4,
    name: "代码表发布指令",
    statable: false,
    notice: "",
    fields: [
      // —— 只保留「指令状态」一个检索条件（其余条件已删除） ——
      cmdStatusField,
    ],
    /*
      列表列对齐参考项目「代码表发布指令」, 字段全部取自本项目
      POST /api/policy/query（type=codelist）实际返回的 values:
        commandId / cmdStatus / source / codeCnt / catCnt / timestamp / version /
        batchNo / createTime / dispatchTime / updateTime
      其中「代码表分类 / 代码表明细 / 代码项数量」由行的 rules（后端平铺的代码项）
      在前端按 codeCat 分组后派生, 见 code-list.ts。
    */
    cols: [
      { k: "commandId", n: "指令编号", mono: true },
      { k: "cmdStatus", n: "指令状态" },
      { k: "source", n: "指令来源" },
      { k: "codeCategories", n: "代码表分类" },
      { k: "codeDetail", n: "代码表明细" },
      { k: "codeItemCount", n: "代码项数量" },
      { k: "timestamp", n: "生成时间" },
      // —— 接口字段, 默认隐藏（可在「列设置」里打开） ——
      { k: "version", n: "接口版本", hidden: true },
      { k: "batchNo", n: "批次号", hidden: true },
      { k: "catCnt", n: "分类数量", hidden: true },
      { k: "dispatchTime", n: "下发时间", hidden: true },
      { k: "createTime", n: "创建时间", hidden: true },
      { k: "updateTime", n: "更新时间", hidden: true },
    ],
    ruleCols: [],
    groups: [],
    labels: {
      provinceId: CHINA_PROVINCE_MAP,
      source: SOURCE_NAMES,
    },
  },
  {
    key: "nofilter",
    no: 5,
    name: "免过滤网站列表指令",
    listTitle: "免过滤网站列表",
    statable: true,
    notice: "",
    fields: [
      // —— 条件键以后端 conditions 文档为准（列表类型为 listType，不是 type） ——
      {
        c: "commandId",
        n: "指令ID",
        t: "text",
        ph: "免过滤网站指令唯一ID",
        hl: true,
      },
      cmdStatusField,
      {
        c: "operationType",
        n: "操作类型",
        t: "sel",
        hl: true,
        o: OPERATION_TYPE_O,
      },
      { c: "listType", n: "类型", t: "sel", hl: true, o: LIST_TYPE_O },
      {
        c: "contents",
        n: "列表内容",
        t: "text",
        ph: "域名或 IP 地址",
        hl: true,
      },
      {
        c: "level",
        n: "指令优先级",
        t: "text",
        ph: "8.10 节二进制代码",
        hl: true,
      },
      {
        c: "timestamp",
        n: "生成时间",
        t: "date",
        ph: "yyyy-MM-dd HH:mm:ss",
        hl: true,
      },
    ],
    cols: [
      { k: "commandId", n: "管理指令ID", mono: true },
      { k: "listType", n: "列表类型" },
      { k: "contents", n: "列表内容" },
      { k: "level", n: "指令优先级", mono: true },
      { k: "operationType", n: "操作类型" },
      { k: "timestamp", n: "指令生成时间" },
    ],
    ruleCols: [],
    groups: [
      {
        name: "指令主体",
        items: [
          { k: "commandId", n: "管理指令ID" },
          { k: "version", n: "协议版本号" },
          { k: "provinceId", n: "省ID" },
          { k: "source", n: "指令来源" },
          { k: "idcId", n: "IDC/ISP 标识" },
          { k: "operationType", n: "操作类型" },
          { k: "listType", n: "列表类型" },
          { k: "contents", n: "列表内容" },
          { k: "level", n: "指令优先级" },
          { k: "timestamp", n: "指令生成时间" },
          { k: "batchNo", n: "批次号" },
        ],
      },
      {
        name: "下发与状态",
        items: [
          { k: "cmdStatus", n: "逐设备状态集合" },
          { k: "dispatchTime", n: "下发受理时间" },
          { k: "createTime", n: "创建时间" },
          { k: "updateTime", n: "更新时间" },
        ],
      },
    ],
    labels: {
      provinceId: CHINA_PROVINCE_MAP,
      listType: { "1": "域名", "2": "IP" },
      operationType: { "0": "新增", "1": "删除" },
      source: SOURCE_NAMES,
    },
  },
  {
    key: "blacklist",
    no: 6,
    name: "违法网站列表指令",
    listTitle: "违法网站列表",
    statable: true,
    notice:
      "一条指令的 blackList 是条目数组，页面按「条目」摊平成行：同一指令的多条黑名单会占多行，行状态与所属指令一致。",
    fields: [
      // —— 原型定义（illegal）：blackList 是条目数组，检索时传「域名或 IP」 ——
      {
        c: "commandId",
        n: "指令ID",
        t: "text",
        ph: "违法网站指令唯一ID",
        hl: true,
      },
      cmdStatusField,
      {
        c: "operationType",
        n: "操作类型",
        t: "sel",
        hl: true,
        o: OPERATION_TYPE_O,
      },
      {
        c: "bcontent",
        n: "过滤列表",
        t: "text",
        ph: "域名或 IP 地址",
        hl: true,
      },
      {
        c: "timestamp",
        n: "生成时间",
        t: "date",
        ph: "yyyy-MM-dd HH:mm:ss",
        hl: true,
      },
    ],
    cols: [
      { k: "commandId", n: "管理指令ID", mono: true },
      { k: "btype", n: "列表类型" },
      { k: "bcontent", n: "列表内容" },
      { k: "blevel", n: "指令优先级", mono: true },
      { k: "breason", n: "入黑名单原因" },
      { k: "operationType", n: "操作类型" },
      { k: "timestamp", n: "指令生成时间" },
    ],
    ruleCols: [
      { k: "btype", n: "列表类型" },
      { k: "bcontent", n: "列表内容" },
      { k: "blevel", n: "指令优先级", mono: true },
      { k: "breason", n: "入黑名单原因" },
    ],
    groups: [
      {
        name: "指令主体",
        items: [
          { k: "commandId", n: "管理指令ID" },
          { k: "version", n: "协议版本号" },
          { k: "provinceId", n: "省ID" },
          { k: "source", n: "指令来源" },
          { k: "idcId", n: "IDC/ISP 标识" },
          { k: "operationType", n: "操作类型" },
          { k: "listSummary", n: "黑名单摘要" },
          { k: "timestamp", n: "指令生成时间" },
          { k: "batchNo", n: "批次号" },
        ],
      },
      {
        name: "下发与状态",
        items: [
          { k: "cmdStatus", n: "逐设备状态集合" },
          { k: "dispatchTime", n: "下发受理时间" },
          { k: "createTime", n: "创建时间" },
          { k: "updateTime", n: "更新时间" },
        ],
      },
    ],
    labels: {
      provinceId: CHINA_PROVINCE_MAP,
      btype: { "1": "域名", "2": "IP" },
      operationType: { "0": "新增", "1": "删除" },
      source: SOURCE_NAMES,
    },
  },
  {
    key: "batch",
    no: 7,
    name: "过滤指令下发（批量下发）",
    listTitle: "过滤指令下发（批量下发）",
    statable: true,
    notice:
      "本页列带批次号的批量下发的过滤指令；单条过滤指令在页签 2。检索条件与页签 2 一致，多一个「批次号」。",
    fields: [
      // —— 复制页签 2「过滤指令」，额外增加「批次号」 ——
      {
        c: "commandId",
        n: "批量管理指令ID",
        t: "text",
        ph: "13 位指令ID",
        hl: true,
      },
      cmdStatusField,
      {
        c: "batchNo",
        n: "批次号",
        t: "text",
        ph: "一次 CSV 导入的批次号",
        hl: true,
      },
      {
        c: "commandType",
        n: "流量类型",
        t: "sel",
        hl: true,
        o: COMMAND_TYPE_O,
      },
      { c: "subtype", n: "规则类型", t: "sel", hl: true, o: SUBTYPE_O },
      {
        c: "valueStart",
        n: "规则内容的起始值",
        t: "text",
        ph: "域名/URL/关键字/IP 起始值",
        hl: true,
      },
      {
        c: "valueEnd",
        n: "规则内容的结束值",
        t: "text",
        ph: "仅 IP 类规则有效",
        hl: true,
      },
      { c: "positive", n: "正负向匹配", t: "sel", hl: true, o: POSITIVE_O },
      { c: "block", n: "是否过滤", t: "sel", hl: true, o: BLOCK_O },
      { c: "logFlag", n: "日志记录", t: "sel", hl: true, o: LOG_FILTER_O },
      { c: "reportFlag", n: "日志上传", t: "sel", hl: true, o: REPORT_O },
      {
        c: "redirect",
        n: "重定向地址",
        t: "text",
        ph: "block=2/3 时必填，Base64 编码",
        hl: true,
      },
      {
        c: "effectTime",
        n: "生效时间",
        t: "date",
        ph: "yyyy-MM-dd HH:mm:ss",
        hl: true,
      },
      {
        c: "expiredTime",
        n: "过期时间",
        t: "date",
        ph: "yyyy-MM-dd HH:mm:ss",
        hl: true,
      },
      {
        c: "operationType",
        n: "操作类型",
        t: "sel",
        hl: true,
        o: OPERATION_TYPE_O_FULL,
      },
      {
        c: "level",
        n: "指令优先级",
        t: "text",
        ph: "8.10 节二进制代码",
        hl: true,
      },
      {
        c: "timestamp",
        n: "生成时间",
        t: "date",
        ph: "yyyy-MM-dd HH:mm:ss",
        hl: true,
      },
    ],
    cols: [
      { k: "commandId", n: "管理指令ID", mono: true },
      { k: "batchNo", n: "批次号", mono: true },
      { k: "commandType", n: "流量类型" },
      { k: "subtype", n: "规则类型", alt: "subtypeName" },
      { k: "valueStart", n: "规则内容起始值", mono: true },
      { k: "rules", n: "规则" },
      { k: "block", n: "处置动作" },
      { k: "logFlag", n: "日志记录" },
      { k: "reportFlag", n: "日志上传" },
      { k: "redirect", n: "重定向地址" },
      { k: "effectTime", n: "生效时间" },
      { k: "operationType", n: "操作类型" },
      { k: "timestamp", n: "指令生成时间" },
    ],
    ruleCols: [
      { k: "ruleSeq", n: "序号", mono: true },
      { k: "subtypeName", n: "规则类型" },
      { k: "valueStart", n: "起始值" },
      { k: "valueEnd", n: "结束值" },
      { k: "keywordRange", n: "关键词范围" },
      { k: "positive", n: "匹配方向" },
    ],
    groups: [
      {
        name: "指令主体",
        items: [
          { k: "commandId", n: "管理指令ID" },
          { k: "batchNo", n: "批次号" },
          { k: "version", n: "协议版本号" },
          { k: "provinceId", n: "省ID" },
          { k: "areas", n: "生效省市区县" },
          { k: "source", n: "指令来源" },
          { k: "commandType", n: "流量类型" },
          { k: "batchType", n: "批量类型" },
          { k: "block", n: "处置动作" },
          { k: "reason", n: "过滤原因" },
          { k: "logFlag", n: "日志记录" },
          { k: "reportFlag", n: "日志上传" },
          { k: "redirect", n: "重定向地址" },
          { k: "idcId", n: "IDC/ISP 标识" },
          { k: "houseIds", n: "生效机房ID" },
          { k: "owner", n: "指令属主" },
          { k: "visible", n: "可读标记" },
          { k: "operationType", n: "操作类型" },
          { k: "level", n: "指令优先级" },
          { k: "timestamp", n: "指令生成时间" },
        ],
      },
      {
        name: "下发与状态",
        items: [
          { k: "cmdStatus", n: "逐设备状态集合" },
          { k: "dispatchTime", n: "下发受理时间" },
          { k: "createTime", n: "创建时间" },
          { k: "updateTime", n: "更新时间" },
        ],
      },
    ],
    labels: {
      provinceId: CHINA_PROVINCE_MAP,
      commandType: COMMAND_TYPE_NAMES,
      block: {
        "0": "不过滤",
        "1": "过滤",
        "2": "重定向",
        "3": "弹窗预警页面跳转",
      },
      logFlag: { "0": "不记录", "1": "记录" },
      reportFlag: { "0": "不上传", "1": "上传" },
      log: { "0": "不记录", "1": "记录" },
      report: { "0": "不上传", "1": "上传" },
      operationType: OPERATION_TYPE_NAMES,
      subtype: SUBTYPE_NAMES,
      positive: POSITIVE_NAMES,
      batchType: { "1": "是", "0": "否" },
      source: SOURCE_NAMES,
    },
  },
  {
    key: "baseinfo",
    no: 8,
    name: "基础信息下发",
    listTitle: "基础信息下发",
    statable: true,
    notice: "",
    fields: [
      // —— 原型定义：只有一个条件，直接填机房ID（可重复多次） ——
      {
        c: "houseId",
        n: "机房ID信息",
        t: "text",
        ph: "机房ID，可重复多次",
        hl: true,
      },
      cmdStatusField,
    ],
    cols: [
      { k: "commandId", n: "管理指令ID", mono: true },
      { k: "idcId", n: "IDC/ISP 标识" },
      { k: "provinceId", n: "省ID" },
      { k: "houseSummary", n: "机房ID信息" },
      { k: "timestamp", n: "下发时间" },
    ],
    ruleCols: [],
    groups: [
      {
        name: "指令主体",
        items: [
          { k: "commandId", n: "管理指令ID" },
          { k: "idcId", n: "IDC/ISP 标识" },
          { k: "provinceId", n: "省ID" },
          { k: "yysbs", n: "运营商标识" },
          { k: "houseSummary", n: "机房/地址段摘要" },
          { k: "houseJson", n: "houseIdInfo 原文" },
          { k: "batchNo", n: "批次号" },
        ],
      },
      {
        name: "下发与状态",
        items: [
          { k: "cmdStatus", n: "逐设备状态集合" },
          { k: "dispatchTime", n: "下发受理时间" },
          { k: "createTime", n: "创建时间" },
          { k: "updateTime", n: "更新时间" },
          { k: "timestamp", n: "下发时间" },
        ],
      },
    ],
    labels: {
      provinceId: CHINA_PROVINCE_MAP,
    },
  },
  {
    key: "houseinfo",
    no: 8,
    parent: "baseinfo",
    name: "机房ID信息",
    statable: false,
    detail: false,
    listFrom: "baseinfo",
    notice:
      "取基础信息指令中「生效中」的 houseJson，解析后按机房的 ipSegs 展开：一条 IP 段一行；检索条件在内存里过滤、分页，其中「IP地址」按起止 IP 区间匹配。",
    fields: [
      // —— 原型定义（houseinfo，表 9-4-22） ——
      {
        c: "houseId",
        n: "机房ID",
        t: "text",
        ph: "经营者产生，本单位内唯一",
        hl: true,
      },
      cmdStatusField,
      { c: "houseName", n: "机房名称", t: "text", ph: "模糊匹配", hl: true },
      { c: "segId", n: "IP地址段序号", t: "text", ph: "机房内唯一", hl: true },
      // 起止 IP 合并为一个条件：命中 startIp~endIp 区间，非法 IP 退回模糊匹配
      { c: "ip", n: "IP地址", t: "text", ph: "匹配起止范围", hl: true },
      {
        c: "ipType",
        n: "IP地址使用方式",
        t: "sel",
        hl: true,
        o: [
          ["0", "0：静态"],
          ["1", "1：动态"],
          ["2", "2：保留"],
          ["3", "3：专线"],
        ],
      },
    ],
    cols: [
      { k: "houseId", n: "机房ID", mono: true },
      { k: "houseName", n: "机房名称" },
      { k: "segId", n: "IP段序号" },
      { k: "startIp", n: "起始IP", mono: true },
      { k: "endIp", n: "终止IP", mono: true },
      { k: "ipType", n: "IP使用方式" },
    ],
    ruleCols: [],
    groups: [
      {
        name: "机房与地址段",
        items: [
          { k: "commandId", n: "管理指令ID" },
          { k: "idcId", n: "IDC/ISP 标识" },
          { k: "provinceId", n: "省ID" },
          { k: "houseId", n: "机房ID" },
          { k: "houseName", n: "机房名称" },
          { k: "segId", n: "IP段序号" },
          { k: "startIp", n: "起始IP" },
          { k: "endIp", n: "终止IP" },
          { k: "ipType", n: "IP使用方式" },
          { k: "timestamp", n: "下发时间" },
        ],
      },
    ],
    labels: {
      provinceId: CHINA_PROVINCE_MAP,
      ipType: { "0": "静态", "1": "动态", "2": "保留", "3": "专线" },
    },
  },
  {
    key: "domaincycle",
    no: 9,
    name: "活跃资源上报周期指令",
    statable: true,
    notice: "",
    fields: [
      // —— 原型定义（actcycle） ——
      {
        c: "provinceId",
        n: "省ID",
        t: "sel",
        o: PROVINCE_O,
        hl: true,
      },
      cmdStatusField,
      {
        c: "houseId",
        n: "机房ID",
        t: "text",
        ph: "无法明确到机房时可选填",
        hl: true,
      },
      {
        c: "reportTime",
        n: "上报周期",
        t: "text",
        ph: "分钟，5 的整数倍",
        hl: true,
      },
    ],
    cols: [
      { k: "commandId", n: "管理指令ID", mono: true },
      { k: "provinceId", n: "省ID" },
      { k: "houseId", n: "机房ID", mono: true },
      { k: "reportTime", n: "上报周期(分钟)" },
      { k: "timestamp", n: "指令生成时间" },
    ],
    ruleCols: [],
    groups: [
      {
        name: "指令主体",
        items: [
          { k: "commandId", n: "管理指令ID" },
          { k: "provinceId", n: "省ID" },
          { k: "houseId", n: "机房ID" },
          { k: "reportTime", n: "上报周期(分钟)" },
          { k: "batchNo", n: "批次号" },
        ],
      },
      {
        name: "下发与状态",
        items: [
          { k: "cmdStatus", n: "逐设备状态集合" },
          { k: "dispatchTime", n: "下发受理时间" },
          { k: "createTime", n: "创建时间" },
          { k: "updateTime", n: "更新时间" },
          { k: "timestamp", n: "指令生成时间" },
        ],
      },
    ],
    labels: {
      provinceId: CHINA_PROVINCE_MAP,
    },
  },
];
