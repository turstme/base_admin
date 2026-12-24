<template>
  <el-drawer
    v-model="settingsVisible"
    size="300"
    :title="$t('settings.project')"
  >
    <el-divider>系统标识</el-divider>

    <div class="brand-item">
      <span class="text-xs">系统名称</span>
      <el-input
        v-model="brandName"
        class="brand-name"
        size="small"
        maxlength="20"
        placeholder="请输入系统名称"
        clearable
      />
    </div>

    <div class="brand-item">
      <span class="brand-label text-xs">
        系统Logo
        <el-tooltip
          content="支持 PNG / JPG / WebP / SVG，不超过 200KB，建议 200×200 以内"
          placement="top"
        >
          <el-icon class="brand-hint"><QuestionFilled /></el-icon>
        </el-tooltip>
      </span>
      <el-upload
        ref="logoUploadRef"
        class="brand-upload"
        :auto-upload="false"
        :show-file-list="false"
        accept="image/png,image/jpeg,image/webp,image/svg+xml"
        :on-change="handleLogoChange"
      >
        <div class="brand-logo" :class="{ 'is-empty': !appStore.displayLogo }">
          <img
            v-if="appStore.displayLogo"
            :src="appStore.displayLogo"
            alt="logo"
          />
          <el-icon v-else><Plus /></el-icon>
        </div>
      </el-upload>
    </div>

    <div class="setting-item">
      <span class="text-xs">{{ $t("settings.sidebarLogo") }}</span>
      <el-switch v-model="settingsStore.sidebarLogo" />
    </div>

    <div class="flex-x-end mt-2 mb-1">
      <el-button link type="primary" size="small" @click="handleResetBrand">
        恢复默认标识
      </el-button>
    </div>

    <el-divider>{{ $t("settings.interface") }}</el-divider>

    <div class="setting-item">
      <span class="text-xs">{{ $t("settings.themeColor") }}</span>
      <ThemeColorPicker
        v-model="settingsStore.themeColor"
        @update:model-value="changeThemeColor"
      />
    </div>

    <div class="setting-item">
      <span class="text-xs">{{ $t("settings.themeColorBtnPrimary") }}</span>
      <ThemeColorPicker
        v-model="settingsStore.themeColorBtnPrimary"
        @update:model-value="changeThemeColorBtnPrimary"
      />
    </div>

    <div class="setting-item">
      <span class="text-xs">{{ $t("settings.themeColorSuccess") }}</span>
      <ThemeColorPicker
        v-model="settingsStore.themeColorSuccess"
        @update:model-value="changeThemeColorSuccess"
      />
    </div>

    <div class="setting-item">
      <span class="text-xs">{{ $t("settings.themeColorWarning") }}</span>
      <ThemeColorPicker
        v-model="settingsStore.themeColorWarning"
        @update:model-value="changeThemeColorWarning"
      />
    </div>

    <div class="setting-item">
      <span class="text-xs">{{ $t("settings.themeColorDanger") }}</span>
      <ThemeColorPicker
        v-model="settingsStore.themeColorDanger"
        @update:model-value="changeThemeColorDanger"
      />
    </div>

    <div class="setting-item">
      <span class="text-xs">{{ $t("settings.themeColorInfo") }}</span>
      <ThemeColorPicker
        v-model="settingsStore.themeColorInfo"
        @update:model-value="changeThemeColorInfo"
      />
    </div>

    <div class="setting-item">
      <span class="text-xs">{{ $t("settings.tagsView") }}</span>
      <el-switch v-model="settingsStore.tagsView" />
    </div>

    <div class="setting-item">
      <span class="text-xs">{{ $t("settings.fixedHeader") }}</span>
      <el-switch v-model="settingsStore.fixedHeader" />
    </div>

    <div class="setting-item">
      <span class="text-xs">{{ $t("settings.watermark") }}</span>
      <el-switch v-model="settingsStore.watermarkEnabled" />
    </div>

    <el-divider>{{ $t("settings.navigation") }}</el-divider>

    <LayoutSelect
      v-model="settingsStore.layout"
      @update:model-value="changeLayout"
    />

    <el-button type="danger" plain class="w-full mt-4" @click="handleReset">
      {{ $t("settings.resetSettings") }}
    </el-button>
  </el-drawer>
</template>

<script setup lang="ts">
import type { UploadFile, UploadInstance } from "element-plus";
import { Plus, QuestionFilled } from "@element-plus/icons-vue";
import { useSettingsStore, usePermissionStore, useAppStore } from "@/store";
import { LayoutEnum } from "@/enums/LayoutEnum";
import { VxeUI } from "vxe-pc-ui";
const route = useRoute();
const appStore = useAppStore();
const settingsStore = useSettingsStore();
const permissionStore = usePermissionStore();

