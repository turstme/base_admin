<template>
  <el-drawer
    v-model="visible"
    class="app-drawer"
    :size="size"
    direction="rtl"
    :with-header="false"
    :style="drawerStyle"
    append-to-body
    destroy-on-close
  >
    <div class="app-drawer__panel">
      <div class="app-drawer__head">
        <div class="app-drawer__title-row">
          <h3 class="app-drawer__title">{{ title }}</h3>
          <span v-if="badge" class="app-drawer__badge">{{ badge }}</span>
          <el-tooltip content="关闭" placement="bottom">
            <button
              type="button"
              class="app-drawer__close"
              aria-label="关闭"
              @click="visible = false"
            >
              ×
            </button>
          </el-tooltip>
        </div>
        <div v-if="meta.length" class="app-drawer__meta">
          <span v-for="item in meta" :key="item.label" class="app-drawer__pill">
            {{ item.label }}：{{ isEmpty(item.value) ? "-" : item.value }}
          </span>
        </div>
        <div v-if="$slots.tabs" class="app-drawer__tabs">
          <slot name="tabs" />
        </div>
      </div>

      <div class="app-drawer__body">
        <slot />
      </div>

      <div v-if="$slots.footer" class="app-drawer__foot">
        <span v-if="tip" class="app-drawer__tip">{{ tip }}</span>
        <div class="app-drawer__actions">
          <slot name="footer" />
        </div>
      </div>
    </div>
  </el-drawer>
</template>

<script lang="ts">
export interface DrawerMetaItem {
  label: string;
  value?: string | number | null;
}
</script>

<script setup lang="ts" name="AppDrawer">
/**
 * 右侧抽屉容器(样式对齐「CU 管理台」原型)
 *
 * 只负责抽屉外壳: 标题行(标题 / 规范出处徽标 / 关闭) + 元信息标签 + 可滚动内容区 + 底部操作条,
 * 表单与详情的具体内容由调用方通过默认插槽 / #footer 插槽传入。
 */
withDefaults(
  defineProps<{
    /** 抽屉标题 */
    title?: string;
    /** 标题右侧的规范出处徽标, 如「表 9-4-13 · 过滤指令」 */
    badge?: string;
    /** 标题下方的元信息标签 */
    meta?: DrawerMetaItem[];
    /** 底部左侧的辅助说明 */
    tip?: string;
    /** 抽屉宽度 */
    size?: string;
  }>(),
  {
    title: "",
    badge: "",
    meta: () => [],
    tip: "",
    size: "900px",
  }
);

const visible = defineModel<boolean>({ default: false });

// el-drawer 的根节点是 teleport, scoped 样式选不中它, 只能通过内联变量去掉 body 内边距
const drawerStyle = { "--el-drawer-padding-primary": "0px" };

const isEmpty = (value?: string | number | null) =>
  value === "" || value === null || value === undefined;
</script>

<style scoped lang="scss">
.app-drawer__panel {
  display: flex;
  flex-direction: column;
  height: 100%;
  color: var(--el-text-color-primary);
}

.app-drawer__head {
  flex: 0 0 auto;
  padding: 16px 20px 0;
  border-bottom: 1px solid var(--el-border-color-lighter);
}

.app-drawer__title-row {
  display: flex;
  gap: 8px;
  align-items: flex-start;
}

.app-drawer__title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  line-height: 1.5;
  color: var(--el-text-color-primary);
  letter-spacing: 0.2px;
}

.app-drawer__badge {
  padding: 0 7px;
  margin-top: 3px;
  font-family: var(--el-font-family-mono, monospace);
  font-size: 10.5px;
  line-height: 16px;
  color: var(--el-color-primary);
  background: rgb(64 128 255 / 10%);
  border: 1px solid rgb(64 128 255 / 24%);
  border-radius: 4px;
}

.app-drawer__close {
  width: 28px;
  height: 28px;
  padding: 0;
  margin-left: auto;
  font-size: 17px;
  line-height: 1;
  color: var(--el-text-color-secondary);
  cursor: pointer;
  background: transparent;
  border: 1px solid var(--el-border-color);
  border-radius: 6px;
  transition: all 0.2s;

  &:hover {
    color: var(--el-color-danger);
    background: var(--el-fill-color-light);
    border-color: var(--el-color-danger-light-5);
  }
}

.app-drawer__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 9px 0 12px;
}

.app-drawer__pill {
  padding: 1px 9px;
  font-family: var(--el-font-family-mono, monospace);
  font-size: 11.5px;
  line-height: 18px;
  color: var(--el-text-color-regular);
  background: var(--el-fill-color-light);
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 999px;
}

.app-drawer__body {
  flex: 1;
  padding: 16px 20px 28px;
  overflow: auto;
  background: transparent;
}

.app-drawer__tabs {
  display: flex;
  gap: 2px;
  margin-bottom: -1px;
}

.app-drawer__foot {
  display: flex;
  flex: 0 0 auto;
  gap: 10px;
  align-items: center;
  padding: 12px 20px;
  background: var(--el-bg-color-overlay);
  border-top: 1px solid var(--el-border-color-lighter);
}

.app-drawer__tip {
  font-family: var(--el-font-family-mono, monospace);
  font-size: 11.5px;
  color: var(--el-text-color-placeholder);
}

.app-drawer__actions {
  display: flex;
  gap: 10px;
  align-items: center;
  margin-left: auto;

  :deep(.el-button + .el-button) {
    margin-left: 0;
  }
}
</style>
