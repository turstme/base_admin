import type { RouteRecordRaw } from "vue-router";
import NProgress from "@/utils/nprogress";
import router from "@/router";
import { useAppStore, usePermissionStore } from "@/store";

/**
 * 找到第一个可访问的路由
 */
function findFirstAccessibleRoute(
  routes: RouteRecordRaw[],
  parentPath: string = ""
): string | null {
  for (const route of routes) {
    // 跳过隐藏的路由
    if (route.meta?.hidden) continue;

    // 构建完整的路径
    const fullPath = parentPath
      ? `${parentPath.endsWith("/") ? parentPath.slice(0, -1) : parentPath}${route.path.startsWith("/") ? "" : "/"}${route.path}`
      : route.path;

    // 如果有子路由，递归查找
    if (route.children && route.children.length > 0) {
      const childRoute = findFirstAccessibleRoute(route.children, fullPath);
      if (childRoute) return childRoute;
    } else {
      // 找到第一个没有子路由的路由
      return fullPath;
    }
  }
  return null;
}

export function setupPermission() {
  router.beforeEach(async (to, from, next) => {
    // 查询系统基本信息
    if (!useAppStore().systemBaseInfo.sysName) {
      useAppStore().fetchBaseInfo();
    }
    NProgress.start();

    // ==================== 汇报演示版: 跳过登录 ====================
    // 不校验 token, 直接进入系统
    const permissionStore = usePermissionStore();
    // 判断路由是否加载过
    if (permissionStore.isRoutesLoaded) {
      // 无论路由是否匹配，只要访问根路径，就重定向到第一个路由
      if (to.path === "/") {
        // 找到第一个可访问的路由
        const firstRoute = findFirstAccessibleRoute(permissionStore.routes);
        if (firstRoute) {
          next({ path: firstRoute, replace: true });
          return;
        }
      }

      if (to.matched.length === 0) {
        // 路由未匹配，跳转到404
        next("/404");
      } else {
        // 动态设置页面标题
        const title = (to.params.title as string) || (to.query.title as string);
        if (title) {
          to.meta.title = title;
        }
        next();
      }
    } else {
      // 生成动态路由(前端写死菜单)
      const dynamicRoutes = await permissionStore.generateRoutes();
      dynamicRoutes.forEach((route: RouteRecordRaw) => router.addRoute(route));

      // 如果访问根路径，重定向到第一个路由
      if (to.path === "/") {
        // 找到第一个可访问的路由
        const firstRoute = findFirstAccessibleRoute(dynamicRoutes);
        if (firstRoute) {
          next({ path: firstRoute, replace: true });
          return;
        }
      }

      next({ ...to, replace: true }); // 添加动态路由后重新导航
    }
  });

  // 后置守卫，保证每次路由跳转结束时关闭进度条
  router.afterEach(() => {
    NProgress.done();
  });
}

/** 判断是否有权限 */
export function hasAuth(
  value: string | string[],
  type: "button" | "role" = "button"
) {
  // ==================== 汇报演示版: 跳过登录, 直接放行所有权限 ====================
  void value;
  void type;
  return true;
}
