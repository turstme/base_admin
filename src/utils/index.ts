/**
 * 节流函数
 * @param fn 需要节流的函数
 * @param delay 节流间隔时间（毫秒）
 * @returns 节流后的函数
 */
export function throttle<T extends (...args: any[]) => any>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let lastTime = 0;
  let timer: ReturnType<typeof setTimeout> | null = null;
  return function (this: any, ...args: Parameters<T>) {
    const now = Date.now();
    const remaining = delay - (now - lastTime);
    if (remaining <= 0) {
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
      lastTime = now;
      fn.apply(this, args);
    } else if (!timer) {
      timer = setTimeout(() => {
        lastTime = Date.now();
        timer = null;
        fn.apply(this, args);
      }, remaining);
    }
  };
}

/**
 * Check if an element has a class
 * @param {HTMLElement} ele
 * @param {string} cls
 * @returns {boolean}
 */
export function hasClass(ele: HTMLElement, cls: string) {
  return !!ele.className.match(new RegExp("(\\s|^)" + cls + "(\\s|$)"));
}

/**
 * Add class to element
 * @param {HTMLElement} ele
 * @param {string} cls
 */
export function addClass(ele: HTMLElement, cls: string) {
  if (!hasClass(ele, cls)) ele.className += " " + cls;
}

/**
 * Remove class from element
 * @param {HTMLElement} ele
 * @param {string} cls
 */
export function removeClass(ele: HTMLElement, cls: string) {
  if (hasClass(ele, cls)) {
    const reg = new RegExp("(\\s|^)" + cls + "(\\s|$)");
    ele.className = ele.className.replace(reg, " ");
  }
}

/**
 * 判断是否是外部链接
 *
 * @param {string} path
 * @returns {Boolean}
 */
export function isExternal(path: string) {
  const isExternal = /^(https?:|http?:|mailto:|tel:)/.test(path);
  return isExternal;
}

//  名称过长显示省略号
export const handleNameTooLong = (name?: string, limit = 15) => {
  if (!name) return "";
  return name.length > limit ? name.slice(0, limit) + "..." : name;
};
export function sortArrayByProperty<T, K extends keyof T>(
  array: T[],
  property: K,
  order: "asc" | "desc"
): T[] {
  return array.sort((a, b) => {
    if (a[property] < b[property]) {
      return order === "asc" ? -1 : 1;
    }
    if (a[property] > b[property]) {
      return order === "asc" ? 1 : -1;
    }
    return 0;
  });
}

/**
 * 千分位格式化
 **/
export function thousandthFormat(num: number | string | null) {
  if (num === null) return "";
  num = num + "";
  const unitMatch = num.match(/[a-z|A-z|%]+/g);
  if (unitMatch) {
    const unit = unitMatch[0];
    const _num = num.replace(/[a-z|A-z|%]/g, "");
    let thousandthNum = "";
    if (_num.indexOf(".") > -1) {
      const decimal = _num.split(".")[1];
      thousandthNum =
        parseInt(_num)
          .toString()
          .replace(/(\d)(?=(\d{3})+$)/g, "$1,") +
        "." +
        decimal;
    } else {
      thousandthNum = _num.replace(/(\d)(?=(\d{3})+$)/g, "$1,");
    }
    return thousandthNum + unit;
  } else {
    if (num.indexOf(".") > -1) {
      const decimal = num.split(".")[1];
      return (
        parseInt(num)
          .toString()
          .replace(/(\d)(?=(\d{3})+$)/g, "$1,") +
        "." +
        decimal
      );
    } else {
      return num.replace(/(\d)(?=(\d{3})+$)/g, "$1,");
    }
  }
}
/**
 * 千分位格式化数字，并自动转换单位
 *  - 当 unit === 'MB' 时：先 1024 进制换算到 GB/TB/PB，再对数值套“万/亿”
 *  - 其它单位：保持原“个/万/亿”逻辑
 */
