/**
 * 路径匹配器
 * @param pattern - 匹配模式
 * @param path - 路径字符串
 * @returns 是否匹配成功
 */
export function isPathMatch(pattern: string, path: string): boolean {
  const regexPattern = pattern
    .replace(/\//g, "\\/")
    .replace(/\*\*/g, ".*")
    .replace(/\*/g, "[^\\/]*");
  const regex = new RegExp(`^${regexPattern}$`);
  return regex.test(path);
}

/**
 * 判断value字符串是否为空
 * @param value - 任意值
 * @returns 是否为空
 */
export function isEmpty(value: any): boolean {
  if (
    value === null ||
    value === "" ||
    value === undefined ||
    value === "undefined"
  ) {
    return true;
  }
  return false;
}

/**
 * 判断url是否是http或https
 * @param url - URL字符串
 * @returns 是否为http或https协议
 */
export function isHttp(url: string): boolean {
  return url.indexOf("http://") !== -1 || url.indexOf("https://") !== -1;
}

/**
 * 判断path是否为外链
 * @param path - 路径字符串
 * @returns 是否为外链
 */
export function isExternal(path: string): boolean {
  return /^(https?:|mailto:|tel:)/.test(path);
}

/**
 * 验证用户名是否在有效列表中
 * @param str - 用户名
 * @returns 是否有效
 */
export function validUsername(str: string): boolean {
  const valid_map = ["admin", "editor"];
  return valid_map.indexOf(str.trim()) >= 0;
}

/**
 * 验证URL格式
 * @param url - URL字符串
 * @returns 是否有效
 */
export function validURL(url: string): boolean {
  const reg =
    /^(https?|ftp):\/\/([a-zA-Z0-9.-]+(:[a-zA-Z0-9.&%$-]+)*@)*((25[0-5]|2[0-4][0-9]|1[0-9]{2}|[1-9][0-9]?)(\.(25[0-5]|2[0-4][0-9]|1[0-9]{2}|[1-9]?[0-9])){3}|([a-zA-Z0-9-]+\.)*[a-zA-Z0-9-]+\.(com|edu|gov|int|mil|net|org|biz|arpa|info|name|pro|aero|coop|museum|[a-zA-Z]{2}))(:[0-9]+)*(\/($|[a-zA-Z0-9.,?'\\+&%$#=~_-]+))*$/;
  return reg.test(url);
}

/**
 * 验证是否为小写字母
 * @param str - 字符串
 * @returns 是否为小写字母
 */
export function validLowerCase(str: string): boolean {
  const reg = /^[a-z]+$/;
  return reg.test(str);
}

/**
 * 验证是否为大写字母
 * @param str - 字符串
 * @returns 是否为大写字母
 */
export function validUpperCase(str: string): boolean {
  const reg = /^[A-Z]+$/;
  return reg.test(str);
}

/**
 * 验证是否为字母（大小写）
 * @param str - 字符串
 * @returns 是否为字母
 */
export function validAlphabets(str: string): boolean {
  const reg = /^[A-Za-z]+$/;
  return reg.test(str);
}

/**
 * 验证邮箱格式
 * @param email - 邮箱地址
 * @returns 是否有效
 */
export function validEmail(email: string): boolean {
  const reg =
    /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
  return reg.test(email);
}

/**
 * 验证IP地址格式
 * @param ip - IP地址
 * @returns 是否有效
 */
export function validIp(ip: string): boolean {
  const reg = /^(\d{1,3}\.){3}\d{1,3}$/;
  return reg.test(ip);
}

/**
 * 验证端口号格式
 * @param port - 端口号
 * @returns 是否有效
 */
export function validPort(port: string): boolean {
  const reg =
    /^([0-9]|[1-9][0-9]{1,3}|[1-5][0-9]{4}|6[0-4][0-9]{3}|65[0-4][0-9]{2}|655[0-2][0-9]|6553[0-5])$/;
  return reg.test(port);
}

/**
 * 验证JSON字符串格式
 * @param str - JSON字符串
 * @returns 是否为有效的JSON
 */
export function validJson(str: string): boolean {
  try {
    const parsed = JSON.parse(str);
    return typeof parsed === "object" && parsed !== null;
  } catch (e) {
    return false;
  }
}

/**
 * 判断是否为字符串类型
 * @param str - 任意值
 * @returns 是否为字符串
 */
export function isString(str: any): str is string {
  return typeof str === "string" || str instanceof String;
}

/**
 * 判断是否为数组类型
 * @param arg - 任意值
 * @returns 是否为数组
 */
export function isArray(arg: any): arg is any[] {
  if (typeof Array.isArray === "undefined") {
    return Object.prototype.toString.call(arg) === "[object Array]";
  }
  return Array.isArray(arg);
}
