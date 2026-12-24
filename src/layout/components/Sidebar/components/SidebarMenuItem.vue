<template>
  <div v-if="!item.meta || !item.meta.hidden">
    <!--【叶子节点】显示叶子节点或唯一子节点且父节点未配置始终显示 -->
    <template
      v-if="
        // 判断条件：仅有一个子节点，且父节点未配置始终显示
        (hasOneShowingChild(item.children, item) &&
          (!onlyOneChild.children || onlyOneChild.noShowingChildren) &&
          !item.meta?.alwaysShow) ||
        // 父节点即使配置了始终显示，但无子节点，也显示未叶子节点
        (item.meta?.alwaysShow && !item.children)
      "
    >
      <AppLink
        v-if="onlyOneChild.meta"
        :to="{
          path: resolvePath(onlyOneChild.path),
          query: onlyOneChild.meta.params,
        }"
      >
        <el-menu-item
          :index="resolvePath(onlyOneChild.path)"
          :class="{ 'submenu-title-noDropdown': !isNest }"
        >
          <SidebarMenuItemTitle
            :icon="onlyOneChild.meta.icon || item.meta?.icon"
            :title="onlyOneChild.meta.title"
            :is-nest="isNest"
            :level="props.level"
          />
        </el-menu-item>
      </AppLink>
    </template>

    <!--【非叶子节点】显示含多个子节点的父菜单，或始终显示的单子节点 -->
    <el-sub-menu v-else :index="resolvePath(item.path)" teleported>
      <template #title>
        <SidebarMenuItemTitle
          v-if="item.meta"
          :icon="item.meta.icon"
          :title="item.meta.title"
          :is-nest="isNest"
          :level="props.level"
        />
      </template>

      <SidebarMenuItem
        v-for="child in item.children"
        :key="child.path"
        :is-nest="true"
        :item="child"
        :base-path="resolvePath(child.path)"
        :level="props.level + 1"
      />
    </el-sub-menu>
  </div>
</template>

<script setup lang="ts">
defineOptions({
  name: "SidebarMenuItem",
  inheritAttrs: false,
});

import path from "path-browserify";
import { RouteRecordRaw } from "vue-router";

import { isExternal } from "@/utils";

const props = defineProps({
  /**
   * 当前路由对象
   */
  item: {
    type: Object as PropType<RouteRecordRaw>,
    required: true,
  },

  /**
   * 父级完整路径
   */
  basePath: {
    type: String,
    required: true,
  },

  /**
   * 是否为嵌套路由
   */
  isNest: {
    type: Boolean,
    default: false,
  },

  /**
   * 菜单层级
   */
  level: {
    type: Number,
    default: 1,
  },
});

// 可见的唯一子节点
const onlyOneChild = ref();

/**
 * 检查是否仅有一个可见子节点
 *
 * @param children 子路由数组
 * @param parent 父级路由
 * @returns 是否仅有一个可见子节点
 */
function hasOneShowingChild(
  children: RouteRecordRaw[] = [],
  parent: RouteRecordRaw
) {
  // 过滤出可见子节点
  const showingChildren = children.filter((route: RouteRecordRaw) => {
    if (!route.meta?.hidden) {
      onlyOneChild.value = route;
      return true;
    }
    return false;
  });

  // 仅有一个或无子节点
  if (showingChildren.length === 1) {
    return true;
  }

  // 无子节点时，设置父节点为唯一显示节点
  if (showingChildren.length === 0) {
    onlyOneChild.value = { ...parent, path: "", noShowingChildren: true };
    return true;
  }
  return false;
}

/**
 * 获取完整路径，适配外部链接
 *
 * @param routePath 路由路径
 * @returns 绝对路径
 */
function resolvePath(routePath: string) {
  if (isExternal(routePath)) return routePath;
  if (isExternal(props.basePath)) return props.basePath;

  // 拼接父路径和当前路径
  return path.resolve(props.basePath, routePath);
}
</script>

<style lang="scss">
.hideSidebar {
  .submenu-title-noDropdown {
    position: relative;
    padding: 0 !important;

    .el-tooltip {
      padding: 0 !important;

      .sub-el-icon {
        // margin-left: 19px;
      }
    }

    & > span {
      display: inline-block;
      width: 0;
      height: 0;
      overflow: hidden;
      visibility: hidden;
    }
  }

  .el-sub-menu {
    overflow: hidden;

    & > .el-sub-menu__title {
      padding: 0 !important;

      .sub-el-icon {
        // margin-left: 19px;
      }

      .el-sub-menu__icon-arrow {
        display: none;
      }
    }
  }

  .el-menu--collapse {
    width: $sidebar-width-collapsed;

    .el-sub-menu {
      & > .el-sub-menu__title > span {
        display: inline-block;
        width: 0;
        height: 0;
        overflow: hidden;
        visibility: hidden;
      }

      & > .el-sub-menu__title .sub-el-icon,
      & > .el-sub-menu__title .svg-icon {
        // margin-left: 19px;
        // margin-right: 19px;
        // font-size: 20px !important;
        margin-left: 16px;
      }
    }

    .el-menu-item {
      .sub-el-icon,
      .svg-icon {
        // margin-left: 19px;
        // margin-right: 19px;
        // margin-right: 4px;
      }
    }

    /* 折叠状态下激活的菜单项样式 */
    .el-menu-item.is-active,
    .el-sub-menu.is-active > .el-sub-menu__title {
      background-color: rgb(44 67 255 / 5%) !important;
      border-right: 4px solid #3748d3;
      outline-offset: -4px;

      .sub-el-icon,
      .svg-icon {
        // margin-left: 19px;
        // margin-right: 23px; /* 右边margin增加4px以补偿边框宽度 */
        margin-left: 16px;
      }
    }
  }
}

.el-menu-item:hover,
.el-sub-menu__title:hover {
  background-color: $menu-hover !important;
}

/* 当子菜单激活时，父菜单也显示主题色 */
.el-sub-menu.is-opened > .el-sub-menu__title {
  color: var(--menu-active-text);
}

/* 横向菜单（顶部/混合模式）：子菜单选中时父菜单显示主题色 */
.el-menu--horizontal .el-sub-menu.is-active > .el-sub-menu__title {
  color: var(--menu-active-text) !important;
}

/* 激活的叶子节点样式 */
.el-menu-item.is-active {
  background-color: rgb(44 67 255 / 5%) !important;
  border-right: 4px solid #3748d3;
  outline-offset: -4px; /* 负值让轮廓向内偏移，形成内边框效果 */
}
</style>
