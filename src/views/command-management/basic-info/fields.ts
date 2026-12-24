import { PROVINCE_OPTIONS } from "@/constant/province";
import { CMD_STATUS_OPTIONS } from "@/api/command-management/command";

/**
 * 高级检索字段(指令管理 / 基础信息下发指令)
 *
 * 规范条款: 9.4.1.18(表 9-4-21 / 9-4-22), 报文根节点 baseihipInfo。
 *
 * field 取后端 QueryCondition 白名单里的实体属性名, 传未开放字段会直接返回
 * `400 不支持的字段: xxx`。实测 baseinfo 白名单仅 8 项:
 *   commandId / provinceId / idcId / yysbs / cmdStatus / batchNo /
 *   createTime / updateTime
 * source / operationType / houseId / houseName / version / timestamp 均为
 * 「不支持的字段」, 不要因为它们出现在其它指令页就照抄过来。
 */
export const createFields = () => [
  {
    logicRelation: "AND",
    field: "commandId",
    name: "指令编号",
    // 后端 commandId 是 Long, 用 LIKE 会直接 400; 固定 EQ + 13 位编号
    operator: "EQ",
    componentType: "number",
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
    field: "cmdStatus",
    name: "指令状态",
    // cmdStatus 是多设备状态聚合串, 形如 "192.0.2.10=3,192.0.2.11=1",
    // IN 按整串相等会漏行, 统一用 CONTAIN_SEPARATE 按 token 包含匹配
    operator: "CONTAIN_SEPARATE",
    componentType: "CONTAIN_SEPARATE",
    value: "",
    options: CMD_STATUS_OPTIONS,
  },
  {
    logicRelation: "AND",
    field: "idcId",
    name: "IDC/ISP经营者ID",
    operator: "LIKE",
    componentType: "input",
    value: "",
    options: [],
  },
  {
    logicRelation: "AND",
    field: "yysbs",
    name: "运营商标识",
    // 后端字段名全小写 yysbs(报文节点为 YYSBS, 不用于检索)
    operator: "LIKE",
    componentType: "input",
    value: "",
    options: [],
  },
  {
    logicRelation: "AND",
    field: "batchNo",
    name: "批次号",
    operator: "EQ",
    componentType: "input",
    value: "",
    options: [],
  },
  {
    logicRelation: "AND",
    field: "createTime",
    name: "创建时间",
    operator: "GE",
    componentType: "time",
    value: "",
    options: [],
  },
  {
    logicRelation: "AND",
    field: "updateTime",
    name: "更新时间",
    operator: "GE",
    componentType: "time",
    value: "",
    options: [],
  },
];
