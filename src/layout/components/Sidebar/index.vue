<template>
  <div :class="{ 'has-logo': hasBrandBlock, 'is-top': isTopLayout }">
    <!-- 混合布局顶部  -->
    <div v-if="isMixLayout" class="flex w-full">
      <SidebarLogo v-if="hasBrandBlock" :collapse="isSidebarCollapsed" />
      <SidebarMixTopMenu class="flex-1" />
      <NavbarRight />
    </div>

    <!-- 顶部布局 -->
    <div v-else-if="isTopLayout" class="flex w-full">
      <SidebarLogo v-if="hasBrandBlock" :collapse="isSidebarCollapsed" />
      <el-scrollbar class="flex-1">
        <SidebarMenu :menu-list="permissionStore.routes" base-path="" />
      </el-scrollbar>
      <NavbarRight />
    </div>

    <!-- 左侧布局 -->
    <template v-else>
      <SidebarLogo v-if="hasBrandBlock" :collapse="isSidebarCollapsed" />
      <el-scrollbar>
        <SidebarMenu :menu-list="permissionStore.routes" base-path="" />
      </el-scrollbar>
    </template>
  </div>
</template>

<script setup lang="ts">
import { LayoutEnum } from "@/enums/LayoutEnum";
import { useSettingsStore, usePermissionStore, useAppStore } from "@/store";

import NavbarRight from "../NavBar/components/NavbarRight.vue";

const appStore = useAppStore();
const settingsStore = useSettingsStore();
const permissionStore = usePermissionStore();

const layout = computed(() => settingsStore.layout);

const isMixLayout = computed(() => layout.value === LayoutEnum.MIX);
const isTopLayout = computed(() => layout.value === LayoutEnum.TOP);
const isSidebarCollapsed = computed(() => !appStore.sidebar.opened);

/* 品牌区始终展示系统名称，仅在折叠且隐藏 Logo 图标时整体收起，避免留下空白 */
const hasBrandBlock = computed(
  () => settingsStore.sidebarLogo || !isSidebarCollapsed.value
);
</script>

<style lang="scss" scoped>
.has-logo {
  .el-scrollbar {
    height: calc(100vh - #{$sidebar-logo-height} - #{$sidebar-logo-gap} - 20px);
  }
}

/* 顶部布局：scrollbar 高度跟随导航栏，不使用左侧布局的高度 */
.is-top {
  .el-scrollbar {
    height: $navbar-height;
  }
}
</style>