export function formatNumberWithUnit(
  num: number,
  unit: string = "个",
  fractionDigits: number = 2
): {
  num: string; // 已千分位 + 小数位
  unit: string; // 最终单位（可能带“万/亿”后缀）
  level: number; // 与 unit 对应的数量级
} {
  if (isNaN(num) || num == null) {
    return { num: "0", unit, level: 1 };
  }

  const isNegative = num < 0;
  let n = Math.abs(num);

  /* =============== 1. 内存单位特殊分支 =============== */
  if (unit === "MB") {
    // 1.1 先升到合适的 1024 进制单位
    const units = ["MB", "GB", "TB", "PB"] as const;
    const steps = [1, 1024, 1024 ** 2, 1024 ** 3];
    let idx = 0;
    while (idx < units.length - 1 && n >= steps[idx + 1]) idx++;
    n = n / steps[idx]; // 得到“多少 PB/TB/GB”
    const baseUnit = units[idx]; // GB/TB/PB
    const baseStep = steps[idx]; // 对应的阶数

    // 1.2 再对 n 做“万/亿”格式化
    let level = 1;
    let displayNum = n;
    let cnUnit = "";

    if (n >= 1e8) {
      displayNum = n / 1e8;
      cnUnit = "亿";
      level = 1e8;
    } else if (n >= 1e4) {
      displayNum = n / 1e4;
      cnUnit = "万";
      level = 1e4;
    } else {
      level = 1;
    }

    const formatted = displayNum.toLocaleString("en-US", {
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
    });

    return {
      num: `${isNegative ? "-" : ""}${formatted}`,
      unit: cnUnit + baseUnit, // 例如 “万GB” / “亿TB”
      level: baseStep * level, // 原始值 ÷ level 即得到 formatted
    };
  }

  /* =============== 2. 原“个/万/亿”分支 =============== */
  let level = 1;
  let displayNum = n;
  let displayUnit = "";

  if (n >= 1e8) {
    displayNum = n / 1e8;
    displayUnit = "亿";
    level = 1e8;
  } else if (n >= 1e4) {
    displayNum = n / 1e4;
    displayUnit = "万";
    level = 1e4;
  }

  const formatted = displayNum.toLocaleString("en-US", {
    minimumFractionDigits: displayUnit ? fractionDigits : 0,
    maximumFractionDigits: displayUnit ? fractionDigits : 0,
  });

  return {
    num: `${isNegative ? "-" : ""}${formatted}`,
    unit: displayUnit + unit,
    level,
  };
}

/**
 * 对数组多字段进行数量级换算
 * @param data 原始数据数组
 * @param fields 需要格式化的字段名数组
 * @returns 包含格式化后数组和单位的对象
 */
interface FormattedResult<T> {
  arr: Array<T & { date?: string }>;
  unit: string;
  level: number;
}
export function formatWithQuantityUnits<T extends Record<string, any>>(
  data: T[],
  fields: (keyof T)[],
  unitSource?: string
): FormattedResult<T> {
  if (!data || !data.length)
    return {
      arr: [],
      unit: "",
      level: 1,
    };
  // 找出所有字段中的最小值
  const minValues: Partial<Record<keyof T, number>> = {};

  fields.forEach((field) => {
    const values = data.map((item) => Number(item[field])); // ✅ 忽略 0 和负数

    minValues[field] = values.length
      ? Math.min(...values.filter((v) => v > 0))
      : 0;
  });

  // 找出所有字段中的最小值中的最小值，作为基准, 排除 -0 取最小值
  const globalMin = Math.min(
    ...((Object.values(minValues).filter((v: any) => v > 0).length
      ? Object.values(minValues).filter((v: any) => v > 0)
      : [0]) as number[])
  );

  // 确定数量级单位
  const { unit, level } = formatNumberWithUnit(globalMin, unitSource ?? "");

  // 格式化数据
  const formattedData = data.map((item): T & { date?: string } => {
    // 创建新对象，避免修改原始数据
    const formattedItem = { ...item } as T & { date?: string };

    fields.forEach((field) => {
      const value = Number(item[field]) / level;
      // 处理小数位数，最多保留2位小数
      formattedItem[field] = Number.isInteger(value)
        ? value
        : (Number(value.toFixed(2)) as any); // 需要类型断言，因为 toFixed 返回字符串
    });

    return formattedItem;
  });

  return {
    arr: formattedData,
    unit,
    level,
  };
}

