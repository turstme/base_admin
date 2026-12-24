// 辅助函数：将十六进制颜色转换为 RGB
function hexToRgb(hex: string): [number, number, number] {
  const bigint = parseInt(hex.slice(1), 16);
  return [(bigint >> 16) & 255, (bigint >> 8) & 255, bigint & 255];
}

// 辅助函数：将 RGB 转换为十六进制颜色
function rgbToHex(r: number, g: number, b: number): string {
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

// 辅助函数：调整颜色亮度
function adjustBrightness(hex: string, factor: number): string {
  const rgb = hexToRgb(hex);
  const newRgb = rgb.map((val) =>
    Math.max(0, Math.min(255, Math.round(val + (255 - val) * factor)))
  ) as [number, number, number];
  return rgbToHex(...newRgb);
}

/**
 * 根据各主题色生成对应的 CSS 变量色板（含 light-1~9 与 dark-2）
 * @param colorMap 形如 { primary: "#xxx", success: "#xxx", ... }
 */
export function generateThemeColors(colorMap: Record<string, string>) {
  const colors: Record<string, string> = {};

  for (const [type, color] of Object.entries(colorMap)) {
    colors[type] = color;

    // 生成浅色变体
    for (let i = 1; i <= 9; i++) {
      colors[`${type}-light-${i}`] = adjustBrightness(color, i * 0.1);
    }

    // 生成深色变体
    colors[`${type}-dark-2`] = adjustBrightness(color, -0.2);
  }

  return colors;
}

export function applyTheme(colors: Record<string, string>) {
  const el = document.documentElement;

  Object.entries(colors).forEach(([key, value]) => {
    el.style.setProperty(`--el-color-${key}`, value);
  });
}

export function toggleDarkMode(isDark: boolean) {
  if (isDark) {
    document.documentElement.classList.add("dark");
  } else {
    document.documentElement.classList.remove("dark");
  }
}

/**
 * 将辅助色色板写入 CSS 变量
 * 变量规则：--aux-{group}（主色）、--aux-{group}-1 ~ --aux-{group}-4
 */
export function applyAuxiliaryColors(
  colors: Record<
    string,
    { main: string; 1: string; 2: string; 3: string; 4: string }
  >
) {
  const el = document.documentElement;
  for (const [group, shades] of Object.entries(colors)) {
    el.style.setProperty(`--aux-${group}`, shades.main);
    el.style.setProperty(`--aux-${group}-1`, shades[1]);
    el.style.setProperty(`--aux-${group}-2`, shades[2]);
    el.style.setProperty(`--aux-${group}-3`, shades[3]);
    el.style.setProperty(`--aux-${group}-4`, shades[4]);
  }
}
