import { PROVINCE_OPTIONS } from "@/constant/province";
import { CMD_STATUS_OPTIONS } from "@/api/command-management/command";

/**
 * 高级检索字段(指令管理 / 活跃资源上报周期指令)
 *
 * 规范条款: 9.4.1.8(表 9-4-10), 报文根节点 findDomainCycle。
 *
 * ⚠️ 路径变量是 domaincycle, 不是 activecycle(后者后端 500「不支持的指令类型」)。
 *
 * field 取后端 QueryCondition 白名单里的实体属性名, 传未开放字段会直接返回
 * `400 不支持的字段: xxx`。实测 domaincycle 白名单仅 8 项:
 *   commandId / provinceId / houseId / reportTime / cmdStatus / batchNo /
 *   createTime / updateTime
 * source / operationType / version / timestamp 均为「不支持的字段」。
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
    // cmdStatus 是多设备状态聚合串, 统一用 CONTAIN_SEPARATE 按 token 包含匹配
    operator: "CONTAIN_SEPARATE",
    componentType: "CONTAIN_SEPARATE",
    value: "",
    options: CMD_STATUS_OPTIONS,
  },
  {
    logicRelation: "AND",
    field: "houseId",
    name: "机房ID",
    // houseId 为长整型, 只能用数值类运算符
    operator: "EQ",
    componentType: "number",
    value: "",
    options: [],
  },
  {
    logicRelation: "AND",
    field: "reportTime",
    name: "上报周期(分钟)",
    // reportTime 为长整型, 取值 0-1440 且须为 5 的整数倍
    operator: "EQ",
    componentType: "number",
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
