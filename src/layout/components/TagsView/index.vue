<
<template>
  <div class="tags-container">
    <div class="scroll-arrow left-arrow" @click="scrollLeft">
      <el-icon>
        <ArrowLeftBold />
      </el-icon>
    </div>
    <el-scrollbar
      ref="scrollbarRef"
      class="scroll-container"
      :vertical="false"
      @wheel.prevent="handleScroll"
    >
      <router-link
        v-for="tag in visitedViews"
        ref="tagRef"
        :key="tag.fullPath"
        :class="'tags-item ' + (tagsViewStore.isActive(tag) ? 'active' : '')"
        :to="{ path: tag.path, query: tag.query }"
        @click.middle="!isAffix(tag) ? closeSelectedTag(tag) : ''"
        @contextmenu.prevent="openContentMenu(tag, $event)"
      >
        <div class="tag-content">
          {{ translateRouteTitle(tag.title) }}
          <el-icon
            v-if="!isAffix(tag)"
            class="tag-close-icon"
            @click.prevent.stop="closeSelectedTag(tag)"
          >
            <Close />
          </el-icon>
        </div>
        <div v-if="tagsViewStore.isActive(tag)" class="tag-line" />
      </router-link>
    </el-scrollbar>
    <div class="scroll-arrow right-arrow" @click="scrollRight">
      <el-icon>
        <ArrowRightBold />
      </el-icon>
    </div>

    <!-- 传送到 body，彻底脱离父级 overflow 约束 -->
    <teleport to="body">
      <ul
        v-show="contentMenuVisible"
        class="contextmenu"
        :style="{ left: left + 'px', top: top + 'px' }"
      >
        <li @click="refreshSelectedTag(selectedTag)">
          <svg-icon icon-class="refresh" />
          刷新
        </li>
        <li v-if="!isAffix(selectedTag)" @click="closeSelectedTag(selectedTag)">
          <svg-icon icon-class="close" />
          关闭
        </li>
        <li @click="closeOtherTags">
          <svg-icon icon-class="close_other" />
          关闭其它
        </li>
        <li v-if="!isFirstView()" @click="closeLeftTags">
          <svg-icon icon-class="close_left" />
          关闭左侧
        </li>
        <li v-if="!isLastView()" @click="closeRightTags">
          <svg-icon icon-class="close_right" />
          关闭右侧
        </li>
        <li @click="closeAllTags(selectedTag)">
          <svg-icon icon-class="close_all" />
          关闭所有
        </li>
      </ul>
    </teleport>
  </div>
</template>

<script setup lang="ts">
import { useRoute, useRouter, RouteRecordRaw } from "vue-router";
import { resolve } from "path-browserify";
import { translateRouteTitle } from "@/utils/i18n";
import { Close, ArrowLeftBold, ArrowRightBold } from "@element-plus/icons-vue";

import {
  usePermissionStore,
  useTagsViewStore,
  useSettingsStore,
  useAppStore,
} from "@/store";

const { proxy } = getCurrentInstance()!;
const router = useRouter();
const route = useRoute();
const scrollbarRef = ref();

const permissionStore = usePermissionStore();
const tagsViewStore = useTagsViewStore();
const appStore = useAppStore();

const { visitedViews } = storeToRefs(tagsViewStore);
const settingsStore = useSettingsStore();
const layout = computed(() => settingsStore.layout);

const selectedTag = ref<TagView>({
  path: "",
  fullPath: "",
  name: "",
  title: "",
  affix: false,
  keepAlive: false,
});

const affixTags = ref<TagView[]>([]);
const left = ref(0);
const top = ref(0);

watch(
  route,
  () => {
    addTags();
    moveToCurrentTag();
  },
  {
    immediate: true,
  }
);

const contentMenuVisible = ref(false);
watch(contentMenuVisible, (value) => {
  if (value) {
    document.body.addEventListener("click", closeContentMenu);
  } else {
    document.body.removeEventListener("click", closeContentMenu);
  }
});

/**
 * 过滤出需要固定的标签
 */
