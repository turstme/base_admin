import {
  AUDIT_OPERATE_TYPE_OPTIONS,
  DEVICE_MODULE_TYPE_OPTIONS,
  LOG_TYPE_OPTIONS,
} from "@/constant/command";

/**
 * 高级检索字段(日志管理 / 审计日志)
 *
 * 字段与接口规范 9.4「日志审计查询结果(logAudit)」保持一致, 并逐项对齐后端
 * POST /api/logs/audit/advanced/page 的白名单与类型:
 * - 三类日志里只有审计日志的 logId 是字符型(可用 LIKE), 其余三类是数值型;
 * - houseId 是数值型, 用 LIKE 会报「字段 houseId 不是字符型」;
 * - logType / deviceType / operateType 是数值型码值, 走 IN + 码值;
 * - 审计日志没有 commandId / srcIp / destIp, 这三项不能加检索项。
 */
export const createFields = () => [
  {
    logicRelation: "AND",
    field: "logId",
    name: "日志 ID",
    // 审计日志的 logId 后端是字符型, 支持 LIKE(与其它三类相反)
    operator: "LIKE",
    componentType: "input",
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
    field: "houseId",
    name: "机房编号",
    // 后端 houseId 为 Long, 不支持 LIKE; number 组件可拦截非数字输入,
    // 避免触发「字段 houseId 的值 xxx 与类型 Long 不匹配」400
    operator: "EQ",
    componentType: "number",
    value: "",
    options: [],
  },
  {
    logicRelation: "AND",
    field: "logType",
    name: "日志类型",
    operator: "IN",
    componentType: "select",
    value: "",
    options: LOG_TYPE_OPTIONS,
  },
  {
    logicRelation: "AND",
    field: "deviceType",
    name: "设备(模块)类型",
    operator: "IN",
    componentType: "select",
    value: "",
    options: DEVICE_MODULE_TYPE_OPTIONS,
  },
  {
    logicRelation: "AND",
    field: "userName",
    name: "用户名称",
    operator: "LIKE",
    componentType: "input",
    value: "",
    options: [],
  },
  {
    logicRelation: "AND",
    field: "operateType",
    name: "操作类型",
    operator: "IN",
    componentType: "select",
    value: "",
    options: AUDIT_OPERATE_TYPE_OPTIONS,
  },
  {
    logicRelation: "AND",
    field: "operateTime",
    name: "操作时间",
    operator: "GE",
    componentType: "time",
    value: "",
    options: [],
  },
];