// 翻译违规类别
type BadInformationMap = {
  1: "涉政治类";
  2: "涉暴恐类";
  3: "涉诈骗类";
  4: "涉色情类";
  5: "涉赌博类";
  6: "涉违禁品类";
  7: "涉游行上访类";
  8: "涉特定组织类";
  999: "其他";
};

let badInformationMap: BadInformationMap = {
  1: "涉政治类",
  2: "涉暴恐类",
  3: "涉诈骗类",
  4: "涉色情类",
  5: "涉赌博类",
  6: "涉违禁品类",
  7: "涉游行上访类",
  8: "涉特定组织类",
  999: "其他",
};
export function getBadInformation(val: keyof BadInformationMap) {
  return badInformationMap[val];
}

/**
 * 获取从指定天数前到今天的时间范围
 * @param {number} daysAgo - 天数，表示多少天之前
 * @param {string} [format="YYYY-MM-DD"] - 日期格式，支持 YYYY-MM-DD、YYYY-MM-DD HH、YYYY-MM-DD HH:mm、YYYY-MM-DD HH:mm:ss
 * @returns {[string, string]} - 返回时间范围的起始日期和结束日期
 */
export function getDateRange(daysAgo: number, format: string = "YYYY-MM-DD") {
  const today = new Date();

  const startDate = new Date(today);
  startDate.setDate(today.getDate() - daysAgo);

  const formatDate = (date: Date, endOfDay: boolean = false) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    if (format.includes("HH:mm:ss")) {
      const hours = String(endOfDay ? 23 : 0).padStart(2, "0");
      const minutes = String(endOfDay ? 59 : 0).padStart(2, "0");
      const seconds = String(endOfDay ? 59 : 0).padStart(2, "0");
      return format
        .replace("YYYY", String(year))
        .replace("MM", month)
        .replace("DD", day)
        .replace("HH", hours)
        .replace("mm", minutes)
        .replace("ss", seconds);
    } else if (format.includes("HH:mm")) {
      const hours = String(endOfDay ? 23 : 0).padStart(2, "0");
      const minutes = String(endOfDay ? 59 : 0).padStart(2, "0");
      return format
        .replace("YYYY", String(year))
        .replace("MM", month)
        .replace("DD", day)
        .replace("HH", hours)
        .replace("mm", minutes);
    } else if (format.includes("HH")) {
      const hours = String(endOfDay ? 23 : 0).padStart(2, "0");
      return format
        .replace("YYYY", String(year))
        .replace("MM", month)
        .replace("DD", day)
        .replace("HH", hours);
    } else {
      return `${year}-${month}-${day}`;
    }
  };

  const formattedStart = formatDate(startDate, false);
  const formattedEnd = formatDate(today, true);

  return [formattedStart, formattedEnd];
}

