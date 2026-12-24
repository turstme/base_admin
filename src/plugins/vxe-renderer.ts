import { h } from "vue";
import { VxeUI } from "vxe-pc-ui";

/**
 * 时间字段渲染器
 * 将 "2026-07-13 14:30:00" 拆分为两行显示：
 *   第一行：年月日
 *   第二行：时分秒（无时分秒时只展示一行）
 * 空值不渲染内容
 */
VxeUI.renderer.add("timeSplit", {
  renderTableDefault(_renderOpts: any, params: any) {
    const { row, column } = params;
    const value = row[column.field];
    if (!value) return [];
    const parts = String(value).trim().split(/\s+/);
    if (parts.length < 2) {
      return [h("span", String(parts[0]))];
    }
    return [
      h("div", { class: "time-split-cell" }, [
        h("div", parts[0]),
        h("div", parts[1]),
      ]),
    ];
  },
});
