import { onBeforeUnmount, ref, watch } from "vue";
import { ElLoading } from "element-plus";
import type { LoadingInstance } from "element-plus";
import { useFileStore } from "@/store/modules/file";

/**
 * 下载进度全屏 loading
 *
 * 与 @/utils/downloadProgress 的 updateDownloadProgress 配套使用：
 * API 侧在 onDownloadProgress 里写入进度，本 hook 负责展示/更新/关闭遮罩。
 * 进度为纯百分比("35%")时显示「正在下载... 35%」，
 * 无 Content-Length 时为「正在下载... 12.5MB」。
 */
export function useDownloadLoading() {
  const fileStore = useFileStore();
  const downloadLoading = ref<LoadingInstance | null>(null);

  watch(
    () => fileStore.fileDownloadProgress,
    (val: string) => {
      if (val) {
        if (!downloadLoading.value) {
          downloadLoading.value = ElLoading.service({
            lock: true,
            text: "Loading",
            background: "rgba(0, 0, 0, 0.7)",
            customClass: "download-loading-mask",
          });
        }
        const text = /^\d+%$/.test(val) ? `正在下载... ${val}` : val;
        downloadLoading.value.setText(text);
      } else {
        downloadLoading.value?.close();
        downloadLoading.value = null;
      }
    }
  );

  onBeforeUnmount(() => {
    downloadLoading.value?.close();
    downloadLoading.value = null;
    // 页面卸载时清空进度，避免下次进入因值未变而无法再次触发遮罩
    fileStore.setFileDownloadProgress("");
  });

  return { downloadLoading };
}
