import axios, {
  type InternalAxiosRequestConfig,
  type AxiosResponse,
} from "axios";
import qs from "qs";
import { useFileStoreHook } from "@/store/modules/file";
import { ResultEnum } from "@/enums/ResultEnum";
import { getToken } from "@/utils/auth";
import { parseFileNameFromDisposition } from "@/utils";
import { getRouteAbortSignal, isRequestAborted } from "@/utils/routeRequest";
import {
  markRequestErrorNotified,
  pickErrorMessage,
} from "@/utils/requestNotify";
import { mockAdapter } from "@/mock/adapter";
// import muxjs from "mux.js"; // 确保已安装 mux.js

// console.log(muxjs);

// 创建 axios 实例
const service = axios.create({
  baseURL: import.meta.env.VITE_APP_BASE_API,
  timeout: 999999999,
  headers: { "Content-Type": "application/json;charset=utf-8" },
  paramsSerializer: (params) => {
    return qs.stringify(params);
  },
});

// 全量接口 Mock：默认开启，设置 VITE_ENABLE_MOCK=false 即恢复请求真实后端
if (import.meta.env.VITE_ENABLE_MOCK !== "false") {
  service.defaults.adapter = mockAdapter;
}
// let src: any = null;

// 请求拦截器
service.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const accessToken = getToken();
    if (accessToken) {
      config.headers.Authorization = accessToken;
    }
    // 默认随路由切换取消(见 utils/routeRequest)。
    // 个别不希望被取消的请求(如大文件上传/长事务)可显式传 abortOnRouteChange: false。
    if (config.abortOnRouteChange !== false && !config.signal) {
      config.signal = getRouteAbortSignal();
    }
    return config;
  },
  (error: any) => {
    return Promise.reject(error);
  }
);

// const transferFormat = (
//   data: string | Iterable<number> | ArrayBuffer | null
// ) => {
//   const segment = new Uint8Array(data);
//   const outputType = "video"; // 假设只处理视频流
//   let remuxedSegments: any = [];
//   let remuxedBytesLength = 0;
//   let remuxedInitSegment: any = null;
//   const transmuxer = new muxjs.mp4.Transmuxer({ remux: true });

//   transmuxer.on(
//     "data",
//     (event: { type: string; data: { byteLength: any }; initSegment: any }) => {
//       console.log("event", event);

//       if (event.type) {
//         remuxedSegments.push(event);
//         remuxedBytesLength += event.data.byteLength;
//         remuxedInitSegment = event.initSegment;
//       }
//     }
//   );
//   transmuxer.on("done", () => {
//     let offset = 0;
//     const bytes = new Uint8Array(
//       remuxedInitSegment.byteLength + remuxedBytesLength
//     );
//     bytes.set(remuxedInitSegment, offset);
//     offset += remuxedInitSegment.byteLength;

//     for (let j = 0, i = offset; j < remuxedSegments.length; j++) {
//       bytes.set(remuxedSegments[j].data, i);
//       i += remuxedSegments[j].byteLength;
//     }

//     remuxedSegments = [];
//     remuxedBytesLength = 0;

//     prepareSourceBuffer(bytes);
//   });

//   transmuxer.push(segment);
//   transmuxer.flush();
// };

// const prepareSourceBuffer = (bytes) => {
//   const mediaSource = new MediaSource();
//   src = URL.createObjectURL(mediaSource);
//   // 转换后mp4的音频格式 视频格式
//   var codecsArray = ["avc1.64001f", "mp4a.40.5"];
// };

/**
 * 请求失败的统一出口: 弹后端 msg 提示, 并标记「已提示」后 reject。
 *
 * 页面 catch 里用 `notifyRequestError` 兜底, 命中标记就不再重复弹同一条错误。
 * 会话类状态(TOKEN_INVALID / LICENSE_EXPIRED)仍静默处理, 不要在这里用。
 */
