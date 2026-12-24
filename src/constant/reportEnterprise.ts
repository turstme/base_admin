/**
 * 上报运营商(idcId = IDC/ISP 经营者许可证号)固定选项
 * ------------------------------------------------------------
 * 1. 运营商编码与省份无关 —— 同一运营商在各省编码相同, 因此「上报省份」与
 *    「上报运营商」拆成两个独立下拉, 由后端 advanced/page 的 conditions 分别过滤。
 * 2. 运营商编码为固定的许可证号, 直接写死; 省份编码请走 @/constant/province 的
 *    行政区划代码表, 省份下拉选项请走 getReportProvinceOptions()。
 * 3. 需要「按企业名称联想搜索 / 省+运营商组合选择」的场景, 请改用动态数据源组件
 *    src/components/EnterpriseSelect(数据来自 enterprises.ts 的本地静态数据)。
 */

/** 上报运营商选项(idcId = IDC/ISP 经营者许可证号) */
export const REPORT_OPERATOR_OPTIONS = [
  { label: "电信", value: "A2.B1.B2-20090001" },
  { label: "移动", value: "A2.B1.B2-20100001" },
  { label: "联通", value: "A2.B1.B2-20090003" },
];

/**
 * 运营商编码 → 名称
 * 注意: 日志表(illegalCrossBorderCommLog / harmSiteAccessLog)的 idcId 目前返回的是
 * `<provinceId>0000xx` 形式(如 320000000001), 与许可证号对不上, 此时按原值展示。
 */
export const getReportOperatorLabel = (code?: string | number | null) => {
  if (code === undefined || code === null || code === "") return "";
  const value = String(code);
  return (
    REPORT_OPERATOR_OPTIONS.find((item) => item.value === value)?.label ?? value
  );
};
