import axios from "axios";

/**
 * 路由级请求取消
 *
 * 一次路由切换就是一个「请求批次」: 批次内的请求共用同一个 AbortController 的 signal。
 * 切换路由时取消上一批次中所有尚未响应的请求, 目的是:
 *   1. 旧页面的响应晚到后不再回写已卸载组件, 也不会覆盖新页面的数据;
 *   2. 避免旧接口报错时在新页面上弹出「xxx 查询失败」的假错误;
 *   3. 减少开发环境代理层与浏览器连接池里堆积的无用请求。
 *
 * 页面里的 catch 用 `isRequestAborted` 判断, 命中即跳过错误提示与空数据兜底。
 *
 * 个别不随路由切换取消的请求(如应用级初始化)可在请求配置里显式声明
 * `abortOnRouteChange: false`。
 */
let routeAbortController: AbortController | null = null;

/** 取当前路由批次的取消信号, 首次调用时创建 */
export function getRouteAbortSignal(): AbortSignal {
  if (!routeAbortController) {
    routeAbortController = new AbortController();
  }
  return routeAbortController.signal;
}

/** 路由切换: 取消上一批次内所有未响应的请求, 并为新页面开启新批次 */
export function abortRouteRequests(reason = "route-changed"): void {
  routeAbortController?.abort(reason);
  routeAbortController = null;
}

/** 判断错误是否由「路由切换取消请求」产生 */
export function isRequestAborted(error: unknown): boolean {
  if (axios.isCancel(error)) return true;
  const e = error as { code?: string; name?: string } | null | undefined;
  return (
    e?.code === "ERR_CANCELED" ||
    e?.name === "CanceledError" ||
    e?.name === "AbortError"
  );
}
