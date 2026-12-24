// 爬取任务来源
export const enum TaskSource {
  /**
   * 企业侧自用
   */
  PERSONAL = 0,

  /**
   * 部侧下发
   */
  ISSUDED = 1,
}
// 审核结果
export const enum CheckResult {
  /**
   * 违规
   */
  ILLEGAL = 1,

  /**
   * 正常
   */
  NORMAL = 0,
}

// 深伪审核结果
export const enum DeepFakeCheckResult {
  /**
   * 伪造
   */
  DEEP_FAKE = 1,

  /**
   * 正常
   */
  NORMAL = 0,
}

// 审核状态
export const enum CheckStatus {
  /**
   * 已审核
   */
  CHECKED = 0,

  /**
   * 待审核
   */
  UNCHECKED = 1,
}

// 流量类型 ：1:入向；2：出向。
export const enum TrafficType {
  IN = 1,
  OUT = 2,
}

// 识别结果
export const enum VerifyStatus {
  PASS = "PASS",
  ERROR = "ERROR",
}

// 样本分类
export const enum SampleType {
  KEYWORD = 0,
  FILE = 1,
}

// 深伪 操作类型
export const enum CommandReceiveSpecificPersonRegisterOperationType {
  CREATE = "CREATE",
  UPDATE = "UPDATE",
  DELETE = "DELETE",
  DELETE1 = 1,
}

// 深伪 指令类型
export const enum CommandReceiveSpecificPersonRegisterCommandType {
  SPECIFIC_PERSON_REGISTER = "01",
  CHECK_ENGINE = "03",
}

// 指令来源
export const enum CommandSource {
  /**
   * 国家侧
   */
  NATIONAL = "500",
  /**
   * 企业侧自建
   */
  PERSONAL = "000",
}

// 自建指令下发
export const enum IssuedStatus {
  /**
   * 未下发
   */
  NOT_ISSUED = 0,

  /**
   * 已下发
   */
  ISSUED = 1,
}

// 重点业指令查询类型
export const enum KeyBusinessQueryType {
  IP = 1,
  DOMAIN = 2,
  URL = 3,
}

// 报表类型
// 备注：对应字典 report_type，其余值后续按需补充
export const enum ReportType {
  /**
   * 实时报告
   */
  REALTIME = "REALTIME",
}