const rejectWithError = (message?: unknown, fallback = "系统出错") => {
  const text = pickErrorMessage(message, fallback);
  ElMessage.error(text);
  return Promise.reject(markRequestErrorNotified(new Error(text)));
};

// 响应拦截器
service.interceptors.response.use(
  (response: AxiosResponse) => {
    // 下载请求响应已到达（即下载完成），兜底清空下载进度。
    // 防止调用方遗漏 finally 清理，导致全屏"正在下载... xxx"残留
    useFileStoreHook().setFileDownloadProgress("");

    // 处理文件下载检查配置的响应类型是否为二进制类型（'blob' 或 'arraybuffer'）
    // apiData 是 api 返回的数据
    const apiData = response.data;

    // ai
    if (response.config.responseType === "stream") {
      // 检查是否是 Blob 对象
      if (apiData instanceof Blob) {
        // 将 Blob 转换为 ReadableStream

        return apiData.stream(); // 关键：Blob.stream() 返回 Web ReadableStream
      }
      // 如果不是 Blob，直接返回（可能是 Node.js 环境）
      console.log(345353, response);

      return response;
    }

    // 预览下载

    if (response.headers.preview === "preview") {
      const fullString = response.headers["content-disposition"];
      const filenameStartIndex = fullString.indexOf("filename=");

      // 如果找到了 filename=
      if (filenameStartIndex !== -1) {
        // 提取出文件名部分（包括前面的 % 和后面的 .xlsx）
        // 注意：这里我们假设文件名后直接跟着的是文件扩展名，且没有额外的参数或编码字符
        // 如果可能有其他情况，你需要根据实际情况调整正则表达式或截取逻辑
        const encodedFilename = fullString.substring(filenameStartIndex + 9); // 9 是 "filename=".length
        // 解码文件名
        const decodedFilename = decodeURIComponent(encodedFilename);
        console.log(apiData, decodedFilename);

        // 输出解码后的文件名

        //TODO: 处理ts文件流
        // if (decodedFilename.endsWith(".ts")) {
        //   console.log("qqqqqqqqqq", decodedFilename);

        //   const reader = new FileReader();
        //   reader.onload = function (event) {
        //     const arrayBuffer = event.target!.result;
        //     transferFormat(arrayBuffer);
        //     console.log(src);

        //     return {
        //       src,
        //       fileName: decodedFilename,
        //     };
        //   };
        //   reader.readAsArrayBuffer(apiData);
        // }

        // ---------------------------
        return {
          src: URL.createObjectURL(apiData),
          fileName: decodedFilename,
        };
      } else {
        console.log("没有找到 filename= 在字符串中");
        return ElMessage.success("没有找到 filename= 在字符串中");
      }
    }

    // 系统logo 直接放回
    if (
      response.config?.url &&
      response.config?.url.includes("/file/download") &&
      !response.config?.url.includes("ossId")
    ) {
      return apiData;
    } else if (
      response.config.responseType === "blob" ||
      response.config.responseType === "arraybuffer"
    ) {
      // 后端异常时返回的也是 blob，但 content-type 是 application/json（如 {code: -1, msg: "没有可导出的数据"}）
      const contentType = response.headers["content-type"] || "";
      if (contentType.includes("application/json")) {
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            try {
              const json = JSON.parse(reader.result as string);
              if (json.code !== ResultEnum.SUCCESS) {
                // blob 里的 JSON 错误码(如导出无数据): 这里直接提示, 并标记已提示
                const text = json.msg || "接口返回异常，请稍后重试";
                ElMessage.error(text);
                reject(markRequestErrorNotified(new Error(text)));
              } else {
                resolve(json);
              }
            } catch (e) {
              reject(e);
            }
          };
          reader.onerror = () => reject(new Error("读取响应失败"));
          reader.readAsText(apiData);
        });
      }

      // 预览/自命名类接口（如报表在线预览、指令模板下载）：
      // 返回 blob + 后端给的文件名，由调用方决定预览还是落盘，前端不改名不改后缀
      if (response.config.headers?.["X-File-Usage"] === "preview") {
        return {
          blob: apiData,
          fileName: parseFileNameFromDisposition(
            response.headers["content-disposition"] as string | undefined
          ),
        };
      }

      // 下载
      const fullString = response.headers["content-disposition"];
      const filenameStartIndex = fullString.indexOf("filename=");
      // 如果找到了 filename=
      if (filenameStartIndex !== -1) {
        // 提取出文件名部分（包括前面的 % 和后面的 .xlsx）
        // 注意：这里我们假设文件名后直接跟着的是文件扩展名，且没有额外的参数或编码字符
        // 如果可能有其他情况，你需要根据实际情况调整正则表达式或截取逻辑
        const encodedFilename = fullString.substring(filenameStartIndex + 9); // 9 是 "filename=".length
        // 解码文件名
        const decodedFilename = decodeURIComponent(encodedFilename);

        // 输出解码后的文件名
        const link = document.createElement("a"); //创建一个a标签
        link.style.display = "none";

        link.href = URL.createObjectURL(apiData);

        //将后端返回的数据通过blob转换为一个地址
        //设置下载下来后文件的名字以及文件格式
        link.setAttribute("download", decodedFilename);
        document.body.appendChild(link);
        link.click();
        URL.revokeObjectURL(link.href); //下载该文件
        document.body.removeChild(link);
        return ElMessage.success("下载成功");
      } else {
        console.log("没有找到 filename= 在字符串中");
        return ElMessage.success("没有找到 filename= 在字符串中");
      }
    }

    const { code, data, msg } = response.data;

    if (code == ResultEnum.LICENSE_EXPIRED) {
      // 汇报演示版: 跳过授权过期处理, 静默返回
      return Promise.reject();
    }
    if (code == ResultEnum.TOKEN_INVALID) {
      // 汇报演示版: 跳过登录校验, 不再弹窗跳转登录
      return Promise.reject();
    }
    if (code === ResultEnum.SUCCESS) {
      return data;
    }

    if (code === 200) {
      return response.data;
    }

    // 业务失败: 统一在这里弹后端的 msg(如删除失败 "未配置 cu 下发地址")
    console.log(response.data);
    return rejectWithError(msg);
  },
  (error: any) => {
    // 异常处理 非 2xx 状态码 会进入这里
    // 下载请求失败/中断时同样兜底清空下载进度
    useFileStoreHook().setFileDownloadProgress("");

    // 路由切换主动取消的请求: 原样抛出, 由调用方用 isRequestAborted 跳过错误提示。
    // 取消时没有 error.response, 必须先于下面的响应体判断返回。
    if (isRequestAborted(error)) {
      return Promise.reject(error);
    }

    if (error.response?.data) {
      const { code, msg } = error.response.data;
      // 汇报演示版: 跳过 TOKEN_INVALID 会话过期处理, 不弹窗不刷新
      if (code === ResultEnum.TOKEN_INVALID) {
        return Promise.reject(
          markRequestErrorNotified(new Error(msg || error.message))
        );
      }
      // 统一平台-报错处理: 后端的 error / msg 直接透出
      if (error.response.data.error) {
        return rejectWithError(error.response.data.error);
      }
      // 404 多为演示环境未开放的接口, 保持静默, 由页面兜底文案
      if (error.status !== 404 && error.response.status !== 404) {
        return rejectWithError(msg);
      }
      return Promise.reject(
        markRequestErrorNotified(new Error(msg || error.message))
      );
    }

    // 没有响应体: 网络中断 / 超时 / 服务不可达
    console.log(error);
    const isTimeout =
      error.code === "ECONNABORTED" ||
      String(error.message || "").includes("timeout");
    return rejectWithError(
      isTimeout ? "请求超时，请稍后重试" : "网络异常，请检查网络或服务状态"
    );
  }
);

export default service;
