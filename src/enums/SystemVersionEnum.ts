/**
 * 系统版本枚举
 * 对应基础信息接口（/system/base/info）返回的 version 字段
 */
export const enum SystemVersionEnum {
  /**
   * ISA-VPN-C 版本 （一体机）
   */
  ISA_VPN_C = "ISA-VPN-C",

  /**
   * ISA-VPN-D 版本 (大数据、服务器)
   */
  ISA_VPN_D = "ISA-VPN-D",

  /**
   * ISA-CS 版本
   */
  ISA_CS = "ISA-CS",
}
