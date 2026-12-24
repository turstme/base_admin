import { ElMessage } from "element-plus";
import { isRequestAborted } from "@/utils/routeRequest";

/** 错误对象上「拦截器已提示」的标记字段 */
const NOTIFIED_FLAG = "__requestErrorNotified";

/**
 * 在错误对象上标记「已提示」, 非对象(字符串等)原样返回。
 *
 * 只有对象能挂字段, 因此 request.ts 统一以 Error 实例 reject,
 * 保证每个失败都能被标记, 页面的 catch 才能据此跳过重复提示。
 */
export function markRequestErrorNotified<T>(error: T): T {
  if (error && typeof error === "object") {
    Object.defineProperty(error, NOTIFIED_FLAG, {
      value: true,
      enumerable: false,
      configurable: true,
    });
  }
  return error;
}

/** 该错误是否已由响应拦截器弹过提示 */
export const isRequestErrorNotified = (error: unknown): boolean =>
  Boolean(
    error &&
      typeof error === "object" &&
      (error as Record<string, unknown>)[NOTIFIED_FLAG]
  );

/** 从 reject 值里取文案: 优先后端 msg, 取不到用 fallback */
export function pickErrorMessage(error: unknown, fallback: string): string {
  if (typeof error === "string") return error || fallback;
  const message = (error as { message?: unknown } | null | undefined)?.message;
  return typeof message === "string" && message ? message : fallback;
}

/**
 * 请求失败的统一提示。
 *
 * 响应拦截器(request.ts)已对后端的 code/msg 弹过提示并打了标记, 这里直接跳过,
 * 避免页面 catch 再弹一次; 拦截器没提示的情况(字段校验、本地异常、路由取消后
 * 的兜底等)才用 fallback 兜底。
 */
export function notifyRequestError(error: unknown, fallback: string): void {
  if (isRequestAborted(error)) return;
  if (isRequestErrorNotified(error)) return;
  ElMessage.error(pickErrorMessage(error, fallback));
}
