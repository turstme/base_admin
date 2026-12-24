<template>
  <el-dialog
    v-model="visible"
    class="branding-dialog"
    title="外观设置"
    width="460px"
    align-center
    append-to-body
    :close-on-click-modal="false"
  >
    <div class="bd-body">
      <div class="bd-field">
        <label>系统 Logo</label>
        <div class="bd-logo">
          <div class="bd-logo-preview">
            <img :src="draft.logo" alt="logo" />
          </div>
          <div class="bd-logo-ops">
            <el-upload
              :show-file-list="false"
              :auto-upload="false"
              accept="image/png,image/jpeg,image/svg+xml,image/webp"
              :on-change="onPick"
            >
              <el-button size="small">选择图片</el-button>
            </el-upload>
            <el-button size="small" text @click="useDefaultLogo">
              恢复默认
            </el-button>
          </div>
        </div>
        <p class="bd-tip">
          建议透明底 PNG / SVG，比例约
          3:1，会自动压缩后保存在本地；同时用作浏览器标签页图标。
        </p>
        <div class="bd-switch">
          <span>在侧边栏显示 Logo</span>
          <el-switch v-model="draft.logoVisible" size="small" />
        </div>
      </div>

      <div class="bd-field">
        <label>品牌区布局</label>
        <el-radio-group v-model="draft.layout" size="small" class="bd-layout">
          <el-radio-button value="stack">上下布局</el-radio-button>
          <el-radio-button value="inline">左右布局</el-radio-button>
        </el-radio-group>
        <p class="bd-tip">
          上下布局：Logo 在上、系统名称在下；左右布局：两者并排显示。
        </p>
      </div>

      <div class="bd-field">
        <label>
          Logo 尺寸
          <i class="bd-num">{{ draft.logoSize }}px</i>
        </label>
        <el-slider
          v-model="draft.logoSize"
          size="small"
          :min="LOGO_SIZE_RANGE.min"
          :max="LOGO_SIZE_RANGE.max"
          :step="2"
          :disabled="!draft.logoVisible"
          :show-tooltip="false"
        />
      </div>

      <div class="bd-field">
        <label>系统名称</label>
        <el-input
          v-model="draft.title"
          maxlength="16"
          show-word-limit
          placeholder="运维管理平台"
        />
      </div>

      <div class="bd-field">
        <label>
          名称字号
          <i class="bd-num">{{ draft.titleSize }}px</i>
        </label>
        <el-slider
          v-model="draft.titleSize"
          size="small"
          :min="TITLE_SIZE_RANGE.min"
          :max="TITLE_SIZE_RANGE.max"
          :step="1"
          :show-tooltip="false"
        />
      </div>

      <div class="bd-field">
        <label>副标题</label>
        <el-input
          v-model="draft.subtitle"
          maxlength="24"
          show-word-limit
          placeholder="策略查询 · 设备监控"
        />
      </div>

      <div class="bd-field">
        <label>流畅模式</label>
        <div class="bd-switch">
          <span>关闭背景粒子与界面动画</span>
          <el-switch
            :model-value="branding.reduceMotion"
            size="small"
            @update:model-value="onReduceMotion"
          />
        </div>
        <p class="bd-tip">
          停掉背景粒子、扫描光带、页面切换与悬停过渡等装饰性动画，低配设备或远程桌面下更跟手；加载等待的转圈提示会保留。该项即时生效。
        </p>
      </div>

      <div class="bd-preview">
        <span>预览</span>
        <div
          class="bd-preview-bar"
          :data-layout="draft.layout"
          :style="previewStyle"
        >
          <img v-if="draft.logoVisible" :src="draft.logo" alt="logo" />
          <div class="bd-preview-txt">
            <b>{{ draft.title || DEFAULT_BRANDING.title }}</b>
            <i>{{ draft.subtitle || DEFAULT_BRANDING.subtitle }}</i>
          </div>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="bd-foot">
        <el-button text @click="onReset">全部恢复默认</el-button>
        <span class="bd-spacer" />
        <el-button @click="visible = false">取消</el-button>
        <el-button type="primary" @click="onSave">保存</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import {
  DEFAULT_BRANDING,
  LOGO_SIZE_RANGE,
  TITLE_SIZE_RANGE,
  fileToLogoDataUrl,
  resetBranding,
  saveBranding,
  useScreenBranding,
} from "@/hooks/useScreenBranding";
import type { UploadFile } from "element-plus";

const props = defineProps<{ modelValue: boolean }>();
const emit = defineEmits<{
  (e: "update:modelValue", v: boolean): void;
}>();

const { branding } = useScreenBranding();

const visible = computed({
  get: () => props.modelValue,
  set: (v: boolean) => emit("update:modelValue", v),
});

const draft = reactive({ ...branding });

const previewStyle = computed(() => ({
  "--bd-logo-h": `${draft.logoSize}px`,
  "--bd-title-fs": `${draft.titleSize}px`,
}));

watch(
  () => props.modelValue,
  (open) => {
    if (open) Object.assign(draft, branding);
  }
);

function useDefaultLogo() {
  draft.logo = DEFAULT_BRANDING.logo;
}

