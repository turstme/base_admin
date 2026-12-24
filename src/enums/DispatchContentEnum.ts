/**
 * 下发内容枚举
 * 对应设备下发接口（/biz/device/dispatch）的 contents 字段
 */
export const enum DispatchContentEnum {
  /**
   * 业务配置
   */
  BUSINESS_CONFIG = "businessConfig",

  /**
   * 特征库
   */
  FEATURE_LIB = "featureLib",

  /**
   * 模型文件
   */
  MODEL_FILE = "modelFile",

  /**
   * 情报库
   */
  INTELLIGENCE_LIB = "intelligenceLib",
}
