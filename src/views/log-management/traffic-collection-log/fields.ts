import {
  APPLICATION_PROTOCOL_OPTIONS,
  BUSINESS_PROTOCOL_OPTIONS,
  TRANSPORT_PROTOCOL_OPTIONS,
} from "@/constant/command";

/** 下拉选项 */
export interface FieldOption {
  label: string;
  value: string;
}

/**
 * 高级检索字段(日志管理 / 流采日志)
 *
 * 字段与接口规范 9.4「流量采集日志」保持一致, 查询走后端
 * POST /api/logs/flow-collect/advanced/page。
 *
 * ⚠️ 后端对检索字段做白名单校验, 且 `logId` / `commandId` 落库为无符号整型,
 * 用 LIKE 会直接 500(`Illegal type UInt64 of argument of function like`),
 * 因此这两项固定走 EQ 精确匹配; `idcId` / IP / 域名等为字符串, 仍可用 LIKE。
 */
export const createFields = () => [
  {
    logicRelation: "AND",
    field: "logId",
    name: "日志ID",
    // 后端 logId 为 Long, 用 LIKE 会 400; number 组件可拦截非数字输入
    operator: "EQ",
    componentType: "number",
    value: "",
    options: [],
  },
  {
    logicRelation: "AND",
    field: "commandId",
    name: "指令编号",
    // 后端 commandId 为 Long, 同上
    operator: "EQ",
    componentType: "number",
    value: "",
    options: [],
  },
  {
    logicRelation: "AND",
    field: "idcId",
    name: "IDC编号",
    operator: "LIKE",
    componentType: "input",
    value: "",
    options: [],
  },
  {
    logicRelation: "AND",
    field: "srcIp",
    name: "源IP",
    operator: "LIKE",
    componentType: "input",
    value: "",
    options: [],
  },
  {
    logicRelation: "AND",
    field: "destIp",
    name: "目的IP",
    operator: "LIKE",
    componentType: "input",
    value: "",
    options: [],
  },
  {
    logicRelation: "AND",
    field: "domain",
    name: "域名",
    operator: "LIKE",
    componentType: "input",
    value: "",
    options: [],
  },
  {
    logicRelation: "AND",
    field: "url",
    name: "URL",
    operator: "LIKE",
    componentType: "input",
    value: "",
    options: [],
  },
  {
    logicRelation: "AND",
    field: "protocolType",
    name: "传输层协议",
    operator: "IN",
    componentType: "select",
    value: "",
    options: TRANSPORT_PROTOCOL_OPTIONS,
  },
  {
    logicRelation: "AND",
    field: "applicationProtocol",
    name: "应用层协议",
    operator: "IN",
    componentType: "select",
    value: "",
    options: APPLICATION_PROTOCOL_OPTIONS,
  },
  {
    logicRelation: "AND",
    field: "businessProtocol",
    name: "业务协议",
    operator: "IN",
    componentType: "select",
    value: "",
    options: BUSINESS_PROTOCOL_OPTIONS,
  },
  {
    logicRelation: "AND",
    field: "accessTime",
    name: "访问时间",
    operator: "GE",
    componentType: "time",
    value: "",
    options: [],
  },
];
