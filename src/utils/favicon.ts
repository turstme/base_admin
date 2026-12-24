/** 1×1 全透明 PNG：关闭图标时用它占位，避免浏览器保留上一张 favicon */
const TRANSPARENT_ICON =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNgYGBgAAAABQABeqhXUAAAAABJRU5ErkJggg==";

const ICON_TYPE_MAP: Record<string, string> = {
  png: "image/png",
  ico: "image/x-icon",
  svg: "image/svg+xml",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  gif: "image/gif",
};

/** 从 Logo 地址推断 favicon 的 MIME 类型（兼容静态资源路径与 base64 dataURL） */
function resolveIconType(href: string): string {
  const dataMatch = /^data:(image\/[\w.+-]+)/.exec(href);
  if (dataMatch) {
    return dataMatch[1];
  }

  const path = href.split("?")[0].split("#")[0];
  const ext = path.slice(path.lastIndexOf(".") + 1).toLowerCase();
  return ICON_TYPE_MAP[ext] ?? "image/png";
}

/**
 * 同步浏览器标签页图标
 *
 * @param href Logo 地址，支持 public 静态资源路径与 base64 dataURL；传空串表示隐藏图标
 */
export function applyFavicon(href?: string) {
  const iconHref = href || TRANSPARENT_ICON;

  document.head
    .querySelectorAll<HTMLLinkElement>('link[rel~="icon"]')
    .forEach((link) => link.parentNode?.removeChild(link));

  const link = document.createElement("link");
  link.rel = "icon";
  link.type = resolveIconType(iconHref);
  link.href = iconHref;
  document.head.appendChild(link);
}
