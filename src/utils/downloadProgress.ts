/**
 * 下载进度公共工具
 *
 * 用法（在 axios 请求的 onDownloadProgress 中）：
 *   startDownloadProgress(fileStore);              // 请求发起时先亮遮罩
 *   onDownloadProgress: (progressEvent: any) =>
 *     updateDownloadProgress(fileStore, progressEvent),
 */
import type { useFileStore } from "@/store/modules/file";

/** 格式化下载大小（B/KB/MB/GB） */
export function formatSize(bytes: number): string {
  if (!bytes) return "0B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1
  );
  return (bytes / Math.pow(1024, i)).toFixed(1) + units[i];
}

/**
 * 发起下载请求前调用：先点亮全屏遮罩，避免服务端生成文件期间长时间无反馈。
 * 进度到达后由 updateDownloadProgress 覆盖，响应/异常拦截器负责清空。
 */
export function startDownloadProgress(fileStore: any) {
  fileStore.setFileDownloadProgress("正在下载...");
}

/**
 * 更新下载进度（供 onDownloadProgress 回调使用）
 * - 服务端返回 Content-Length 时写入纯百分比，如 "35%"
 * - 未返回（total 为 undefined）时改用已下载大小，如 "正在下载... 12.5MB"
 * 注意：不在回调内清空进度，由调用方在 finally 中兜底关闭 loading
 */
export function updateDownloadProgress(fileStore: any, progressEvent: any) {
  const total = progressEvent.total;
  if (!total || Number.isNaN(total)) {
    const loaded = progressEvent.loaded || 0;
    fileStore.setFileDownloadProgress(
      loaded ? `正在下载... ${formatSize(loaded)}` : "正在下载..."
    );
    return;
  }
  const percentCompleted = Math.round((progressEvent.loaded * 100) / total);
  fileStore.setFileDownloadProgress(percentCompleted + "%");
}

export type FileStore = ReturnType<typeof useFileStore>;
