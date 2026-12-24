import { TRAFFIC_TYPE_OPTIONS } from "@/constant/command";
import type { ActiveStatView } from "@/api/log-management/active-resource";

/**
 * 列表检索项(日志管理 / 活跃资源访问量统计)
 *
 * 只做几个聚合条件, 不用高级检索; prop 同时是后端请求体字段名:
 * - 2.2.9.1 域名活跃资源: 首次发现时间、活跃域名、顶级域名、机房 ID;
 * - 2.2.9.2 IP 活跃资源: 首次发现时间、活跃 IP、应用端口、方向、机房 ID;
 * - 2.2.9.3 URL 活跃资源: 首次发现时间、活跃 URL、方向、机房 ID。
 *
 * 三个视图的「主体」检索后端统一叫 keyword(模糊匹配), 这里保持同名。
 */
export interface StatFilterItem {
  /** 请求体字段名; timeRange 为前端专用, 提交时拆成 startTime / endTime */
  prop: string;
  label: string;
  type: "input" | "select" | "datetime-range";
  placeholder?: string;
  width?: number;
  options?: Array<{ label: string; value: string }>;
}

const TIME_RANGE: StatFilterItem = {
  prop: "timeRange",
  label: "首次发现时间",
  type: "datetime-range",
  width: 360,
};

const input = (
  prop: string,
  label: string,
  placeholder: string,
  width = 170
): StatFilterItem => ({ prop, label, type: "input", placeholder, width });

const trafficType = (): StatFilterItem => ({
  prop: "trafficType",
  label: "方向",
  type: "select",
  placeholder: "全部",
  width: 120,
  options: TRAFFIC_TYPE_OPTIONS,
});

const houseId = (): StatFilterItem =>
  input("houseId", "机房 ID", "请输入机房 ID", 140);

const FILTER_SETS: Record<ActiveStatView, StatFilterItem[]> = {
  domain: [
    TIME_RANGE,
    input("keyword", "活跃域名", "请输入活跃域名"),
    input("topDomain", "顶级域名", "请输入顶级域名", 150),
    houseId(),
  ],
  ip: [
    TIME_RANGE,
    input("keyword", "活跃 IP", "请输入活跃 IP"),
    input("port", "应用端口", "请输入端口", 130),
    trafficType(),
    houseId(),
  ],
  url: [
    TIME_RANGE,
    input("keyword", "活跃 URL", "请输入活跃 URL", 240),
    trafficType(),
    houseId(),
  ],
};

export const getFilterItems = (view: ActiveStatView) => FILTER_SETS[view];
