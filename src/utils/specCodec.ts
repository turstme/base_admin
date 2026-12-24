/**
 * 接口规范要求的 base64 字段编码工具
 * ------------------------------------------------------------
 * 表 9-4-31 / 9-4-1 / 9-4-13 中标注 "base64 编码" 的字段:
 *   rule.snortRule、rule.url、batchRule.batchRuleFile、action.redirect
 *
 * 说明: 表单里让用户填明文, 只在组装下发报文时编码, 便于回显与校对。
 */

/** UTF-8 安全的 base64 编码(直接 btoa 处理中文会抛 InvalidCharacterError) */
export const toBase64 = (value?: string | null): string => {
  const text = (value ?? "").trim();
  if (!text) return "";
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary);
};

/** 明文为空时返回 undefined, 便于在报文中省略该节点 */
export const encodeOrUndefined = (
  value?: string | null
): string | undefined => {
  const encoded = toBase64(value);
  return encoded || undefined;
};

/** base64 解码, 失败时原样返回(后端可能存的是明文) */
export const fromBase64 = (value?: string | null): string => {
  const text = (value ?? "").trim();
  if (!text) return "";
  try {
    const binary = atob(text);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  } catch {
    return text;
  }
};