async function onPick(file: UploadFile) {
  const raw = file.raw;
  if (!raw) return;
  if (raw.size > 4 * 1024 * 1024) {
    ElMessage.warning("图片不要超过 4MB");
    return;
  }
  try {
    draft.logo = await fileToLogoDataUrl(raw);
  } catch (err) {
    ElMessage.error((err as Error).message || "图片处理失败");
  }
}

function onSave() {
  // 流畅模式是即时生效项，不在草稿里，保存时以当前实际值为准，避免把它改回打开面板时的旧值
  saveBranding({ ...draft, reduceMotion: branding.reduceMotion });
  ElMessage.success("外观已更新");
  visible.value = false;
}

/**
 * 流畅模式即时生效并单独落盘：
 * 它是「开关」而非外观参数，若跟着「保存」按钮走，用户切换后看不到变化会以为没生效。
 * branding 里除它之外的字段都还是已保存值，所以这里整体写回不会覆盖别处的草稿。
 */
function onReduceMotion(value: string | number | boolean) {
  saveBranding({ ...branding, reduceMotion: value === true });
}

function onReset() {
  resetBranding();
  Object.assign(draft, DEFAULT_BRANDING);
  ElMessage.success("已恢复默认外观");
}
</script>

<style lang="scss">
body.screen-mode {
  .branding-dialog.el-dialog {
    padding: 0;
    background: linear-gradient(
      160deg,
      rgb(30 34 40 / 96%),
      rgb(18 21 26 / 98%)
    );
    border: 1px solid rgb(255 255 255 / 14%);
    border-radius: 16px;
    box-shadow:
      inset 0 1px 0 rgb(255 255 255 / 14%),
      0 30px 70px -30px rgb(0 0 0 / 95%);

    .el-dialog__header {
      padding: 16px 20px 12px;
      margin: 0;
      border-bottom: 1px solid rgb(255 255 255 / 8%);

      .el-dialog__title {
        font-size: 14px;
        font-weight: 600;
        color: #fff;
      }

      .el-dialog__headerbtn {
        top: 4px;
        right: 8px;
        width: 30px;
        height: 30px;

        .el-dialog__close {
          color: rgb(255 255 255 / 45%);
        }

        &:hover .el-dialog__close {
          color: #fff;
        }
      }
    }

    .el-dialog__body {
      max-height: calc(100vh - 190px);
      padding: 18px 20px 6px;
      overflow: auto;

      &::-webkit-scrollbar {
        width: 6px;
      }

      &::-webkit-scrollbar-thumb {
        background: rgb(255 255 255 / 14%);
        border-radius: 3px;
      }
    }

    .el-dialog__footer {
      padding: 12px 20px 16px;
    }

    .el-input__wrapper {
      min-height: 32px;
      background: rgb(255 255 255 / 5%);
      border-radius: 8px;
      box-shadow: inset 0 0 0 1px rgb(255 255 255 / 12%);
      transition:
        background 0.2s ease,
        box-shadow 0.2s ease;

      &:hover {
        background: rgb(255 255 255 / 8%);
        box-shadow: inset 0 0 0 1px rgb(255 255 255 / 22%);
      }

      &.is-focus {
        background: rgb(255 255 255 / 10%);
        box-shadow: inset 0 0 0 1px rgb(140 236 216 / 55%);
      }
    }

    .el-input__inner {
      font-size: 12.5px;
      color: #eef2f6;
    }

    .el-input__count,
    .el-input__count-inner {
      color: rgb(255 255 255 / 38%);
      background: transparent;
    }

    .el-switch {
      --el-switch-on-color: rgb(140 236 216 / 88%);
      --el-switch-off-color: rgb(255 255 255 / 16%);
    }

    .el-radio-group.bd-layout {
      display: flex;
      width: 100%;

      --el-radio-button-checked-bg-color: rgb(140 236 216 / 88%);
      --el-radio-button-checked-text-color: #06201c;
      --el-radio-button-checked-border-color: rgb(140 236 216 / 88%);

      .el-radio-button {
        flex: 1;
      }

      .el-radio-button__inner {
        width: 100%;
        height: 30px;
        padding: 0;
        font-size: 12.5px;
        line-height: 28px;
        color: rgb(255 255 255 / 58%);
        background: rgb(255 255 255 / 5%);
        border-color: rgb(255 255 255 / 12%);
        box-shadow: none;
      }

      .el-radio-button__original-radio:checked + .el-radio-button__inner {
        font-weight: 600;
        box-shadow: inset 0 1px 0 rgb(255 255 255 / 70%);
      }
    }

    .el-slider {
      --el-slider-main-bg-color: rgb(140 236 216 / 85%);
      --el-slider-runway-bg-color: rgb(255 255 255 / 12%);
      --el-slider-stop-bg-color: rgb(255 255 255 / 20%);
      --el-slider-height: 4px;
      --el-slider-button-size: 12px;

      padding: 0 2px;

      .el-slider__button {
        background: #eef6f3;
        border-color: rgb(140 236 216 / 90%);
        box-shadow: 0 0 10px rgb(140 236 216 / 40%);
      }
    }

    .el-button {
      height: 30px;
      padding: 0 14px;
      font-size: 12.5px;
      color: #e8eef4;
      background: rgb(255 255 255 / 7%);
      border: 1px solid rgb(255 255 255 / 14%);
      border-radius: 8px;
      box-shadow: inset 0 1px 0 rgb(255 255 255 / 12%);

      &:hover {
        color: #fff;
        background: rgb(255 255 255 / 13%);
        border-color: rgb(255 255 255 / 26%);
      }

      &.is-text {
        padding: 0 6px;
        color: rgb(255 255 255 / 45%);
        background: transparent;
        border-color: transparent;
        box-shadow: none;

        &:hover {
          color: #fff;
          background: transparent;
        }
      }

      &.el-button--primary {
        color: #06201c;
        background: linear-gradient(
            180deg,
            rgb(255 255 255 / 62%),
            rgb(255 255 255 / 0%) 58%
          ),
          linear-gradient(160deg, #f6fffd, #d8f4ed 48%, #b7e8dd);
        border-color: rgb(255 255 255 / 60%);
        box-shadow:
          inset 0 1px 0 rgb(255 255 255 / 92%),
          0 8px 20px -12px rgb(120 226 205 / 80%);

        &:hover {
          color: #06201c;
          background: linear-gradient(
              180deg,
              rgb(255 255 255 / 72%),
              rgb(255 255 255 / 0%) 58%
            ),
            linear-gradient(160deg, #fff, #e2faf4 48%, #c2f0e6);
        }
      }
    }
  }
}

.bd-body {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.bd-field {
  display: flex;
  flex-direction: column;
  gap: 8px;

  > label {
    display: flex;
    gap: 8px;
    align-items: center;
    font-size: 12px;
    color: rgb(255 255 255 / 56%);
    letter-spacing: 0.04em;
  }
}

.bd-num {
  padding: 1px 7px;
  margin-left: auto;
  font-size: 11px;
  font-style: normal;
  color: rgb(140 236 216 / 88%);
  letter-spacing: 0;
  background: rgb(140 236 216 / 10%);
  border: 1px solid rgb(140 236 216 / 22%);
  border-radius: 999px;
}

.bd-logo {
  display: flex;
  gap: 12px;
  align-items: center;
}

.bd-logo-preview {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  height: 62px;
  padding: 0 14px;
  background:
    linear-gradient(180deg, rgb(255 255 255 / 6%), rgb(255 255 255 / 2%)),
    repeating-conic-gradient(rgb(255 255 255 / 5%) 0% 25%, transparent 0% 50%)
      50% / 12px 12px;
  border: 1px solid rgb(255 255 255 / 12%);
  border-radius: 10px;

  img {
    max-width: 100%;
    max-height: 42px;
    object-fit: contain;
  }
}

.bd-logo-ops {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.bd-tip {
  font-size: 11px;
  line-height: 1.6;
  color: rgb(255 255 255 / 38%);
}

.bd-switch {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  background: rgb(255 255 255 / 4%);
  border: 1px solid rgb(255 255 255 / 8%);
  border-radius: 8px;

  > span {
    font-size: 12px;
    color: rgb(255 255 255 / 62%);
  }
}

.bd-preview {
  padding-top: 14px;
  border-top: 1px dashed rgb(255 255 255 / 10%);

  > span {
    font-size: 12px;
    color: rgb(255 255 255 / 56%);
  }
}

.bd-preview-bar {
  --bd-logo-h: 44px;
  --bd-title-fs: 16px;

  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: center;
  padding: 14px;
  margin-top: 8px;
  text-align: center;
  background: linear-gradient(
    162deg,
    rgb(255 255 255 / 7%),
    rgb(255 255 255 / 2%) 50%,
    rgb(255 255 255 / 4%)
  );
  border: 1px solid rgb(255 255 255 / 10%);
  border-radius: 12px;

  img {
    display: block;
    flex: 0 0 auto;
    max-width: 100%;
    height: var(--bd-logo-h);
    object-fit: contain;
  }

  &[data-layout="inline"] {
    flex-direction: row;
    gap: 10px;
    text-align: left;

    img {
      max-width: 44%;
    }

    .bd-preview-txt {
      flex: 1 1 auto;
      align-items: flex-start;
      min-width: 0;
      text-align: left;
    }
  }
}

.bd-preview-txt {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 0;
  line-height: 1.35;
  text-align: center;

  b {
    max-width: 100%;
    overflow: hidden;
    font-size: var(--bd-title-fs);
    font-weight: 600;
    color: #fff;
    text-overflow: ellipsis;
    letter-spacing: 1px;
    white-space: nowrap;
  }

  i {
    max-width: 100%;
    overflow: hidden;
    font-size: clamp(10px, calc(var(--bd-title-fs) * 0.7), 15px);
    font-style: normal;
    color: rgb(255 255 255 / 52%);
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.bd-foot {
  display: flex;
  gap: 10px;
  align-items: center;
}

.bd-spacer {
  flex: 1;
}
</style>
