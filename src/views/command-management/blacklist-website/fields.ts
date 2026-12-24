import { PROVINCE_OPTIONS } from "@/constant/province";
import {
  COMMAND_SOURCE_OPTIONS,
  OPERATION_TYPE_OPTIONS,
} from "@/constant/command";
import { CMD_STATUS_OPTIONS } from "@/api/command-management/command";

/**
 * 高级检索字段(指令管理 / 违法网站列表指令)
 *
 * field 必须是后端 QueryCondition 白名单里的实体属性名。实测 blacklist 支持:
 *   commandId / version / provinceId / source / idcId / operationType /
 *   cmdStatus / batchNo / createTime / updateTime / rawXml / timestamp /
 *   listSummary / listJson
 *
 * 说明: 后端把黑名单条目整体存在 listJson(JSON 数组字符串)里, 检索侧额外冗余
 * 一份 listSummary(形如「a.com、192.0.2.98」)。没有独立的 type / contents /
 * reason 列, 因此只能对 listSummary 做模糊检索, 无法按「类型」或
 * 「入黑名单原因」精确过滤 —— 这是接口现状, 前端按此对接。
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
    field: "provinceId",
    name: "上报省份",
    operator: "IN",
    componentType: "select",
    value: "",
    options: PROVINCE_OPTIONS,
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
    field: "listSummary",
    name: "黑名单列表内容",
    operator: "LIKE",
    componentType: "input",
    value: "",
    options: [],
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
    field: "operationType",
    name: "操作类型",
    operator: "IN",
    componentType: "select",
    value: "",
    options: OPERATION_TYPE_OPTIONS,
  },
  {
    logicRelation: "AND",
    field: "timestamp",
    name: "生成时间",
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
    field: "version",
    name: "接口版本",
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
