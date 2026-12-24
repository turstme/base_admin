/**
 * 中国省级行政区划代码表(GB/T 2260 前两位 + 0000)
 * ------------------------------------------------------------
 * 用途: 后端返回的 provinceId(如 320000) 需要转成中文名展示。
 *
 * 注意:
 * 1. 这里穷举全部 34 个省级行政区, 保证**任何一个**后端返回的编码都能映射到名称;
 *    未命中时 getProvinceName 回退返回原编码, 不会丢信息、不会显示空。
 * 2. 名称用简称(与后端报表里的 provinceName 口径一致, 如 "山东" / "内蒙古"),
 *    不要写成 "山东省" / "内蒙古自治区"。
 * 3. 「下拉可选项」有两种口径, 按场景选:
 *    a) 只列实际有数据的省份 —— 先取企业列表里实际存在的编码再转名称
 *       (见 src/api/command-management/enterprises.ts 的 getReportProvinceOptions);
 *    b) 全量 34 个省级行政区 —— 用 PROVINCE_OPTIONS(本文件的静态表)。
 *       适用于「数据范围不由接口决定」的字段, 比如 VPN 跳板 IP 所属省份:
 *       跳板 IP 落在哪个省跟上报企业无关, 用接口派生会漏掉没上报企业的省份。
 */

/** 省级行政区划代码 → 简称 */
export const CHINA_PROVINCE_MAP: Record<string, string> = {
  110000: "北京",
  120000: "天津",
  130000: "河北",
  140000: "山西",
  150000: "内蒙古",
  210000: "辽宁",
  220000: "吉林",
  230000: "黑龙江",
  310000: "上海",
  320000: "江苏",
  330000: "浙江",
  340000: "安徽",
  350000: "福建",
  360000: "江西",
  370000: "山东",
  410000: "河南",
  420000: "湖北",
  430000: "湖南",
  440000: "广东",
  450000: "广西",
  460000: "海南",
  500000: "重庆",
  510000: "四川",
  520000: "贵州",
  530000: "云南",
  540000: "西藏",
  610000: "陕西",
  620000: "甘肃",
  630000: "青海",
  640000: "宁夏",
  650000: "新疆",
  710000: "台湾",
  810000: "香港",
  820000: "澳门",
};

/** 省级行政区划代码 → 中文简称(未命中返回原值) */
export const getProvinceName = (code?: string | number | null): string => {
  if (code === undefined || code === null || code === "") return "";
  return CHINA_PROVINCE_MAP[String(code)] ?? String(code);
};

/**
 * 全量省级行政区下拉选项(34 项, 顺序同 CHINA_PROVINCE_MAP)
 *
 * 与 getReportProvinceOptions 的区别: 这个不看接口数据, 直接给全量表,
 * 适合「省份取值不受上报企业限制」的检索字段。
 */
export const PROVINCE_OPTIONS: { label: string; value: string }[] =
  Object.entries(CHINA_PROVINCE_MAP).map(([value, label]) => ({
    label,
    value,
  }));
