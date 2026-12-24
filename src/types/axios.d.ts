import "axios";

declare module "axios" {
  export interface AxiosRequestConfig {
    /**
     * 是否随路由切换取消该请求, 默认 true。
     * 应用级初始化等与页面生命周期无关的请求可置为 false。
     */
    abortOnRouteChange?: boolean;
  }
}