// 字符串毫秒转yyyy-MM-dd HH:mm:ss
export function formatMillisecondsToUTCDateTime(timestamp: string) {
  // 创建一个新的Date对象，传入毫秒时间戳
  const date = new Date(+timestamp);

  // 获取年、月、日、小时、分钟和秒
  const year = date.getFullYear();
  const month = date.getMonth() + 1; // getMonth()返回的月份是从0开始的
  const day = date.getDate();
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const seconds = date.getSeconds();

  // 格式化日期字符串
  const formattedDate = `${year}-${month.toString().padStart(2, "0")}-${day.toString().padStart(2, "0")} ${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;

  return formattedDate;
}
// 字符串秒级时间戳转 yyyy-MM-dd HH:mm:ss
export function formatSecondsToUTCDateTime(timestamp: string | number) {
  // 秒级转毫秒级
  const milliseconds = +timestamp * 1000;

  // 创建一个新的Date对象
  const date = new Date(milliseconds);

  // 获取年、月、日、小时、分钟和秒
  const year = date.getFullYear();
  const month = date.getMonth() + 1; // getMonth()返回的月份是从0开始的
  const day = date.getDate();
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const seconds = date.getSeconds();

  // 格式化日期字符串
  const formattedDate = `${year}-${month.toString().padStart(2, "0")}-${day.toString().padStart(2, "0")} ${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;

  return formattedDate;
}

// 趋势图数据转换

// 爬虫趋势图源数据
export interface SourceCrawingTrendData {
  date: string;
  textCount: string;
  imageCount: string;
  audioCount: string;
  videoCount: string;
}

// 检查趋势图源数据
export interface SourceIllegalCheckTrendData {
  time: string;
  totalCount: string;
  checkCount: string;
  unCheckCount: string;
}

// 违规趋势源数据
export interface SourceIllegalTrendData {
  time: string;
  list: Array<{ name: string; count: string }>;
}

// 目的趋势图数据
export interface TargetTrendData {
  dates: string[];
  list: { label: string; val: number[] }[];
}

// 检查趋势图转换
export const illegalCheckTrendDataFormat = (
  data: SourceIllegalCheckTrendData[],
  map: Map<string, string>
): TargetTrendData => {
  const dates = data.map((item) => item.time);

  // 初始化结果数组
  const result: TargetTrendData[] = [];

  // 遍历每个指标映射
  map.forEach((label, key) => {
    const values: number[] = [];

    // 填充每个时间点的值
    dates.forEach((date) => {
      const found = data.find((item) => item.time === date);
      const value = found
        ? parseInt(found[key as keyof SourceIllegalCheckTrendData] || "0", 10)
        : 0;
      values.push(isNaN(value) ? 0 : value);
    });

    // 添加到结果数组
    result.push({
      dates, // 共享相同的时间轴
      list: [{ label, val: values }],
    });
  });

  const mergedResult: TargetTrendData = {
    dates,
    list: Array.from(map, ([key, label]) => {
      const values: number[] = [];
      dates.forEach((date) => {
        const found = data.find((item) => item.time === date);
        const value = found
          ? parseInt(found[key as keyof SourceIllegalCheckTrendData] || "0", 10)
          : 0;
        values.push(isNaN(value) ? 0 : value);
      });
      return { label, val: values };
    }),
  };

  return mergedResult; // 返回合并后的单一对象数组
};

// 违规趋势图转换
export const illegalTrendDataFormat = (
  data: SourceIllegalTrendData[]
): TargetTrendData => {
  // 提取所有时间点并去重排序
  const dates = Array.from(new Set(data.map((item) => item.time)));

  // 收集所有可能的名称（用于生成标签）
  const allNames = Array.from(
    new Set(data.flatMap((item) => item.list.map((subItem) => subItem.name)))
  );

  // 初始化结果列表
  const resultList = allNames.map((name) => ({
    label: name,
    val: dates.map((date) => {
      // 查找当前时间点和名称对应的 count
      const found = data
        .find((item) => item.time === date)
        ?.list.find((subItem) => subItem.name === name);
      return found ? parseInt(found.count, 10) : 0; // 转换为数字，未找到则返回 0
    }),
  }));

  // 返回转换后的结果
  return {
    dates,
    list: resultList,
  };
};

// 爬虫趋势图转换
export const CrawingTrendDataFormat = (
  data: SourceCrawingTrendData[],
  map: Map<string, string>
): TargetTrendData => {
  const dates = data.map((item) => item.date);

  // 初始化结果数组
  const result: TargetTrendData[] = [];

  // 遍历每个指标映射
  map.forEach((label, key) => {
    const values: number[] = [];

    // 填充每个时间点的值
    dates.forEach((date) => {
      const found = data.find((item) => item.date === date);
      const value = found
        ? parseInt(found[key as keyof SourceCrawingTrendData] || "0", 10)
        : 0;
      values.push(isNaN(value) ? 0 : value);
    });

    // 添加到结果数组
    result.push({
      dates, // 共享相同的时间轴
      list: [{ label, val: values }],
    });
  });

  const mergedResult: TargetTrendData = {
    dates,
    list: Array.from(map, ([key, label]) => {
      const values: number[] = [];
      dates.forEach((date) => {
        const found = data.find((item) => item.date === date);
        const value = found
          ? parseInt(found[key as keyof SourceCrawingTrendData] || "0", 10)
          : 0;
        values.push(isNaN(value) ? 0 : value);
      });
      return { label, val: values };
    }),
  };

  return mergedResult; // 返回合并后的单一对象数组
};

/**
 * 下载
 *
 */
export const downloadByHelfAndName = (helf: any, name: string) => {
  const link = document.createElement("a"); //创建一个a标签
  link.style.display = "none";

  link.href = helf;

  //将后端返回的数据通过blob转换为一个地址
  //设置下载下来后文件的名字以及文件格式
  link.setAttribute("download", name);
  document.body.appendChild(link);
  link.click();
  // TODO:影响性能,但是解决多次下载url注销问题
  // URL.revokeObjectURL(link.href);
  document.body.removeChild(link);
};

/**
 * 从 Content-Disposition 响应头里取文件名
 *
 * 优先取 RFC 5987 的 `filename*=UTF-8''%E4%B8%AD%E6%96%87.xlsx`(可带中文),
 * 回退到 `filename="xxx.xlsx"`。后端返回什么名字/后缀就用什么, 前端不再改写。
 *
 * @param disposition - 响应头 content-disposition
 * @returns 解码后的文件名, 解析不到返回空串
 */
export const parseFileNameFromDisposition = (
  disposition?: string | null
): string => {
  if (!disposition) return "";

  const decode = (value: string) => {
    try {
      return decodeURIComponent(value);
    } catch {
      return value;
    }
  };

  const encoded = /filename\*=\s*([^;]+)/i.exec(disposition);
  if (encoded?.[1]) {
    // 形如 UTF-8''%E6%B5%81...xlsx, 去掉编码声明只留文件名
    return decode(encoded[1].trim().replace(/^[\w-]+''/, ""));
  }

  const plain = /filename=\s*("([^"]*)"|[^;]+)/i.exec(disposition);
  if (plain) {
    return decode((plain[2] ?? plain[1] ?? "").trim());
  }
  return "";
};

