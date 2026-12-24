import { getProvinceName } from "@/constant/province";
import { REPORT_OPERATOR_OPTIONS } from "@/constant/reportEnterprise";

/**
 * ============================================================
 * 上报企业下拉数据源(跨页面共用)
 * ------------------------------------------------------------
 * ⚠️ 本模块**不再请求**后端 GET /reportStatistics/enterprises,
 *    改为本地静态数据(见 LOCAL_ENTERPRISE_OPTIONS)。
 *    原先该接口在项目启动时(main.ts)被强制拉取一次, 现已移除。
 *    如需切回后端接口: 恢复 getEnterprises 里的 request 调用,
 *    并把下面的 loadEnterprises 改回请求 + 缓存即可。
 *
 * 设计说明:
 * 1. 各统计页面(违规跨境通信检测统计分析 / 境外有害网站访问统计分析 ...)的
 *    "上报企业"下拉数据完全一致, 因此统一由本模块提供。
 * 2. 数据是静态的, 同步即可拿到, 无需缓存/并发去重/预热。
 * 3. 「上报省份」下拉同样复用本模块: 取列表中实际出现的 provinceId 去重,
 *    再经 @/constant/province 的行政区划代码表转中文名(见 getReportProvinceOptions)。
 * ============================================================
 */

/** 上报企业下拉选项 */
export interface EnterpriseOption {
  provinceId: string;
  provinceName: string;
  idcId: string;
  operatorName: string;
}

/** 上报企业(省份 + 运营商)标识对象, 用于查询条件 enterprises 数组的元素 */
export interface EnterpriseItem {
  /** 省份编码, 如 370000 */
  provinceId?: string;
  /** 运营商 / IDC 编码, 如 A2.B1.B2-20090001 */
  idcId?: string;
}

/** 下拉选中值编码: provinceId|idcId */
export const toEnterpriseValue = (item: EnterpriseOption) =>
  `${item.provinceId}|${item.idcId}`;

/** 下拉展示文案: 省份 + 运营商 */
export const toEnterpriseLabel = (item: EnterpriseOption) =>
  `${item.provinceName}${item.operatorName}`;

/** “全部”哨兵值(仅前端下拉使用, 不参与查询) */
export const ALL_ENTERPRISE = "all";

/**
 * 上报企业下拉本地数据(替代后端 GET /reportStatistics/enterprises)
 *
 * 由「省份 × 运营商」组合派生: 运营商取自 @/constant/reportEnterprise 的三家
 * 基础运营商许可证号, 省份取下列已覆盖省份(编码经 province 表转中文名)。
 */
const LOCAL_PROVINCE_IDS = [
  "130000",
  "320000",
  "330000",
  "370000",
  "440000",
  "510000",
];

export const LOCAL_ENTERPRISE_OPTIONS: EnterpriseOption[] =
  LOCAL_PROVINCE_IDS.flatMap((provinceId) =>
    REPORT_OPERATOR_OPTIONS.map((operator) => ({
      provinceId,
      provinceName: getProvinceName(provinceId),
      idcId: operator.value,
      operatorName: operator.label,
    }))
  );

/**
 * 下拉选中值数组 → 查询用企业对象数组(空数组 = 全部)
 *
 * 注意: 必须从已加载的**全量**列表解析, 否则下拉搜索过滤后已选项会解析不到。
 * 未加载/未命中(含 “全部”)的项直接忽略。
 */
export const toEnterpriseItems = (values: string[]): EnterpriseItem[] => {
  const list = LOCAL_ENTERPRISE_OPTIONS;
  const selected = new Set(values || []);
  return list
    .filter((item) => selected.has(toEnterpriseValue(item)))
    .map((item) => ({ provinceId: item.provinceId, idcId: item.idcId }));
};

/**
 * 下拉选中值数组 → 展示文案数组
 *
 * 适用于「后端只返回企业名称、需在前端按名称过滤」的场景(如技术测试各页面的企业筛选)。
 * 未命中(含 “全部”)的项回退为原值, 不会丢筛选条件。
 */
export const toEnterpriseLabels = (values: string[]): string[] => {
  const list = LOCAL_ENTERPRISE_OPTIONS;
  const map = new Map(
    list.map((item) => [toEnterpriseValue(item), toEnterpriseLabel(item)])
  );
  return (values || []).map((value) => map.get(value) ?? value);
};

/**
 * 展示文案 → 选中值(表单编辑时回显已选企业用)
 *
 * 未命中返回空串, 由调用方决定如何处理。
 */
export const toEnterpriseValueByLabel = (label?: string): string => {
  if (!label) return "";
  const list = LOCAL_ENTERPRISE_OPTIONS;
  const hit = list.find((item) => toEnterpriseLabel(item) === label);
  return hit ? toEnterpriseValue(hit) : "";
};

/**
 * 查询上报企业下拉列表
 *
 * 已改为本地静态数据, 不再请求后端接口。
 */
export const getEnterprises = (): Promise<EnterpriseOption[]> =>
  Promise.resolve([...LOCAL_ENTERPRISE_OPTIONS]);

/**
 * 加载上报企业下拉列表(各页面统一用这个)
 *
 * 保留 Promise 签名以兼容既有调用方, 本地数据无需刷新。
 */
export const loadEnterprises = (): Promise<EnterpriseOption[]> =>
  Promise.resolve([...LOCAL_ENTERPRISE_OPTIONS]);

/**
 * 上报省份下拉选项
 *
 * 取本地企业列表中实际出现的 provinceId 去重, 编码经 @/constant/province
 * 的行政区划代码表转中文名展示。
 */
export const getReportProvinceOptions = async (): Promise<
  { label: string; value: string }[]
> => {
  const seen = new Set<string>();
  const options: { label: string; value: string }[] = [];
  LOCAL_ENTERPRISE_OPTIONS.forEach((item) => {
    if (!item.provinceId || seen.has(item.provinceId)) return;
    seen.add(item.provinceId);
    options.push({
      label: getProvinceName(item.provinceId),
      value: item.provinceId,
    });
  });
  return options;
};

/** 上报企业缓存已随本地静态数据一并移除, 保留空实现以兼容既有调用 */
export const clearEnterpriseCache = () => {
  /* 本地静态数据, 无缓存可清 */
};
