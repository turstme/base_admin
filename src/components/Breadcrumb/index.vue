<template>
  <el-breadcrumb class="flex-y-center">
    <transition-group
      enter-active-class="animate__animated animate__fadeInRight"
    >
      <el-breadcrumb-item v-for="(item, index) in breadcrumbs" :key="item.path">
        <span
          v-if="
            item.redirect === 'noredirect' || index === breadcrumbs.length - 1
          "
          class="color-gray-400"
        >
          {{ translateRouteTitle(item.meta.title) }}
        </span>
        <a v-else @click.prevent="handleLink(item)">
          {{ translateRouteTitle(item.meta.title) }}
        </a>
      </el-breadcrumb-item>
    </transition-group>
  </el-breadcrumb>
</template>

<script setup lang="ts">
import { RouteLocationMatched } from "vue-router";
import { compile } from "path-to-regexp";
import router from "@/router";
import { translateRouteTitle } from "@/utils/i18n";
import { usePermissionStore } from "@/store/modules/permission";

const currentRoute = useRoute();
const pathCompile = (path: string) => {
  const { params } = currentRoute;
  const toPath = compile(path);
  return toPath(params);
};

const breadcrumbs = ref<Array<RouteLocationMatched>>([]);

function getBreadcrumb() {
  let matched = currentRoute.matched.filter(
    (item) => item.meta && item.meta.title
  );

  // 处理动态路由的情况
  if (
    matched.length === 0 ||
    (matched.length === 1 && matched[0].path === "/")
  ) {
    const permissionStore = usePermissionStore();

    // 查找当前路径对应的完整路由信息
    function findRouteByPath(
      routes: any[],
      path: string,
      parentPath: string = ""
    ): any {
      for (const route of routes) {
        // 正确构建路径，确保有斜杠
        const fullPath = parentPath.endsWith("/")
          ? parentPath + route.path
          : parentPath + "/" + route.path;
        if (fullPath === path) {
          return route;
        }
        if (route.children) {
          const found = findRouteByPath(route.children, path, fullPath);
          if (found) {
            return found;
          }
        }
      }
      return null;
    }

    const currentRoutePath = currentRoute.path;
    const routeInfo = findRouteByPath(permissionStore.routes, currentRoutePath);

    if (routeInfo) {
      // 构建完整的面包屑路径
      const breadcrumbPath: any[] = [];

      // 从当前路由开始，向上构建路径
      let currentPath = currentRoutePath;

      // 简单实现：根据路径层级构建面包屑
      const pathSegments = currentPath.split("/").filter((segment) => segment);
      let tempPath = "/";

      pathSegments.forEach((segment, index) => {
        tempPath += segment;

        // 查找该路径对应的路由
        const segmentRoute = findRouteByPath(permissionStore.routes, tempPath);
        if (segmentRoute && segmentRoute.meta && segmentRoute.meta.title) {
          breadcrumbPath.push({
            path: tempPath,
            meta: segmentRoute.meta,
          });
        }

        if (index < pathSegments.length - 1) {
          tempPath += "/";
        }
      });

      if (breadcrumbPath.length > 0) {
        matched = breadcrumbPath;
      }
    }
  }

  // 确保面包屑至少有一个项
  if (matched.length === 0) {
    matched = [{ path: "/", meta: { title: "首页" } } as any];
  }

  breadcrumbs.value = matched.filter((item) => {
    return item.meta && item.meta.title && item.meta.breadcrumb !== false;
  });
}

function isDashboard(route: RouteLocationMatched) {
  const name = route && route.name;
  if (!name) {
    return false;
  }
  return (
    name.toString().trim().toLocaleLowerCase() ===
    "Dashboard".toLocaleLowerCase()
  );
}

function handleLink(item: any) {
  const { path } = item;

  // 查找第一个叶子节点
  function findFirstLeafNode(
    routes: any[],
    parentPath: string = ""
  ): string | null {
    for (const route of routes) {
      // 跳过隐藏的路由
      if (route.meta?.hidden) continue;

      // 正确构建路径，确保有斜杠
      const fullPath = parentPath.endsWith("/")
        ? parentPath + route.path
        : parentPath + "/" + route.path;
      if (route.children && route.children.length > 0) {
        const leafPath = findFirstLeafNode(route.children, fullPath);
        if (leafPath) {
          return leafPath;
        }
      } else {
        return fullPath;
      }
    }
    return null;
  }

  // 获取权限存储中的路由
  const permissionStore = usePermissionStore();

  // 查找当前路径对应的路由
  function findRouteByPath(
    routes: any[],
    targetPath: string,
    parentPath: string = ""
  ): any {
    for (const route of routes) {
      // 正确构建路径，确保有斜杠
      const fullPath = parentPath.endsWith("/")
        ? parentPath + route.path
        : parentPath + "/" + route.path;
      if (fullPath === targetPath) {
        return route;
      }
      if (route.children) {
        const found = findRouteByPath(route.children, targetPath, fullPath);
        if (found) {
          return found;
        }
      }
    }
    return null;
  }

  // 从权限存储的所有路由中查找当前点击的面包屑路径对应的路由
  const routeInfo = findRouteByPath(permissionStore.routes, path);

  if (routeInfo) {
    // 如果有子路由，跳转到第一个叶子节点
    if (routeInfo.children && routeInfo.children.length > 0) {
      const firstLeafPath = findFirstLeafNode(routeInfo.children, path);
      if (firstLeafPath) {
        router.push(firstLeafPath).catch((err) => {
          console.warn(err);
        });
        return;
      }
    }
  }

  // 如果没有子路由，直接跳转到当前路径
  router.push(pathCompile(path)).catch((err) => {
    console.warn(err);
  });
}

watch(
  () => currentRoute.path,
  (path: any) => {
    if (path.startsWith("/redirect/")) {
      return;
    }
    getBreadcrumb();
  }
);

onBeforeMount(() => {
  getBreadcrumb();
});
</script>

<style lang="scss" scoped>
// 覆盖 element-plus 的样式
.el-breadcrumb__inner,
.el-breadcrumb__inner a {
  font-weight: 400 !important;
}
</style>
