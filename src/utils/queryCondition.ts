/**
 * ============================================================
 * 高级检索条件 → 后端 QueryCondition
 * ------------------------------------------------------------
 * 指令管理与日志管理共用同一套检索契约, 对齐后端 OpenAPI:
 *   components.schemas.QueryCondition / GeneralPageQueryRequest
 * 各业务模块的 adapter 直接复用这里, 避免同一份转换逻辑出现多个副本。
 * ============================================================
 */

/** 后端支持的高级检索运算符(与 OpenAPI 枚举一一对应) */
export const CONDITION_OPERATORS = [
  "EQ",
  "NEQ",
  "LIKE",
  "NOT_LIKE",
  "GT",
  "LT",
  "GE",
  "LE",
  "BETWEEN",
  "IN",
  "NOT_IN",
  "IS_NULL",
  "IS_NOT_NULL",
  "IS_EMPTY",
  "IS_NOT_EMPTY",
  "CONTAIN_SEPARATE",
] as const;

export type ConditionOperator = (typeof CONDITION_OPERATORS)[number];

/** 高级检索组件(@/components/SearchPlus)抛出的单个条件 */
export interface SearchCondition {
  logicRelation?: string;
  field: string;
  name?: string;
  operator: string;
  componentType?: string;
  value?: unknown;
}

/** 后端 QueryCondition */
export interface QueryCondition {
  /** 取后端实体属性名(驼峰), 也接受表列名(下划线) */
  field: string;
  operator: ConditionOperator;
  /** IS_NULL 等无值运算符可不传 */
  value?: string;
  /** BETWEEN 的第二个值 */
  secondValue?: string;
  /** 与前一个条件的逻辑关系, 默认 AND */
  logicRelation?: "AND" | "OR" | "NOT";
  /** CONTAIN_SEPARATE 的集合分隔符, 默认逗号 */
  separator?: string;
}

const isEmptyValue = (value: unknown) =>
  value === "" ||
  value === undefined ||
  value === null ||
  (Array.isArray(value) && value.length === 0);

/**
 * 高级检索条件 → 后端 QueryCondition
 *
 * 空值条件不参与查询; 多选值最终要拼成逗号串。
 *
 * ⚠️ 后端 `QueryCondition.value` 强类型为 String(实测传数组直接
 * `400 JSON parse error: Cannot deserialize value of type java.lang.String
 * from Array value`), `IN` / `NOT_IN` 只认逗号分隔的字符串, 这是接口契约
 * 而非前端兜底, 不要再往下游加拆包逻辑。
 */
export const toQueryConditions = (
  conditions: SearchCondition[]
): QueryCondition[] =>
  conditions
    .filter((item) => !isEmptyValue(item.value))
    .map((item) => {
      const operator = CONDITION_OPERATORS.includes(
        item.operator as ConditionOperator
      )
        ? (item.operator as ConditionOperator)
        : "EQ";
      return {
        field: item.field,
        operator,
        value: Array.isArray(item.value)
          ? item.value.join(",")
          : String(item.value ?? ""),
        logicRelation: (item.logicRelation || "AND") as "AND" | "OR" | "NOT",
        ...(operator === "CONTAIN_SEPARATE" ? { separator: "," } : {}),
      };
    });