/** Logo 文件大小上限 200KB（base64 后约 270KB，localStorage 可承受） */
const MAX_LOGO_SIZE = 200 * 1024;
const LOGO_TYPES = ["image/png", "image/jpeg", "image/webp", "image/svg+xml"];
const logoUploadRef = ref<UploadInstance>();

/** 系统名称：本地自定义优先，未自定义时回退到系统基础信息 */
const brandName = computed({
  get: () => appStore.brandSysName || appStore.displaySysName,
  set: (val: string) => appStore.setBrandSysName(val),
});

/** 选择 Logo 图片，转成 base64 直接存本地，纯前端不调接口 */
const handleLogoChange = (file: UploadFile) => {
  const raw = file.raw;
  // 清空 el-upload 内部列表，避免重复选择同一文件时残留 File 引用占用内存
  nextTick(() => logoUploadRef.value?.clearFiles());
  if (!raw) return;
  if (!LOGO_TYPES.includes(raw.type)) {
    ElMessage.warning("仅支持 PNG / JPG / WebP / SVG 格式的图片");
    return;
  }
  if (raw.size > MAX_LOGO_SIZE) {
    ElMessage.warning("Logo 大小不能超过 200KB");
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    appStore.setBrandLogo(String(reader.result || ""));
    ElMessage.success("Logo 已更新");
  };
  reader.onerror = () => ElMessage.error("Logo 读取失败，请重试");
  reader.readAsDataURL(raw);
};

/** 恢复默认标识（名称 + Logo） */
const handleResetBrand = () => {
  appStore.resetBrand();
  ElMessage.success("已恢复默认系统标识");
};

const settingsVisible = computed({
  get() {
    return settingsStore.settingsVisible;
  },
  set() {
    settingsStore.settingsVisible = false;
  },
});

/** 切换主题颜色 */
function changeThemeColor(color: string) {
  settingsStore.changeThemeColor(color);
}

/** 切换按钮主色 */
function changeThemeColorBtnPrimary(color: string) {
  settingsStore.changeThemeColorBtnPrimary(color);
}

/** 切换成功色 */
function changeThemeColorSuccess(color: string) {
  settingsStore.changeThemeColorSuccess(color);
}

/** 切换警告色 */
function changeThemeColorWarning(color: string) {
  settingsStore.changeThemeColorWarning(color);
}

/** 切换危险色 */
function changeThemeColorDanger(color: string) {
  settingsStore.changeThemeColorDanger(color);
}

/** 切换信息色 */
function changeThemeColorInfo(color: string) {
  settingsStore.changeThemeColorInfo(color);
}

/** 切换布局 */
function changeLayout(layout: string) {
  settingsStore.changeLayout(layout);
  if (layout === LayoutEnum.MIX) {
    route.name && againActiveTop(route.name as string);
  }
}

/** 恢复默认设置 */
function handleReset() {
  ElMessageBox.confirm("确定要恢复所有界面设置到默认值吗？", "提示", {
    type: "warning",
    confirmButtonText: "确定",
    cancelButtonText: "取消",
  })
    .then(() => {
      settingsStore.resetSettings();
      appStore.resetBrand();
      ElMessage.success("已恢复默认设置");
    })
    .catch(() => {});
}

/** 重新激活顶部菜单 */
function againActiveTop(newVal: string) {
  const parent = findOutermostParent(permissionStore.routes, newVal);
  if (appStore.activeTopMenuPath !== parent.path) {
    appStore.activeTopMenu(parent.path);
  }
}

/** 递归查找最外层父节点 */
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
</script>

<style lang="scss" scoped>
.setting-item {
  @apply py-1 flex-x-between;
}

.brand-item {
  @apply py-1 flex-x-between items-center;

  gap: 8px;
}

.brand-label {
  @apply inline-flex items-center;

  gap: 2px;
}

.brand-hint {
  color: var(--el-text-color-placeholder);
  cursor: help;
  transition: color 0.2s;

  &:hover {
    color: var(--el-color-primary);
  }
}

.brand-name {
  width: 168px;
}

.brand-upload {
  :deep(.el-upload) {
    display: block;
  }
}

.brand-logo {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 78px;
  height: 43px;
  overflow: hidden;
  cursor: pointer;
  background: var(--el-fill-color-light);
  border: 1px dashed var(--el-border-color);
  border-radius: 6px;
  transition: border-color 0.2s;

  &:hover {
    border-color: var(--el-color-primary);
  }

  img {
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
  }

  &.is-empty {
    font-size: 18px;
    color: var(--el-text-color-placeholder);
  }
}
</style>
