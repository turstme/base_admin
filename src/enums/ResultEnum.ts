/**
 * 响应码枚举
 */
export const enum ResultEnum {
  /**
   * 成功
   */
  // SUCCESS = 0 || "00000",
  SUCCESS = 0,

  /**
   * 错误
   */
  ERROR = "1",

  /**
   * 令牌无效或过期
   */
  TOKEN_INVALID = 401,
  /**
   * 授权过期
   */
  LICENSE_EXPIRED = 407,
}