function filterAffixTags(routes: RouteRecordRaw[], basePath = "/") {
  let tags: TagView[] = [];
  routes.forEach((route: RouteRecordRaw) => {
    const tagPath = resolve(basePath, route.path);
    if (route.meta?.affix) {
      tags.push({
        path: tagPath,
        fullPath: tagPath,
        name: String(route.name),
        title: route.meta?.title || "no-name",
        affix: route.meta?.affix,
        keepAlive: route.meta?.keepAlive,
      });
    }
    if (route.children) {
      const tempTags = filterAffixTags(route.children, basePath + route.path);
      if (tempTags.length >= 1) {
        tags = [...tags, ...tempTags];
      }
    }
  });
  return tags;
}

function initTags() {
  const tags: TagView[] = filterAffixTags(permissionStore.routes);
  affixTags.value = tags;
  for (const tag of tags) {
    if (tag.name) {
      tagsViewStore.addVisitedView(tag);
    }
  }
}

function addTags() {
  if (route.meta.title) {
    tagsViewStore.addView({
      name: route.name as string,
      title: route.meta.title,
      path: route.path,
      fullPath: route.fullPath,
      affix: route.meta?.affix,
      keepAlive: route.meta?.keepAlive,
      query: route.query,
    });
  }
}

function moveToCurrentTag() {
  nextTick(() => {
    for (const tag of visitedViews.value) {
      if (tag.path === route.path) {
        if (tag.fullPath !== route.fullPath) {
          tagsViewStore.updateVisitedView({
            name: route.name as string,
            title: route.meta.title || "",
            path: route.path,
            fullPath: route.fullPath,
            affix: route.meta?.affix,
            keepAlive: route.meta?.keepAlive,
            query: route.query,
          });
        }
      }
    }
  });
}

function isAffix(tag: TagView) {
  return tag?.affix;
}

function isFirstView() {
  try {
    return (
      selectedTag.value.path === "/dashboard" ||
      selectedTag.value.fullPath === tagsViewStore.visitedViews[1].fullPath
    );
  } catch (err) {
    return false;
  }
}

function isLastView() {
  try {
    return (
      selectedTag.value.fullPath ===
      tagsViewStore.visitedViews[tagsViewStore.visitedViews.length - 1].fullPath
    );
  } catch (err) {
    return false;
  }
}

function refreshSelectedTag(view: TagView) {
  tagsViewStore.delCachedView(view);
  const { fullPath } = view;
  nextTick(() => {
    router.replace("/redirect" + fullPath);
  });
  closeContentMenu();
}

function closeSelectedTag(view: TagView) {
  tagsViewStore.delView(view).then((res: any) => {
    if (tagsViewStore.isActive(view)) {
      tagsViewStore.toLastView(res.visitedViews, view);
    }
  });
  closeContentMenu();
}

function closeLeftTags() {
  tagsViewStore.delLeftViews(selectedTag.value).then((res: any) => {
    if (!res.visitedViews.find((item: any) => item.path === route.path)) {
      tagsViewStore.toLastView(res.visitedViews);
    }
  });
  closeContentMenu();
}

function closeRightTags() {
  tagsViewStore.delRightViews(selectedTag.value).then((res: any) => {
    if (!res.visitedViews.find((item: any) => item.path === route.path)) {
      tagsViewStore.toLastView(res.visitedViews);
    }
  });
  closeContentMenu();
}

function closeOtherTags() {
  router.push(selectedTag.value);
  tagsViewStore.delOtherViews(selectedTag.value).then(() => {
    moveToCurrentTag();
  });
  closeContentMenu();
}

function closeAllTags(view: TagView) {
  tagsViewStore.delAllViews().then((res: any) => {
    tagsViewStore.toLastView(res.visitedViews, view);
  });
  closeContentMenu();
}

/**
 * 打开右键菜单（Teleport + Fixed 视口坐标）
 */
function openContentMenu(tag: TagView, e: MouseEvent) {
  const menuWidth = 140;
  const menuHeight = 220;

  let l = e.clientX + 8;
  let t = e.clientY + 8;

  if (l + menuWidth > window.innerWidth) {
    l = e.clientX - menuWidth - 8;
  }

  if (t + menuHeight > window.innerHeight) {
    t = e.clientY - menuHeight - 8;
  }

  if (l < 0) l = 0;
  if (t < 0) t = 0;

  left.value = l;
  top.value = t;
  contentMenuVisible.value = true;
  selectedTag.value = tag;
}

/**
 * 关闭右键菜单
 */
function closeContentMenu() {
  contentMenuVisible.value = false;
}

/**
 * 滚动时关闭右键菜单
 */
