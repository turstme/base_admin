import { PROVINCE_OPTIONS } from "@/constant/province";
import {
  DATA_STATE_TYPE_OPTIONS,
  DEVICE_MODULE_TYPE_OPTIONS,
} from "@/constant/command";

/**
 * 高级检索字段(日志管理 / 流量文件)
 *
 * 查询走后端 POST /api/logs/flow-files/advanced/page, 字段逐项比对白名单实测:
 * - 支持: flowFileName / houseId / dataType / reportDate / commandId / provinceId /
 *   vendorId / deviceType / deviceId / filePath / insertTime / day;
 * - 数值型(houseId / commandId / provinceId / vendorId / deviceType)用 LIKE 会
 *   报「字段 x 不是字符型, 不支持操作符 LIKE」, 固定走 EQ / IN;
 * - reportDate 是 date 列, 传 `yyyy-MM-dd` 与 `yyyy-MM-dd HH:mm:ss` 都能命中,
 *   这里沿用 SearchPlus 的 datetime 选择器, 由用户选到日即可;
 * - 台账没有 logId 也没有详情接口, 详情直接取列表行, 故不提供日志ID检索项。
 */
export const createFields = () => [
  {
    logicRelation: "AND",
    field: "flowFileName",
    name: "流量文件名称",
    operator: "LIKE",
    componentType: "input",
    value: "",
    options: [],
  },
  {
    logicRelation: "AND",
    field: "houseId",
    name: "机房编号",
    operator: "EQ",
    componentType: "number",
    value: "",
    options: [],
  },
  {
    logicRelation: "AND",
    field: "dataType",
    name: "数据类型",
    operator: "IN",
    componentType: "select",
    value: "",
    options: DATA_STATE_TYPE_OPTIONS,
  },
  {
    logicRelation: "AND",
    field: "reportDate",
    name: "上报日期",
    operator: "GE",
    componentType: "time",
    value: "",
    options: [],
  },
  {
    logicRelation: "AND",
    field: "commandId",
    name: "指令编号",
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
    field: "vendorId",
    name: "厂商编号",
    operator: "EQ",
    componentType: "number",
    value: "",
    options: [],
  },
  {
    logicRelation: "AND",
    field: "deviceType",
    name: "设备类型",
    operator: "IN",
    componentType: "select",
    value: "",
    options: DEVICE_MODULE_TYPE_OPTIONS,
  },
  {
    logicRelation: "AND",
    field: "deviceId",
    name: "设备编号",
    operator: "LIKE",
    componentType: "input",
    value: "",
    options: [],
  },
  {
    logicRelation: "AND",
    field: "filePath",
    name: "文件存放路径",
    operator: "LIKE",
    componentType: "input",
    value: "",
    options: [],
  },
  {
    logicRelation: "AND",
    field: "insertTime",
    name: "插入时间",
    operator: "GE",
    componentType: "time",
    value: "",
    options: [],
  },
];
