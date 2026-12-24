/**
 * 辅助色色板（8 组，每组含主色 + 4 级渐变）
 * CSS 变量命名规则：--aux-{group}（主色）、--aux-{group}-1 ~ --aux-{group}-4
 */

export interface AuxiliaryColorGroup {
  /** 主色 */
  main: string;
  /** 渐变 01 ~ 04 */
  1: string;
  2: string;
  3: string;
  4: string;
}

export const auxiliaryColors: Record<string, AuxiliaryColorGroup> = {
  purple: {
    main: "#7C5FE8",
    1: "#7C5FE8",
    2: "#8E73ED",
    3: "#AF90FD",
    4: "#C8AEFC",
  },
  blue: {
    main: "#2C43FF",
    1: "#457AE4",
    2: "#1DACF9",
    3: "#22C8F6",
    4: "#69E2FA",
  },
  cyan: {
    main: "#18C4AD",
    1: "#05D8CA",
    2: "#18F9EA",
    3: "#00FFFF",
    4: "#93FFFF",
  },
  green: {
    main: "#0AB070",
    1: "#1CD174",
    2: "#53DB94",
    3: "#5CF1A4",
    4: "#83FDBE",
  },
  yellow: {
    main: "#F0CC16",
    1: "#F0CC16",
    2: "#F0CC16",
    3: "#F6E472",
    4: "#FCFA8F",
  },
  orange: {
    main: "#FF9A2E",
    1: "#FF772E",
    2: "#FF9A48",
    3: "#FFBA52",
    4: "#FFDD8D",
  },
  red: {
    main: "#FF4D4F",
    1: "#EE6560",
    2: "#FF8484",
    3: "#FFAFA6",
    4: "#FFD4D4",
  },
  pink: {
    main: "#D63F83",
    1: "#FA56A0",
    2: "#F378C2",
    3: "#F9A3D7",
    4: "#FFD6EF",
  },
};
