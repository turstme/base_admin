import { PROVINCE_OPTIONS } from "@/constant/province";
import {
  APPLICATION_PROTOCOL_OPTIONS,
  TRAFFIC_TYPE_OPTIONS,
} from "@/constant/command";

/**
 * 高级检索字段(日志管理 / 活跃URL资源统计信息)
 *
 * 字段取自接口规范 9.4.1.10 表 9-4-12, 并逐项比对后端
 * POST /api/logs/active-url/advanced/page 的字段白名单:
 * - 表 9-4-12 没有 findDomainListDomain / ipdomain / port / protocol /
 *   businessProtocol, 也没有 logId / commandId / timeStamp, 传错字段直接 400;
 * - 数值型(houseId / 码值类 / visitsCount)只能用 EQ、IN、GE、LE;
 * - findIpListFirstTime / findIpListLastTime 是 LocalDateTime, 用 time + GE;
 * - url / referer / location / title / content 规范要求 base64 编码上报
 *   (见 shared/adapter.ts 的 toSpecText), 明文 LIKE 不会命中, 故不放入检索项。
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
    field: "ip",
    name: "对应 IP 地址",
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
    field: "applicationProtocol",
    name: "应用层协议",
    operator: "IN",
    componentType: "select",
    value: "",
    options: APPLICATION_PROTOCOL_OPTIONS,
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
