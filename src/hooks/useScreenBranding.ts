import { reactive, watch } from "vue";
import { applyFavicon } from "@/utils/favicon";
import defaultLogo from "@/assets/logo.svg";

/**
 * 大屏品牌信息（Logo / 系统名称 / 侧边栏布局 / Logo 显隐）
 * 保存在 localStorage，刷新后保持；不参与后端配置。
 */
export type BrandLayout = "stack" | "inline";

export interface ScreenBranding {
  logo: string;
  title: string;
  subtitle: string;
  logoVisible: boolean;
  /** stack：Logo 在上、名称在下；inline：Logo 与名称左右排列 */
  layout: BrandLayout;
  /** Logo 高度（px） */
  logoSize: number;
  /** 系统名称字号（px） */
  titleSize: number;
  /** 流畅模式：停掉背景粒子/扫描光带与界面过渡动画（低配设备、远程桌面更流畅） */
  reduceMotion: boolean;
}

/** 默认 Logo 取自 src/assets/logo.svg（中性图标），由 Vite 输出带哈希的静态地址 */
export const DEFAULT_LOGO = defaultLogo;

/** 历史版本使用旧 Logo 文件，读到旧缓存需自动迁移到新的默认图 */
const LEGACY_DEFAULT_LOGOS = [
  "/logo.png",
  "logo.png",
  `${import.meta.env.BASE_URL}logo.png`,
];

/** 去掉开发态 HMR 附加的时间戳参数，避免把带 ?t= 的地址写进缓存 */
function stableLogo(url: string) {
  return url.startsWith("data:") ? url : url.split("?")[0];
}

export const DEFAULT_BRANDING: ScreenBranding = {
  logo: DEFAULT_LOGO,
  title: "运维管理平台",
  subtitle: "策略查询 · 设备监控",
  logoVisible: true,
  layout: "stack",
  logoSize: 44,
  titleSize: 16,
  reduceMotion: false,
};

/** 流畅模式生效：根节点挂这个 class，全局样式据此关闭动画，见 styles/motion.scss */
export const REDUCE_MOTION_CLASS = "reduce-motion";

export const LOGO_SIZE_RANGE = { min: 20, max: 72 } as const;
export const TITLE_SIZE_RANGE = { min: 12, max: 26 } as const;

const STORAGE_KEY = "screen-branding";

const branding = reactive<ScreenBranding>({ ...DEFAULT_BRANDING });

function clampNum(v: unknown, min: number, max: number, fallback: number) {
  const n = typeof v === "number" ? v : Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
}

function restore(): boolean {
  let needPersist = false;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return false;
    const saved = JSON.parse(raw) as Partial<ScreenBranding>;
    if (typeof saved.logo === "string" && saved.logo) {
      const stored = stableLogo(saved.logo);
      needPersist =
        stored !== saved.logo || LEGACY_DEFAULT_LOGOS.includes(stored);
      branding.logo = LEGACY_DEFAULT_LOGOS.includes(stored)
        ? DEFAULT_LOGO
        : stored;
    }
    if (typeof saved.title === "string" && saved.title.trim())
      branding.title = saved.title.trim();
    if (typeof saved.subtitle === "string" && saved.subtitle.trim())
      branding.subtitle = saved.subtitle.trim();
    if (typeof saved.logoVisible === "boolean")
      branding.logoVisible = saved.logoVisible;
    if (saved.layout === "stack" || saved.layout === "inline")
      branding.layout = saved.layout;
    branding.logoSize = clampNum(
      saved.logoSize,
      LOGO_SIZE_RANGE.min,
      LOGO_SIZE_RANGE.max,
      DEFAULT_BRANDING.logoSize
    );
    branding.titleSize = clampNum(
      saved.titleSize,
      TITLE_SIZE_RANGE.min,
      TITLE_SIZE_RANGE.max,
      DEFAULT_BRANDING.titleSize
    );
    // 旧缓存里没有该字段时保持默认（关闭流畅模式）
    if (typeof saved.reduceMotion === "boolean")
      branding.reduceMotion = saved.reduceMotion;
  } catch {
    // 本地缓存损坏或不可访问时直接使用默认值
  }
  return needPersist;
}

const logoMigrated = restore();

if (logoMigrated) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...branding }));
  } catch {
    // 隐私模式 / 配额不足时仅内存生效
  }
}

/** 把用户选择的图片压到 LOGO_MAX_W×LOGO_MAX_H 内，避免 localStorage 超限 */
const LOGO_MAX_W = 480;
const LOGO_MAX_H = 160;

function readImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("图片读取失败"));
    };
    img.src = url;
  });
}

export async function fileToLogoDataUrl(file: File): Promise<string> {
  const img = await readImage(file);
  const ratio = Math.min(
    1,
    LOGO_MAX_W / Math.max(1, img.naturalWidth),
    LOGO_MAX_H / Math.max(1, img.naturalHeight)
  );
  const width = Math.max(1, Math.round(img.naturalWidth * ratio));
  const height = Math.max(1, Math.round(img.naturalHeight * ratio));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("当前浏览器不支持 Canvas");
  ctx.drawImage(img, 0, 0, width, height);
  return canvas.toDataURL("image/png");
}

/** 用当前 Logo 更新浏览器标签页图标（与后台共用同一套处理逻辑） */
export function syncFavicon() {
  applyFavicon(branding.logoVisible ? branding.logo : "");
}

watch([() => branding.logo, () => branding.logoVisible], syncFavicon, {
  immediate: true,
});

/** 切换根节点 class；样式侧统一用 html.reduce-motion 选择器，不加内联样式便于排查 */
function syncReduceMotion(on: boolean) {
  document.documentElement.classList.toggle(REDUCE_MOTION_CLASS, on);
}

watch(() => branding.reduceMotion, syncReduceMotion, { immediate: true });

export function saveBranding(next: ScreenBranding) {
  const payload: ScreenBranding = {
    logo: stableLogo(next.logo) || DEFAULT_BRANDING.logo,
    title: next.title.trim() || DEFAULT_BRANDING.title,
    subtitle: next.subtitle.trim() || DEFAULT_BRANDING.subtitle,
    logoVisible: next.logoVisible !== false,
    layout: next.layout === "inline" ? "inline" : "stack",
    logoSize: clampNum(
      next.logoSize,
      LOGO_SIZE_RANGE.min,
      LOGO_SIZE_RANGE.max,
      DEFAULT_BRANDING.logoSize
    ),
    titleSize: clampNum(
      next.titleSize,
      TITLE_SIZE_RANGE.min,
      TITLE_SIZE_RANGE.max,
      DEFAULT_BRANDING.titleSize
    ),
    reduceMotion: next.reduceMotion === true,
  };
  Object.assign(branding, payload);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // 隐私模式 / 配额不足时仅内存生效
  }
}

export function resetBranding() {
  saveBranding({ ...DEFAULT_BRANDING });
}

export function useScreenBranding() {
  return { branding, saveBranding, resetBranding, fileToLogoDataUrl };
}
