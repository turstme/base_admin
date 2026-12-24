import { PROVINCE_OPTIONS } from "@/constant/province";
import {
  APPLICATION_PROTOCOL_OPTIONS,
  BUSINESS_PROTOCOL_OPTIONS,
  TRAFFIC_TYPE_OPTIONS,
  TRANSPORT_PROTOCOL_OPTIONS,
} from "@/constant/command";

/**
 * 高级检索字段(日志管理 / 活跃IP和域名资源统计信息)
 *
 * 字段取自接口规范 9.4.1.9 表 9-4-11, 并逐项比对后端
 * POST /api/logs/active-ip/advanced/page 的字段白名单:
 * - 只有表 9-4-11 的上报节点 + day 可检索, 没有 logId / commandId /
 *   srcIp / destIp / timeStamp / url / content, 传错字段直接 400「不支持的字段」;
 * - 数值型(houseId / port / 码值类 / visitsCount)只能用 EQ、IN、GE、LE,
 *   LIKE 会报「字段 x 不是字符型, 不支持操作符 LIKE」;
 * - findIpListFirstTime / findIpListLastTime 是 LocalDateTime, 用 time + GE;
 * - title 规范要求 base64 编码上报(见 shared/adapter.ts 的 toSpecText),
 *   明文 LIKE 不会命中, 故不放入检索项。
 */
export const createFields = () => [
  {
    logicRelation: "AND",
    field: "provinceId",
    name: "省 ID",
    operator: "IN",
    componentType: "select",
    value: "",
    options: PROVINCE_OPTIONS,
  },
  {
    logicRelation: "AND",
    field: "idcId",
    name: "IDC/ISP 经营者 ID",
    operator: "LIKE",
    componentType: "input",
    value: "",
    options: [],
  },
  {
    logicRelation: "AND",
    field: "houseId",
    name: "机房 ID",
    // 后端 houseId 为 Long, 用 number 组件同时拦截非数字输入
    operator: "EQ",
    componentType: "number",
    value: "",
    options: [],
  },
  {
    logicRelation: "AND",
    field: "findDomainListDomain",
    name: "在线活跃的域名",
    operator: "LIKE",
    componentType: "input",
    value: "",
    options: [],
  },
  {
    logicRelation: "AND",
    field: "ip",
    name: "活跃 IP",
    operator: "LIKE",
    componentType: "input",
    value: "",
    options: [],
  },
  {
    logicRelation: "AND",
    field: "ipdomain",
    name: "活跃域名对应 IP",
    operator: "LIKE",
    componentType: "input",
    value: "",
    options: [],
  },
  {
    logicRelation: "AND",
    field: "port",
    name: "应用端口",
    operator: "EQ",
    componentType: "number",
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
    field: "findIpListFirstTime",
    name: "首次采集时间",
    operator: "GE",
    componentType: "time",
    value: "",
    options: [],
  },
  {
    logicRelation: "AND",
    field: "findIpListLastTime",
    name: "最后活跃时间",
    operator: "GE",
    componentType: "time",
    value: "",
    options: [],
  },
  {
    logicRelation: "AND",
    field: "visitsCount",
    name: "访问量",
    operator: "GE",
    componentType: "number",
    value: "",
    options: [],
  },
];
