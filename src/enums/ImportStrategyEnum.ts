/**
 * 数据导入冲突策略枚举
 */
export enum ImportStrategyEnum {
  /** 丢弃：冲突时跳过已存在记录 */
  SKIP = "SKIP",
  /** 覆盖：冲突时更新已存在记录（保留 id，覆盖其余字段） */
  OVERWRITE = "OVERWRITE",
}

/**
 * 数据导入冲突策略选项（用于单选渲染）
 */
export const ImportStrategyOptions: OptionType[] = [
  {
    value: ImportStrategyEnum.SKIP,
    label: "丢弃：冲突时跳过已存在记录",
  },
  {
    value: ImportStrategyEnum.OVERWRITE,
    label: "覆盖：冲突时更新已存在记录（保留 id，覆盖其余字段）",
  },
];