/**
 * 数组结构转换工具 - 支持扁平数组与树形结构互转
 *
 * @param data - 要转换的数组数据
 * @param options - 配置选项
 * @param options.id - ID字段名，默认为 'id'
 * @param options.parentId - 父级ID字段名，默认为 'parentId'
 * @param options.children - 子级字段名，默认为 'children'
 * @param options.hasChildren - 是否有子节点标记字段名，默认为 'hasChildren'
 * @param options.forward - 转换方向，true为扁平→树形（默认），false为树形→扁平
 * @returns 转换后的数组
 *
 * @example
 * // 扁平数组转树形
 * const flatArray = [
 *   { id: 1, name: 'Node 1', parentId: null },
 *   { id: 2, name: 'Node 1.1', parentId: 1 },
 *   { id: 3, name: 'Node 2', parentId: null }
 * ];
 * const tree = convertArray(flatArray); // 自动转换为树形结构
 *
 * @example
 * // 树形结构转扁平数组
 * const treeArray = [
 *   { id: 1, name: 'Node 1', children: [{ id: 2, name: 'Node 1.1' }] }
 * ];
 * const flat = convertArray(treeArray, { forward: false });
 */
import { TimeRangeType } from "@/enums/TimeRangeType";

const formatDate = (date: Date): string => {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

export function calculateTimeRange(type: TimeRangeType): {
  startTime: string;
  endTime: string;
} {
  const now = new Date();
  const endTime = formatDate(now);
  let startTime = "2026-01-01";

  switch (type) {
    case TimeRangeType.HALF_YEAR:
      startTime = formatDate(
        new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000)
      );
      break;
    case TimeRangeType.THREE_MONTH:
      startTime = formatDate(
        new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000)
      );
      break;
    case TimeRangeType.MONTH:
      startTime = formatDate(
        new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
      );
      break;
    case TimeRangeType.WEEK:
      startTime = formatDate(new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000));
      break;
    case TimeRangeType.TODAY:
      startTime = formatDate(
        new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0)
      );
      break;
  }

  return { startTime, endTime };
}

