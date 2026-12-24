/**
 * ============================================================
 * 策略查询 —— 代码表发布指令的「代码表明细」分组与列推导
 * ------------------------------------------------------------
 * 对齐参考项目 `constant/codeListCategory.ts` 的展示口径, 但字段来源按本项目
 * 后端接口（POST /api/policy/query, type=codelist）调整:
 *
 * 参考项目的 codeList 是「分类 code → 条目数组」的对象,
 * 本项目后端把代码表明细平铺在行的 `rules` 数组里, 每个条目字段为:
 *   seq（序号） / codeCat（分类 code） / codeCatName（分类中文名）
 *   codeId（代码 ID） / mc（名称） / parentId（父类 ID, 服务内容用）
 *   bz（备注） / sfyx（是否有效, 1=有效/0=停用） / sfyxText（后端已给的中文）
 * 因此这里按 codeCat 重新分组, 分类顺序与导入模板的 27 个 Sheet 一致,
 * 字典外的分类使用后端给的 codeCatName 兜底追加, 不把数据藏起来。
 * ============================================================
 */

/** 单条代码项(后端 rules 数组里的元素) */
export interface CodeListItem {
  codeId?: unknown;
  mc?: unknown;
  parentId?: unknown;
  fl?: unknown;
  bz?: unknown;
  sfyx?: unknown;
  seq?: unknown;
  codeCat?: unknown;
  codeCatName?: unknown;
  sfyxText?: unknown;
  [key: string]: unknown;
}

/** 代码表分类(code → 中文名), 与导入模板 Sheet 一一对应 */
export const CODE_LIST_CATEGORIES: { key: string; label: string }[] = [
  { key: "jrfs", label: "接入方式" },
  { key: "dwsx", label: "单位属性" },
  { key: "zjlx", label: "证件类型" },
  { key: "jfxz", label: "机房性质" },
  { key: "dllx", label: "代理类型" },
  { key: "fwnr", label: "服务内容" },
  { key: "gzlx", label: "监测规则类型" },
  { key: "wfwgqk", label: "违法违规情况" },
  { key: "djbasx", label: "登记备案属性情况" },
  { key: "yyfwlx", label: "应用服务类型" },
  { key: "yycxylx", label: "应用层协议类型" },
  { key: "ywxylx", label: "业务协议类型" },
  { key: "ywlx", label: "业务类型" },
  { key: "sfid", label: "省份ID" },
  { key: "zlsybmhfw", label: "指令使用编码号范围" },
  { key: "zlly", label: "指令来源" },
  { key: "sshyfl", label: "所属行业分类" },
  { key: "wllx", label: "网络类型" },
  { key: "wjlx", label: "文件类型" },
  { key: "clwsjaqfxlx", label: "车联网数据安全风险类型" },
  { key: "clwsjfl", label: "车联网数据分类" },
  { key: "clwsjfj", label: "车联网数据分级" },
  { key: "clwsjgz", label: "车联网数据规则" },
  { key: "clwaqsj", label: "车联网安全事件" },
  { key: "yhsxdm", label: "用户属性代码" },
  { key: "csbhdm", label: "厂商编号代码" },
  { key: "llsyzdm", label: "流量使用者代码" },
];

/** 分类 code → 中文名 */
export const CODE_LIST_CATEGORY_MAP: Record<string, string> =
  Object.fromEntries(
    CODE_LIST_CATEGORIES.map(({ key, label }) => [key, label])
  );

/** 一个分类下的代码项 */
export interface CodeListCategoryGroup {
  key: string;
  label: string;
  items: CodeListItem[];
}

/** 后端条目字段可能超出声明, 统一按普通对象取值 */
export const getCodeItemValue = (item: CodeListItem, key: string): unknown =>
  (item as Record<string, unknown>)[key];

const text = (v: unknown): string =>
  v === null || v === undefined ? "" : String(v).trim();

