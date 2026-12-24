/**
 * 后端 rawXml / ruleJson 的展示格式化工具。
 * 详情抽屉与列表单元格共用, 保证两处排版一致。
 */

/** 后端 rawXml 常为单行, 这里只重排标签之间的空白做缩进, 不改动标签与属性 */
export function formatXml(xml: string): string {
  if (!xml) return "";
  const tokens = xml
    .replace(/\r\n/g, "\n")
    .replace(/>\s*\n?\s*</g, "><")
    .split(/(<[^>]+>)/g)
    .filter((token) => token !== "");
  let depth = 0;
  const lines: string[] = [];
  tokens.forEach((token) => {
    if (!token.startsWith("<")) {
      lines.push("  ".repeat(depth) + token.trim());
      return;
    }
    const isEnd = token.startsWith("</");
    const isSelfClosing = token.endsWith("/>") || /^<[?!]/.test(token);
    if (isEnd) depth = Math.max(0, depth - 1);
    lines.push("  ".repeat(depth) + token);
    if (!isEnd && !isSelfClosing) depth += 1;
  });
  return lines.filter((line) => line !== "").join("\n");
}

/** ruleJson 能解析时按 2 空格缩进重排, 解析失败原样返回, 避免把后端异常数据藏起来 */
export function formatJson(raw: string): string {
  const text = String(raw || "").trim();
  if (!text) return "";
  try {
    return JSON.stringify(JSON.parse(text), null, 2);
  } catch {
    return text;
  }
}

/** 解析 ruleJson, 失败返回 null 供调用方回退为纯文本 */
export function parseJson(raw: string): unknown {
  const text = String(raw || "").trim();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
