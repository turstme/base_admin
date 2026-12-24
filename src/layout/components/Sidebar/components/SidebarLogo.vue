<template>
  <div class="logo">
    <transition enter-active-class="animate__animated animate__fadeInLeft">
      <router-link
        :key="+collapse"
        :class="[
          'wh-full flex items-center justify-center',
          !isHorizontalLayout && 'flex-col',
        ]"
        to="/"
      >
        <img
          v-if="settingsStore.sidebarLogo && appStore.displayLogo"
          :src="appStore.displayLogo"
          :class="['logo__img', isHorizontalLayout && 'is-horizontal']"
          alt="logo"
        />
        <span
          v-if="!collapse"
          class="title"
          :class="{ 'is-horizontal': isHorizontalLayout }"
        >
          {{ appStore.displaySysName }}
        </span>
      </router-link>
    </transition>
  </div>
</template>

<script lang="ts" setup>
import { useAppStore } from "@/store/modules/app";
import { useSettingsStore } from "@/store";
import { LayoutEnum } from "@/enums/LayoutEnum";
const appStore = useAppStore();
const settingsStore = useSettingsStore();
const isTopLayout = computed(() => settingsStore.layout === LayoutEnum.TOP);
const isMixLayout = computed(() => settingsStore.layout === LayoutEnum.MIX);
const isHorizontalLayout = computed(
  () => isTopLayout.value || isMixLayout.value
);

defineProps({
  collapse: {
    type: Boolean,
    required: true,
  },
});
</script>

<style lang="scss" scoped>
.logo {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: $sidebar-logo-height;
  margin-bottom: $sidebar-logo-gap;
  background-color: $sidebar-logo-background;

  &__img {
    display: block;
    max-width: 72%;
    max-height: 40px;
    margin-bottom: 8px;
    object-fit: contain;

    &.is-horizontal {
      max-width: 120px;
      max-height: 32px;
      margin-right: 10px;
      margin-bottom: 0;
    }
  }

  .title {
    flex-shrink: 0; /* 防止容器在空间不足时缩小 */
    height: 32px;
    margin-top: 8px;
    font-family:
      "Alibaba PuHuiTi Alibaba PuHuiTi"ba PuHuiTi 30;
    font-size: 20px;
    font-style: normal;
    font-weight: bold;
    font-weight: 700;
    line-height: 32px;
    color: var(--menu-sys-tilele-color);
    text-align: center;
    text-transform: none;

    /* 关闭 Logo 图标后标题是唯一子元素，去掉上间距保证垂直居中 */
    &:first-child {
      margin-top: 0;
    }

    /* 顶部模式：左右结构，使用横向间距 */
    &.is-horizontal {
      margin-top: 0;
      margin-left: 10px;
      text-align: left;

      &:first-child {
        margin-left: 0;
      }
    }
  }
}

.layout-top,
.layout-mix {
  .logo {
    width: $sidebar-width;
    height: $navbar-height - 1px;
    margin-bottom: 0;
  }

  .title.is-horizontal {
    font-size: 16px;
  }

  &.hideSidebar {
    .logo {
      width: $sidebar-width-collapsed;
      height: $navbar-height - 1px;
    }
  }
}
</style>
