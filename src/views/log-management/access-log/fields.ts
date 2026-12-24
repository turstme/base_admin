import {
  APPLICATION_PROTOCOL_OPTIONS,
  BUSINESS_PROTOCOL_OPTIONS,
  TRANSPORT_PROTOCOL_OPTIONS,
} from "@/constant/command";

/**
 * 高级检索字段(日志管理 / 访问日志)
 *
 * 查询走后端 POST /api/logs/access/advanced/page, 字段逐项对齐后端白名单实测结果:
 * - 支持: logId / version / idcId / houseId / srcIp / destIp / srcPort / destPort /
 *   url / domain / protocolType / applicationProtocol / businessProtocol / accessTime / day;
 * - 不支持(加了会 400 不支持的字段): commandId / timeStamp / pcapList;
 * - 数值型字段(logId / houseId)用 LIKE 会 400, 固定走 EQ 精确匹配;
 * - accessTime 后端为 LocalDateTime, 值必须是 `yyyy-MM-dd HH:mm:ss`。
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
    field: "idcId",
    name: "IDC编号",
    operator: "LIKE",
    componentType: "input",
    value: "",
    options: [],
  },
  {
    logicRelation: "AND",
    field: "houseId",
    name: "机房编号",
    // 后端 houseId 为 Long, 同上
    operator: "EQ",
    componentType: "number",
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
