/**
 * ============================================================
 * 指令导入结果 → 界面提示
 * ------------------------------------------------------------
 * 5 个指令列表页共用的导入提示逻辑, 以 errors 为唯一判据:
 *   errors 为空   → 导入成功
 *   errors 非空   → 导入失败, 逐条展示后端给出的原因
 * 后端的 errors 明细可能是多行文本(含 SQL / 异常栈), 这里压成一行并截断
 * 展示, 完整内容留在 title 悬浮提示里, 避免弹窗被撑爆。
 * ============================================================ */

import { ElMessage, ElMessageBox } from "element-plus";
import type { CollectImportResult } from "@/api/command-management/command";

const escapeHtml = (text: string) =>
  text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

/** 单条错误在弹窗里的展示长度上限, 完整内容保留在 title 悬浮提示里 */
const ERROR_PREVIEW_MAX = 300;

/** 后端错误可能带多行异常栈, 压成一行并截断, 避免弹窗被撑爆 */
const toPreview = (text: string) => {
  const flat = text.replace(/\s+/g, " ").trim();
  return flat.length > ERROR_PREVIEW_MAX
    ? `${flat.slice(0, ERROR_PREVIEW_MAX)}…`
    : flat;
};

/** 每条错误渲染成一个 <li> */
const buildErrorItems = (errors: string[]) =>
  errors
    .map((item) => item.trim())
    .filter(Boolean)
    .map(
      (item) =>
        `<li title="${escapeHtml(item)}">${escapeHtml(toPreview(item))}</li>`
    )
    .join("");

/**
 * 按导入结果的 errors 提示成功 / 失败
 * @param result 后端导入结果
 * @param fileName 上传的文件名(errors 明细里不含文件名时用于补充说明)
 */
export function notifyImportResult(
  result: CollectImportResult | undefined,
  fileName?: string
) {
  const errors = (result?.errors ?? []).filter(
    (item) => typeof item === "string" && item.trim()
  );
  const name = fileName || result?.fileName;

  if (!errors.length) {
    ElMessage.success(name ? `导入成功: ${name}` : "导入成功");
    return;
  }

  ElMessageBox.alert(
    `<div style="max-height: 50vh; overflow-y: auto; line-height: 1.6;">
      ${
        name
          ? `<div style="margin-bottom: 8px; color: var(--el-text-color-secondary); word-break: break-all;">文件: ${escapeHtml(
              name
            )}</div>`
          : ""
      }
      <ul style="margin: 0; padding-left: 18px; color: var(--el-color-danger);">
        ${buildErrorItems(errors)}
      </ul>
    </div>`,
    `导入失败(${errors.length} 条)`,
    {
      dangerouslyUseHTMLString: true,
      confirmButtonText: "知道了",
      customClass: "import-error-dialog",
    }
  );
}