function handleScroll() {
  closeContentMenu();
}

function scrollLeft() {
  const scrollContainer = document.querySelector(
    ".scroll-container .el-scrollbar__wrap"
  );
  if (scrollContainer) {
    scrollContainer.scrollLeft -= 100;
  }
}

function scrollRight() {
  const scrollContainer = document.querySelector(
    ".scroll-container .el-scrollbar__wrap"
  );
  if (scrollContainer) {
    scrollContainer.scrollLeft += 100;
  }
}

function findOutermostParent(tree: any[], findName: string) {
  let parentMap: any = {};

  function buildParentMap(node: any, parent: any) {
    parentMap[node.name] = parent;
    if (node.children) {
      for (let i = 0; i < node.children.length; i++) {
        buildParentMap(node.children[i], node);
      }
    }
  }

  for (let i = 0; i < tree.length; i++) {
    buildParentMap(tree[i], null);
  }

  let currentNode = parentMap[findName];
  while (currentNode) {
    if (!parentMap[currentNode.name]) {
      return currentNode;
    }
    currentNode = parentMap[currentNode.name];
  }

  return null;
}

const againActiveTop = (newVal: string) => {
  if (layout.value !== "mix") return;
  const parent = findOutermostParent(permissionStore.routes, newVal);
  if (appStore.activeTopMenu !== parent.path) {
    appStore.activeTopMenu(parent.path);
  }
};

watch(
  () => route.name,
  (newVal: string) => {
    if (newVal) {
      againActiveTop(newVal as string);
    }
  },
  {
    deep: true,
  }
);

onMounted(() => {
  initTags();
});
</script>

<style lang="scss" scoped>
.tags-container {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
  height: 48px;
  background-color: var(--el-bg-color);
  border-radius: 15px;

  .tags-item {
    position: relative;
    display: inline-flex;
    align-items: center;
    height: 45px;
    padding: 0 8px;
    margin: 0 0 0 10px;
    font-family:
      "PingFang SC",
      "PingFang SC";
    font-size: 14px;
    font-style: normal;
    font-weight: 400;
    color: rgb(0 0 0 / 60%);
    text-align: left;
    text-transform: none;
    cursor: pointer;

    &:hover {
      color: var(--el-color-primary);
    }

    &:first-of-type {
      margin-left: 15px;
    }

    &:last-of-type {
      margin-right: 15px;
    }

    .tag-content {
      display: flex;
      align-items: center;
      height: 100%;
    }

    .tag-close-icon {
      margin-left: 8px;
      vertical-align: -0.15em;
      cursor: pointer;
      border-radius: 50%;

      &:hover {
        color: #fff;
        background-color: var(--el-color-primary);
      }
    }

    .tag-line {
      position: absolute;
      right: 0;
      bottom: 0;
      left: 0;
      height: 3px;
      background-color: var(--el-color-primary);
      transform: translateY(100%);
    }

    &.active {
      color: var(--el-color-primary);

      .tag-close-icon:hover {
        color: var(--el-color-primary);
        background-color: var(--el-fill-color-light);
      }
    }
  }
}

/* 关键：fixed 定位 + 高 z-index，配合 teleport 脱离父级约束 */
.contextmenu {
  position: fixed;
  z-index: 3000;
  padding: 4px 0;
  margin: 0;
  font-size: 12px;
  list-style: none;
  background: var(--el-bg-color-overlay);
  border-radius: 4px;
  box-shadow: var(--el-box-shadow-light);

  li {
    display: flex;
    gap: 6px;
    align-items: center;
    padding: 8px 16px;
    white-space: nowrap;
    cursor: pointer;

    &:hover {
      background: var(--el-fill-color-light);
    }
  }
}

.scroll-arrow {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 48px;
  font-size: 16px;
  font-weight: bold;
  color: #2c43ff;
  cursor: pointer;
  background-color: var(--el-bg-color);
  transition: all 0.3s;

  &:hover {
    color: var(--el-color-primary);
  }
}

.left-arrow {
  left: 0;
}

.right-arrow {
  right: 0;
}

.scroll-container {
  flex: 1;
  overflow: hidden;
  white-space: nowrap;

  .el-scrollbar__bar {
    bottom: 0;
  }

  .el-scrollbar__wrap {
    height: 48px;
  }
}
</style>
