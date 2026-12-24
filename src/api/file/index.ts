import request from "@/utils/request";
import { useFileStore } from "@/store/modules/file";
import { updateDownloadProgress } from "@/utils/downloadProgress";
const fileStore = useFileStore();
const FileAPI = {
  /**
   * 文件上传地址
   */
  uploadUrl: import.meta.env.VITE_APP_BASE_API + "/api/v1/files",

  /**
   * 上传文件（废弃）
   *
   * @param file
   */
  upload(file: File) {
    const formData = new FormData();
    formData.append("file", file);
    return request<any, FileInfo>({
      url: "/biz/file/upload",
      method: "post",
      data: formData,
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  },

  /** 上传  （自定义）*/
  uploadFile(data: any) {
    return request<any>({
      url: "/biz/file/upload",
      method: "post",
      data,
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  },

  /**
   * 删除文件
   *
   * @param filePath 文件完整路径
   */
  deleteByPath(filePath?: string) {
    return request({
      url: "/api/v1/files",
      method: "delete",
      params: { filePath: filePath },
    });
  },

  /**
   * lfm 一期
   * 下载文件
   *
   * @param filePath 文件完整路径
   * @param source  'preiew' : 预览， 其他 为下载
   *
   *
   */
  customDownloadByPath(
    filePath?: string,
    source?: string,
    ossId: number | string = ""
  ) {
    console.log(111, filePath, source, ossId);

    return request({
      url: "/biz/file/download/ossId",
      method: "get",
      responseType: "blob",
      params: { ossId, filePath: filePath, source },
      // onDownloadProgress: function (progressEvent: any) {
      //   // 在这里更新下载进度，比如更新一个进度条
      //   const percentCompleted = Math.round(
      //     (progressEvent.loaded * 100) / progressEvent.total
      //   );
      //   // 你可以将进度存储到Vuex、Redux或其他状态管理工具中
      //   fileStore.setFileDownloadProgress(percentCompleted + "%");
      //   if (percentCompleted === 100 || Number.isNaN(percentCompleted)) {
      //     fileStore.setFileDownloadProgress("");
      //   }
      // },
    });
  },

  /**
   * lfm 一期 音频 需要显示进度条
   * 下载文件
   *
   * @param filePath 文件完整路径
   * @param source  'preiew' : 预览， 其他 为下载
   *
   *
   */
  customDownloadByPathHaveProgress(
    filePath?: string,
    source?: string,
    ossId: number | string = ""
  ) {
    console.log(111, filePath, source, ossId);

    return request({
      url: "/biz/file/download/ossId",
      method: "get",
      responseType: "blob",
      params: { ossId, filePath: filePath, source },
      onDownloadProgress: (progressEvent: any) =>
        updateDownloadProgress(fileStore, progressEvent),
    });
  },

  /**
   * 下载文件
   * @param url
   * @param fileName
   */
  downloadFile(url: string, fileName?: string) {
    return request({
      url: url,
      method: "get",
      responseType: "blob",
    }).then((res) => {
      const blob = new Blob([res.data]);
      const a = document.createElement("a");
      const url = window.URL.createObjectURL(blob);
      a.href = url;
      a.download = fileName || "下载文件";
      a.click();
      window.URL.revokeObjectURL(url);
    });
  },
};

export default FileAPI;

/**
 * 文件API类型声明
 */
export interface FileInfo {
  /** 文件名 */
  name: string;
  /** 文件路径 */
  url: string;
}
