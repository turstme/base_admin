/**
 * 导出内容枚举
 */
export const ExportContentEnum: Record<string, OptionType> = {
  LOG: { value: "LOG", label: "日志" },
  ATTACHMENT: { value: "ATTACHMENT", label: "取证" },
};

/**
 * 导出格式枚举
 */
export const ExportFileFormatEnum: Record<string, OptionType> = {
  EXCEL: { value: "EXCEL", label: "EXCEL" },
  CSV: { value: "CSV", label: "CSV" },
};

/**
 * 导出方式枚举（演示版: 决定导出数据选取方式）
 */
export const ExportModeEnum: Record<string, OptionType> = {
  RANDOM: { value: "RANDOM", label: "随机" },
  LATEST: { value: "LATEST", label: "按照最新时间" },
};

/**
 * 报表文件格式枚举（XLSX / DOCX），value 用于接口 formats 传参
 */
export const ReportFileFormatEnum = {
  XLSX: { value: "XLSX" as const, label: "XLSX" },
  DOCX: { value: "DOCX" as const, label: "DOCX" },
};
