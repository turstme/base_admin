import {
  COLLECT_TYPE_OPTIONS,
  COLLECT_WAY_OPTIONS,
  COMMAND_SOURCE_OPTIONS,
  CYCLE_TYPE_OPTIONS,
  DATA_AREA_OPTIONS,
  IS_OR_NOT_OPTIONS,
  OPERATION_TYPE_OPTIONS,
  UPLOAD_OPTIONS,
} from "@/constant/command";
import { CMD_STATUS_OPTIONS } from "@/api/command-management/command";

/** 下拉选项 */
export interface FieldOption {
  label: string;
  value: string;
}

/**
 * 高级检索字段(指令管理 / 流采指令)
 *
 * field 必须是后端 QueryCondition 白名单里的实体属性名, 否则接口直接返回
 * `400 不支持的字段` (实测: collect 实体无 ruleType / domain / destIp / protocolType)。
 *
 * ⚠️ 缺失能力: 规范里的规则类型 / 域名 / 目的 IP / 传输层协议都只存在于
 * ruleJson 中, 后端未开放对应查询字段, 只能用「规则内容(ruleSummary)」模糊检索。
 */
export const createFields = () => [
  {
    logicRelation: "AND",
    field: "commandId",
    name: "指令编号",
    // 后端 commandId 是 Long, 用 LIKE 会直接 400
    // 「字段 commandId 不是字符型，不支持操作符 LIKE」; 实测 EQ + 13 位编号可正常返回,
    // 故固定 EQ, 组件用 number 以拦截非数字输入(SearchPlus 会自动校验)
    operator: "EQ",
    componentType: "number",
    value: "",
    options: [],
  },
  {
    logicRelation: "AND",
    field: "source",
    name: "指令来源",
    operator: "IN",
    componentType: "select",
    value: "",
    options: COMMAND_SOURCE_OPTIONS,
  },
  {
    logicRelation: "AND",
    field: "cmdStatus",
    name: "指令状态",
    // cmdStatus 是多设备状态聚合串, 实际取值形如:
    //   "1"                              —— 单设备单状态
    //   "192.0.2.10=4"                   —— 单设备(IP=状态码)
    //   "192.0.2.10=3,192.0.2.11=1,..."  —— 多设备
    // IN 按整串相等匹配会漏行, 改用 CONTAIN_SEPARATE 按 token 包含匹配。
    // ⚠️ 已知局限(实测 5 个指令页均如此):
    //   1. 后端默认分隔符是 ",", 只匹配「完整 token」, 因此单独检索状态码 1/2/3/4 恒为 0 行;
    //   2. 若声明 separator: "=", 单设备行可命中, 但仅最后一个 IP 段的 segment 生效,
    //      且 SearchPlus 目前不透传 separator, 前端无法真正启用;
    //   3. 多选(如 1,2)在任何分隔符下都为 0 行。
    // 结论: 保持 CONTAIN_SEPARATE 现状; 彻底修复需后端提供独立的 statusCode 查询字段。
    operator: "CONTAIN_SEPARATE",
    componentType: "CONTAIN_SEPARATE",
    value: "",
    options: CMD_STATUS_OPTIONS,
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
    field: "collectType",
    name: "采集方式",
    operator: "IN",
    componentType: "select",
    value: "",
    options: COLLECT_TYPE_OPTIONS,
  },
  {
    logicRelation: "AND",
    field: "dataArea",
    name: "流量数据使用者",
    operator: "IN",
    componentType: "select",
    value: "",
    options: DATA_AREA_OPTIONS,
  },
  {
    logicRelation: "AND",
    field: "cycleType",
    name: "轮巡标示",
    operator: "IN",
    componentType: "select",
    value: "",
    options: CYCLE_TYPE_OPTIONS,
  },
  {
    logicRelation: "AND",
    field: "collectWay",
    name: "采集方向",
    operator: "IN",
    componentType: "select",
    value: "",
    options: COLLECT_WAY_OPTIONS,
  },
  {
    logicRelation: "AND",
    field: "opType",
    name: "操作类型",
    operator: "IN",
    componentType: "select",
    value: "",
    options: OPERATION_TYPE_OPTIONS,
  },
  {
    logicRelation: "AND",
    field: "logFlag",
    name: "日志记录",
    operator: "IN",
    componentType: "select",
    value: "",
    options: IS_OR_NOT_OPTIONS,
  },
  {
    logicRelation: "AND",
    field: "idcId",
    name: "IDC 编码",
    operator: "LIKE",
    componentType: "input",
    value: "",
    options: [],
  },
  {
    logicRelation: "AND",
    field: "houseIds",
    name: "机房 ID",
    operator: "LIKE",
    componentType: "input",
    value: "",
    options: [],
  },
  {
    logicRelation: "AND",
    field: "ruleSummary",
    name: "规则内容",
    operator: "LIKE",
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
  /* ------------------------------------------------------------------
   * 补充字段: 后端查询白名单已支持、原页面未开放的字段(均已实测 code=0)
   * ------------------------------------------------------------------ */
  {
    logicRelation: "AND",
    field: "startTime",
    name: "采集开始时间",
    operator: "GE",
    componentType: "time",
    value: "",
    options: [],
  },
  {
    logicRelation: "AND",
    field: "endTime",
    name: "采集结束时间",
    operator: "GE",
    componentType: "time",
    value: "",
    options: [],
  },
  {
    logicRelation: "AND",
    field: "proportion",
    name: "采集比例",
    // 库中存 DECIMAL(1.0000), EQ 传 "1" 可命中
    operator: "EQ",
    componentType: "number",
    value: "",
    options: [],
  },
  {
    logicRelation: "AND",
    field: "protocolReportType",
    name: "协议扩展信息报送类型",
    // 多选值以 "|" 拼接(如 "1|2|3"), LIKE 才能按单个类型命中
    operator: "LIKE",
    componentType: "input",
    value: "",
    options: [],
  },
  {
    logicRelation: "AND",
    field: "reportFlag",
    name: "日志上传",
    operator: "EQ",
    componentType: "select",
    value: "",
    options: UPLOAD_OPTIONS,
  },
  {
    logicRelation: "AND",
    field: "dataRecovery",
    name: "文件还原",
    operator: "EQ",
    componentType: "select",
    value: "",
    options: IS_OR_NOT_OPTIONS,
  },
  {
    logicRelation: "AND",
    field: "protocolReport",
    name: "协议扩展信息报送",
    operator: "EQ",
    componentType: "select",
    value: "",
    options: IS_OR_NOT_OPTIONS,
  },
  {
    logicRelation: "AND",
    field: "version",
    name: "接口版本",
    operator: "EQ",
    componentType: "input",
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
