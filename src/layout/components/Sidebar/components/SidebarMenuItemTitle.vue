<template>
  <!-- 一级菜单显示图标 -->
  <template v-if="level === 1">
    <!-- 根据 icon 类型决定使用的不同类型的图标组件 -->
    <el-icon
      v-if="icon && icon.startsWith('el-icon')"
      style="font-size: 1.2em"
      class="sub-el-icon"
    >
      <component :is="icon.replace('el-icon-', '')" />
    </el-icon>
    <svg-icon v-else-if="icon" style="font-size: 23px" :icon-class="icon" />
    <svg-icon v-else icon-class="menu" style="font-size: 23px" />
  </template>
  <!-- 二级菜单显示小圆点 -->
  <div v-else-if="level === 2" class="dot-icon" />
  <!-- 三级菜单显示横线 -->
  <div v-else-if="level === 3">-</div>
  <!-- 菜单标题 -->
  <span v-if="title" class="ml-1 title">
    {{ translateRouteTitle(title) }}
  </span>
</template>

<script setup lang="ts">
import { translateRouteTitle } from "@/utils/i18n";

defineProps({
  icon: {
    type: String,
    default: "",
  },
  title: {
    type: String,
    default: "",
  },
  isNest: {
    type: Boolean,
    default: false,
  },
  level: {
    type: Number,
    default: 1,
  },
});
</script>

<style lang="scss" scoped>
.title {
  font-family:
    "Alibaba PuHuiTi3",
    "Alibaba PuHuiTi30";
  font-size: 14px;
  font-style: normal;
  font-weight: 600;
  line-height: 14px;
  text-align: left;
  text-transform: none;
}

.sub-el-icon {
  width: 20px !important;
  margin-right: 8px !important;
  color: currentcolor;
}

.svg-icon {
  margin-right: 8px;
  color: currentcolor;
}

.dot-icon {
  width: 4px;
  height: 4px;
  margin-right: 6px;
  margin-left: 8px;
  background-color: currentcolor;
  border-radius: 50%;
}

.line-icon {
  align-self: center;
  width: 12px;
  height: 1px;
  margin-right: 6px;
  margin-left: 8px;
  background-color: currentcolor;
}

.el-menu-item.is-active .sub-el-icon,
.el-menu-item.is-active .svg-icon {
  color: var(--menu-active-text);
}

.el-sub-menu.is-active .sub-el-icon,
.el-sub-menu.is-active .svg-icon {
  color: var(--menu-active-text);
}

.hideSidebar {
  .el-sub-menu,
  .el-menu-item {
    .svg-icon,
    .sub-el-icon {
      margin-left: 16px;
    }
  }
}
</style>