/** 条目排序键: 优先按后端 seq 升序, 无 seq 保持返回顺序 */
const seqOf = (item: CodeListItem, index: number): number => {
  const n = Number(getCodeItemValue(item, "seq"));
  return Number.isFinite(n) ? n : index;
};

/**
 * 行的 rules(代码项数组) → 按分类分组的代码表
 *
 * - 分类顺序按模板 Sheet 顺序, 字典里没有的分类按后端 codeCatName / code 兜底追加;
 * - 分类下没有条目(或非数组)的直接跳过, 页面不展示空分类。
 */
export const groupCodeListItems = (
  rules?: unknown
): CodeListCategoryGroup[] => {
  if (!Array.isArray(rules)) return [];

  const buckets = new Map<string, { label: string; items: CodeListItem[] }>();
  rules.forEach((raw) => {
    if (!raw || typeof raw !== "object") return;
    const item = raw as CodeListItem;
    const key = text(getCodeItemValue(item, "codeCat"));
    if (!key) return;
    let bucket = buckets.get(key);
    if (!bucket) {
      bucket = {
        label:
          text(getCodeItemValue(item, "codeCatName")) ||
          CODE_LIST_CATEGORY_MAP[key] ||
          key,
        items: [],
      };
      buckets.set(key, bucket);
    }
    bucket.items.push(item);
  });

  const sortedItems = (items: CodeListItem[]) =>
    items
      .map((item, index) => ({ item, index }))
      .sort((a, b) => seqOf(a.item, a.index) - seqOf(b.item, b.index))
      .map((x) => x.item);

  const groups: CodeListCategoryGroup[] = [];
  const used = new Set<string>();
  CODE_LIST_CATEGORIES.forEach(({ key, label }) => {
    const bucket = buckets.get(key);
    if (!bucket || !bucket.items.length) return;
    used.add(key);
    groups.push({
      key,
      label: bucket.label || label,
      items: sortedItems(bucket.items),
    });
  });
  buckets.forEach((bucket, key) => {
    if (used.has(key) || !bucket.items.length) return;
    groups.push({
      key,
      label: bucket.label || key,
      items: sortedItems(bucket.items),
    });
  });
  return groups;
};

/**
 * 条目字段的中文名与列宽
 *
 * 字段口径取自《中国移动IDCISP信息安全管理系统接口规范》:
 * - 表 9-2-2「除服务内容外的代码表数据格式」: id(代码) / mc(名称) / bz(备注) / sfyx(是否有效)
 * - 表 9-2-3「服务内容代码表数据格式」: 在 mc 之后多一个 fl(父类ID)
 *
 * 后端把分类/序号等元字段也平铺在同一条目里（codeCat / codeCatName / seq /
 * commandId / sfyxText）, 这些不是代码表业务列, 不展示。
 */
const CODE_ITEM_FIELD_META: Record<
  string,
  { label: string; width?: number; mono?: boolean }
> = {
  codeId: { label: "ID", width: 76, mono: true },
  mc: { label: "名称(mc)" },
  parentId: { label: "父类ID(fl)", width: 96, mono: true },
  fl: { label: "父类ID(fl)", width: 96, mono: true },
  bz: { label: "备注", width: 220 },
  sfyx: { label: "是否有效", width: 96 },
};

/** 公共字段(表 9-2-2), 顺序即列顺序 */
const CODE_ITEM_BASE_FIELDS = ["codeId", "mc", "bz", "sfyx"];

/** 服务内容分类 code */
const CODE_ITEM_FL_CATEGORY = "fwnr";

/** 父类ID 在规范里叫 fl, 本项目后端字段为 parentId, 两种都兼容 */
const CODE_ITEM_FL_KEYS = ["parentId", "fl"];

/** 后端条目上带的元字段, 不作为代码表列展示 */
const CODE_ITEM_META_KEYS = new Set([
  "seq",
  "codeCat",
  "codeCatName",
  "commandId",
  "sfyxText",
]);

/** 一个分类表格的列定义 */
export interface CodeItemColumn {
  key: string;
  label: string;
  /** 等宽字体(编码类字段) */
  mono: boolean;
  /** 固定列宽(px); 不设置表示自适应剩余空间 */
  width?: number;
}

