/**
 * 复制文本到剪贴板（兼容 HTTP 非安全上下文环境）
 *
 * 说明：navigator.clipboard 仅在安全上下文（HTTPS 或 localhost）下可用，
 * 内网通过 http://IP:port 访问时该 API 为 undefined，需要降级处理。
 *
 * @param text 要复制的文本
 * @returns 是否复制成功
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  if (!text) {
    return false;
  }

  // 优先使用 Clipboard API（仅安全上下文可用）
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (error) {
      console.error("[clipboard] Clipboard API 复制失败，尝试降级方案:", error);
      // 继续走下面的兼容方案
    }
  }

  // 兼容性处理：document.execCommand("copy")
  const input = document.createElement("input");
  input.style.position = "fixed";
  input.style.left = "-9999px";
  input.style.top = "0";
  input.setAttribute("readonly", "true");
  input.setAttribute("value", text);
  document.body.appendChild(input);
  input.select();
  input.setSelectionRange(0, text.length);
  try {
    return document.execCommand("copy");
  } catch (error) {
    console.error("[clipboard] execCommand 复制失败:", error);
    return false;
  } finally {
    document.body.removeChild(input);
  }
}