export function getTimeRangeType(
  startTime: string,
  endTime: string
): TimeRangeType {
  const now = new Date();
  const endDate = new Date(endTime);
  const startDate = new Date(startTime);

  const diffMs = endDate.getTime() - startDate.getTime();
  const diffDays = Math.floor(diffMs / (24 * 60 * 60 * 1000));

  const todayStart = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    0,
    0,
    0
  );
  const isToday =
    startDate.getTime() >= todayStart.getTime() &&
    endDate.getTime() <= now.getTime() + 60000;

  if (isToday && diffDays <= 1) return TimeRangeType.TODAY;
  if (diffDays <= 7) return TimeRangeType.WEEK;
  if (diffDays <= 30) return TimeRangeType.MONTH;
  if (diffDays <= 90) return TimeRangeType.THREE_MONTH;
  if (diffDays <= 180) return TimeRangeType.HALF_YEAR;

  return TimeRangeType.ALL;
}

export function convertArray(
  data: any[],
  options?: {
    id?: string;
    parentId?: string;
    children?: string;
    hasChildren?: string;
    forward?: boolean;
  }
): any[] {
  // 正确解构并设置默认值（即使options只传部分字段也能工作）
  const {
    id = "id",
    parentId = "parentId",
    children = "children",
    hasChildren = "hasChildren",
    forward = true,
  } = options || {}; // 防止options为null/undefined

  // ========== 扁平数组 → 树形结构 ==========
  if (forward) {
    if (!Array.isArray(data) || data.length === 0) {
      return [];
    }

    const nodeMap = new Map<any, any>();
    const tree: any[] = [];

    // 第一次遍历：创建节点映射
    data.forEach((item) => {
      nodeMap.set(item[id], { ...item });
    });

    // 第二次遍历：构建树结构
    data.forEach((item) => {
      const currentNode = nodeMap.get(item[id]);
      const parentIdValue = item[parentId];

      // 判断是否为根节点（无父节点或父节点不存在）
      if (
        parentIdValue === null ||
        parentIdValue === undefined ||
        !nodeMap.has(parentIdValue)
      ) {
        tree.push(currentNode);
      } else {
        // 作为子节点添加到父节点
        const parentNode = nodeMap.get(parentIdValue);
        if (!parentNode[children]) {
          parentNode[children] = [];
        }
        parentNode[children].push(currentNode);
      }
    });

    // 标记 hasChildren 并清理空 children
    const markHasChildren = (nodes: any[]) => {
      if (!Array.isArray(nodes)) return;

      nodes.forEach((node) => {
        if (node[children] && node[children].length > 0) {
          // node[hasChildren] = true;
          markHasChildren(node[children]);
        } else {
          // node[hasChildren] = false;
          // 删除空的children字段，保持树结构整洁
          if (node[children] && node[children].length === 0) {
            // eslint-disable-next-line @typescript-eslint/no-dynamic-delete
            delete node[children];
          }
        }
      });
    };

    markHasChildren(tree);
    return tree;
  }

  // ========== 树形结构 → 扁平数组 ==========
  else {
    if (!Array.isArray(data) || data.length === 0) {
      return [];
    }

    const flatArray: any[] = [];

    const flatten = (nodes: any[], parentIdValue: any = null) => {
      if (!Array.isArray(nodes)) return;

      nodes.forEach((node) => {
        const flatNode = { ...node };

        // 删除树形结构字段
        // eslint-disable-next-line @typescript-eslint/no-dynamic-delete
        delete flatNode[children];
        // eslint-disable-next-line @typescript-eslint/no-dynamic-delete
        delete flatNode[hasChildren];

        // 添加父级ID字段（根节点的parentId为null/undefined）
        if (parentIdValue !== null && parentIdValue !== undefined) {
          flatNode[parentId] = parentIdValue;
        } else {
          flatNode[parentId] = null; // 或 undefined，根据你的业务需求
        }

        flatArray.push(flatNode);

        // 递归处理子节点
        if (node[children] && Array.isArray(node[children])) {
          flatten(node[children], node[id]);
        }
      });
    };

    flatten(data);
    return flatArray;
  }
}