const hasFieldValue = (list: CodeListItem[], key: string): boolean =>
  list.some((item) => {
    const value = getCodeItemValue(item, key);
    return value !== null && value !== undefined && value !== "";
  });

/**
 * 推导一个代码表的表格列
 *
 * 列固定按规范给(所有代码表一致), 只有服务内容在「名称」后插入「父类ID(fl)」;
 * 后端若多返回了规范以外的业务字段(且确有值)才追加到最后, 元字段一律忽略。
 */
export const codeItemColumns = (
  categoryKey: string,
  items?: CodeListItem[] | null
): CodeItemColumn[] => {
  const list = items || [];
  const fields = [...CODE_ITEM_BASE_FIELDS];
  if (categoryKey === CODE_ITEM_FL_CATEGORY) {
    const flKey =
      CODE_ITEM_FL_KEYS.find((key) => hasFieldValue(list, key)) ||
      CODE_ITEM_FL_KEYS[0];
    fields.splice(2, 0, flKey);
  }

  const extraKeys = new Set<string>();
  list.forEach((item) => {
    Object.entries(item || {}).forEach(([key, value]) => {
      if (value === null || value === undefined || value === "") return;
      if (CODE_ITEM_META_KEYS.has(key)) return;
      const known =
        CODE_ITEM_BASE_FIELDS.includes(key) || CODE_ITEM_FL_KEYS.includes(key);
      if (!known) extraKeys.add(key);
    });
  });

  return [...fields, ...extraKeys].map((key) => {
    const meta = CODE_ITEM_FIELD_META[key];
    return {
      key,
      label: meta?.label || key,
      width: meta ? meta.width : 120,
      mono:
        !!meta?.mono ||
        (!meta &&
          list.length > 0 &&
          list.every(
            (item) => typeof getCodeItemValue(item, key) === "number"
          )),
    };
  });
};

/** 条目是否停用(sfyx 非 1 视为停用) */
export const isCodeItemDisabled = (item: CodeListItem): boolean =>
  String(getCodeItemValue(item, "sfyx") ?? "1") !== "1";

/** 代码项总数(所有分类的条目数之和) */
export const countCodeListItems = (
  groups?: CodeListCategoryGroup[] | null
): number =>
  (groups || []).reduce((total, group) => total + group.items.length, 0);

/** 单个条目的展示文案: 「1 示例名称」, 停用条目追加「（停用）」 */
export const formatCodeListItem = (item: CodeListItem): string => {
  const code = text(getCodeItemValue(item, "codeId"));
  const name = text(getCodeItemValue(item, "mc"));
  const value = [code, name].filter(Boolean).join(" ");
  if (!value) return "";
  return isCodeItemDisabled(item) ? `${value}（停用）` : value;
};

/** 分类内条目拼成一行展示文本 */
export const formatCodeListEntries = (items?: CodeListItem[] | null): string =>
  (items || []).map(formatCodeListItem).filter(Boolean).join("；");

/** 行上「代码表」派生信息: 分类分组 / 分类中文名 / 分类数 / 代码项数 */
export interface CodeListRowMeta {
  categories: CodeListCategoryGroup[];
  codeCategories: string;
  categoryCount: number;
  codeItemCount: number;
}

/** 从行数据(rules 里的代码项)推导代码表展示所需的派生字段 */
export const toCodeListMeta = (
  row: Record<string, unknown>
): CodeListRowMeta => {
  const categories = groupCodeListItems(row.rules);
  const counted = countCodeListItems(categories);
  const fallbackCount = Number(row.codeCnt);
  return {
    categories,
    codeCategories: categories.map((group) => group.label).join("、"),
    categoryCount: categories.length || Number(row.catCnt) || 0,
    codeItemCount:
      categories.length > 0
        ? counted
        : Number.isFinite(fallbackCount)
          ? fallbackCount
          : 0,
  };
};
