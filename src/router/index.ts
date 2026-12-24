// @ts-ignore
import type { App } from "vue";
import {
  createRouter,
  createWebHashHistory,
  type RouteRecordRaw,
} from "vue-router";
import { abortRouteRequests } from "@/utils/routeRequest";

export const Layout = () => import("@/layout/index.vue");

// 静态路由
export const constantRoutes: RouteRecordRaw[] = [
  {
    path: "/redirect",
    component: Layout,
    meta: { hidden: true },
    children: [
      {
        path: "/redirect/:path(.*)",
        component: () => import("@/views/redirect/index.vue"),
      },
    ],
  },

  {
    path: "/",
    name: "/",
    component: Layout,
    // 移除固定重定向，使用权限插件中的动态重定向逻辑

    children: [
      // {
      //   path: "dashboard",
      //   component: () => import("@/views/dashboard/index.vue"),
      //   // 用于 keep-alive 功能，需要与 SFC 中自动推导或显式声明的组件名称一致
      //   // 参考文档: https://cn.vuejs.org/guide/built-ins/keep-alive.html#include-exclude
      //   name: "Dashboard",
      //   meta: {
      //     title: "dashboard",
      //     icon: "homepage",
      //     affix: true,
      //     keepAlive: true,
      //   },
      // },
      {
        path: "401",
        component: () => import("@/views/error/401.vue"),
        meta: { hidden: true },
      },
    ],
  },

  // 404 挂在大屏外壳下（views/screen/index.vue），保证侧边导航 / 顶栏 / 配色与业务页一致
  {
    path: "/404",
    component: () => import("@/views/screen/index.vue"),
    meta: { hidden: true },
    children: [
      {
        path: "",
        name: "NotFound",
        component: () => import("@/views/error/404.vue"),
        meta: { hidden: true },
      },
    ],
  },
];

/**
 * 创建路由
 */
const router = createRouter({
  history: createWebHashHistory(),
  routes: constantRoutes,
  // 刷新时，滚动条位置还原
  scrollBehavior: () => ({ left: 0, top: 0 }),
});

// 切换路由即取消上一条路由尚未响应的请求(见 utils/routeRequest)。
// 这里注册在 permission 守卫之前, 保证取消先于新页面的请求发生。
router.beforeEach(() => {
  abortRouteRequests();
});

// 全局注册 router
export function setupRouter(app: App<Element>) {
  app.use(router);
}

export default router;
