import { PROVINCE_OPTIONS } from "@/constant/province";
import {
  APPLICATION_PROTOCOL_OPTIONS,
  TRAFFIC_TYPE_OPTIONS,
  TRANSPORT_PROTOCOL_OPTIONS,
  VIRUS_OS_OPTIONS,
} from "@/constant/command";

/**
 * 高级检索字段(日志管理 / 过滤日志)
 *
 * 字段与接口规范 9.4「过滤日志(filterResult)」保持一致, 并逐项对齐后端
 * POST /api/logs/filter/advanced/page 的白名单与类型:
 * - 数值型字段(logId / commandId / 端口 / 码值类)只能用 EQ、IN、GE, 用 LIKE 会报
 *   「字段 x 不是字符型, 不支持操作符 LIKE」;
 * - 过滤日志的传输层协议字段名是 protocol, 域名字段名是 domainName,
 *   与监测/流采日志的 protocolType / domain 不同, 不能混用。
 */
export const createFields = () => [
  {
    logicRelation: "AND",
    field: "logId",
    name: "日志 ID",
    // 后端 logId 为 Long, 不支持 LIKE; 用 number 组件同时拦截非数字输入,
    // 避免 "abc" 这类值触发「字段 logId 的值 xxx 与类型 Long 不匹配」400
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
    name: "IDC 编号",
    operator: "LIKE",
    componentType: "input",
    value: "",
    options: [],
  },
  {
    logicRelation: "AND",
    field: "provinceId",
    name: "上报省份",
    operator: "IN",
    componentType: "select",
    value: "",
    options: PROVINCE_OPTIONS,
  },
  {
    logicRelation: "AND",
    field: "srcIp",
    name: "源 IP",
    operator: "LIKE",
    componentType: "input",
    value: "",
    options: [],
  },
  {
    logicRelation: "AND",
    field: "destIp",
    name: "目的 IP",
    operator: "LIKE",
    componentType: "input",
    value: "",
    options: [],
  },
  {
    logicRelation: "AND",
    field: "domainName",
    name: "域名",
    operator: "LIKE",
    componentType: "input",
    value: "",
    options: [],
  },
  {
    logicRelation: "AND",
    field: "trafficType",
    name: "流量类型",
    operator: "IN",
    componentType: "select",
    value: "",
    options: TRAFFIC_TYPE_OPTIONS,
  },
  {
    logicRelation: "AND",
    field: "protocol",
    name: "传输层协议",
    // 过滤日志专用字段名(监测/流采日志是 protocolType), 后端为 Integer 码值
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
    field: "virusOs",
    name: "病毒主机操作系统",
    operator: "IN",
    componentType: "select",
    value: "",
    options: VIRUS_OS_OPTIONS,
  },
  {
    logicRelation: "AND",
    field: "gatherTime",
    name: "取证时间",
    operator: "GE",
    componentType: "time",
    value: "",
    options: [],
  },
];
