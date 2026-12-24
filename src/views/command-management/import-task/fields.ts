import { CMD_STATUS_OPTIONS } from "@/api/command-management/command";
import { COMMAND_TYPE_MAP } from "@/constant/command";

const toOptions = (map: Record<string, string>) =>
  Object.entries(map).map(([value, label]) => ({ label, value }));

/**
 * 高级检索字段(指令管理 / 批量导入任务)
 *
 * 后端 /api/commands/batches/advanced/page 只认三个字段:
 * batchNo / cmdType / cmdStatus(别名 status), 其余字段直接 400,
 * 因此这里不提供创建时间等字段的检索项。
 * cmdStatus 仅支持 EQ / IN / IS_NULL / IS_NOT_NULL。
 */
export const createFields = () => [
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
    field: "cmdType",
    name: "指令类型",
    operator: "IN",
    componentType: "select",
    value: "",
    options: toOptions(COMMAND_TYPE_MAP),
  },
  {
    logicRelation: "AND",
    field: "cmdStatus",
    name: "指令状态",
    operator: "IN",
    componentType: "select",
    value: "",
    options: CMD_STATUS_OPTIONS,
  },
];
