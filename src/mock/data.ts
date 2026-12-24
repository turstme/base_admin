/**
 * 全量 Mock 数据工厂
 *
 * 所有示例数据均使用 RFC 5737 文档专用网段与 example.com 域名，
 * 不含任何真实生产数据或内部环境信息。
 */
import { STRATEGIES, type StrategySpec } from "@/views/strategy-query/spec";
import { LOCAL_ENTERPRISE_OPTIONS } from "@/api/command-management/enterprises";
import type { SystemInfo } from "@/api/system";

export const DEMO_DEVICE_IPS = [
  "192.0.2.10",
  "192.0.2.11",
  "192.0.2.12",
  "192.0.2.21",
  "192.0.2.22",
  "198.51.100.30",
];

export const DEMO_IDC_IDS = [
  "A1.B1-DEMO01",
  "A1.B1-DEMO02",
  "A2.B1-DEMO03",
  "A2.B2-DEMO04",
];

export const DEMO_DOMAINS = [
  "demo-a.example.com",
  "demo-b.example.com",
  "portal.example.org",
  "static.example.net",
];

export const DEMO_URLS = [
  "https://demo-a.example.com/index.html",
  "https://demo-b.example.com/api/info",
  "https://portal.example.org/docs/guide",
];

export const DEMO_STATUSES = ["2", "2", "2", "3", "1", "4"];

export const DEMO_SYSTEM_INFO: SystemInfo = {
  appName: "运维管理平台",
  specVersion: "3.2",
  cuEnabled: true,
  grafanaUrl: "/grafana/",
  grafanaName: "监控面板",
  devices: DEMO_DEVICE_IPS.map((ip, idx) => ({
    code: `DEV-${String(idx + 1).padStart(3, "0")}`,
    ip,
  })),
};

/** 浏览器端 UTF-8 → Base64，用于示例报文中需要 base64 的字段 */
export function toBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

/** 确定性伪随机：相同种子始终得到相同输出，避免页面刷新后数据跳变 */
export function seeded(seed: number): () => number {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

export function pick<T>(list: readonly T[], index: number): T {
  return list[Math.abs(index) % list.length];
}

export function formatTime(offsetMinutes: number): string {
  const d = new Date(Date.now() + offsetMinutes * 60_000);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

export function makeCommandId(index: number): number {
  return 2026110100000 + index * 137;
}

export function makeBatchNo(index: number): string {
  return `B20261101${String(index + 1).padStart(3, "0")}`;
}

/** 生成各类型指令列表行，字段与后端实体保持一致 */
export function makeCommandRow(type: string, index: number): Record<string, unknown> {
  const rand = seeded(index * 31 + type.length * 17);
  const id = makeCommandId(index + 1);
  const enterprise = pick(DEMO_IDC_IDS, index);
  const province = pick(LOCAL_ENTERPRISE_OPTIONS, index).provinceId;
  const status = pick(DEMO_STATUSES, index);
  const deviceStatus = `${DEMO_DEVICE_IPS[index % 3]}=${status},${DEMO_DEVICE_IPS[(index % 3) + 3]}=${pick(DEMO_STATUSES, index + 2)}`;
  const created = -240 + index * 3;

  const row: Record<string, unknown> = {
    commandId: id,
    version: "3.2",
    provinceId: Number(province),
    source: 101,
    idcId: enterprise,
    houseIds: [88001 + (index % 5)],
    operationType: 0,
    cmdStatus: deviceStatus,
    batchNo: makeBatchNo(Math.floor(index / 6)),
    createTime: formatTime(created),
    updateTime: formatTime(created + 5),
    dispatchTime: formatTime(created + 2),
    timeStamp: formatTime(created + 1),
  };

  switch (type) {
    case "nofilter":
      Object.assign(row, {
        type: index % 2 === 0 ? 1 : 2,
        contents:
          index % 2 === 0
            ? pick(DEMO_DOMAINS, index)
            : `192.0.2.${100 + (index % 50)}`,
        level: "0100",
        ruleSummary: pick(DEMO_DOMAINS, index),
      });
      break;
    case "blacklist": {
      const items = Array.from({ length: 2 + (index % 2) }, (_, k) => ({
        type: (index + k) % 2 === 0 ? 1 : 2,
        contents:
          (index + k) % 2 === 0
            ? pick(DEMO_DOMAINS, index + k)
            : `198.51.100.${10 + index + k}`,
        level: "0010",
        reason: "示例黑名单原因",
      }));
      Object.assign(row, {
        listJson: JSON.stringify(items),
        listSummary: items.map((i) => i.contents).join("、"),
      });
      break;
    }
    case "baseinfo": {
      const houses = Array.from({ length: 1 + (index % 2) }, (_, k) => ({
        houseId: 88001 + k,
        houseName: `示例机房${String.fromCharCode(65 + k)}`,
        ipSegs: [
          {
            id: 1,
            startIp: `192.0.2.${1 + k * 20}`,
            endIp: `192.0.2.${19 + k * 20}`,
            type: 0,
          },
        ],
      }));
      Object.assign(row, {
        yysbs: "DEMO-ISP",
        houseJson: JSON.stringify(houses),
        houseSummary: `${houses.length}个机房/${houses.length}段IP`,
        houseId: houses[0].houseId,
        houseName: houses[0].houseName,
      });
      break;
    }
    case "domaincycle":
      Object.assign(row, {
        reportTime: pick([5, 10, 15, 30], index),
        houseId: 88001 + (index % 5),
      });
      break;
    default: {
      const rules =
        type === "collect"
          ? [
              {
                ruleType: 2,
                url: pick(DEMO_URLS, index),
                urlPositive: 1,
                domain: pick(DEMO_DOMAINS, index),
                domainPositive: 1,
                srcIp: { startIp: "192.0.2.1", endIp: "192.0.2.254" },
                srcIpPositive: 1,
                destPort: 443,
                destPortPositive: 1,
                protocolType: 1,
                protocolTypePositive: 1,
                device: deviceStatus,
              },
            ]
          : [
              {
                subtype: 1 + (index % 14),
                valueStart: pick(DEMO_DOMAINS, index),
                positive: 1,
              },
            ];
      Object.assign(row, {
        ruleJson: JSON.stringify(rules),
        ruleSummary: pick(DEMO_DOMAINS, index),
      });
    }
  }

  // 供详情/报文展示的 XML 文本
  row.rawXml = `<?xml version="1.0" encoding="UTF-8"?>\n<Command version="3.2" commandId="${id}" type="${type}">\n  <IdcId>${enterprise}</IdcId>\n  <TimeStamp>${row.timeStamp}</TimeStamp>\n</Command>`;
  return row;
}

/** 生成 7 类日志行 */
export function makeLogRow(type: string, index: number): Record<string, unknown> {
  const rand = seeded(index * 53 + type.length);
  const base = {
    logId: type === "audit" ? `AUD-${100000 + index}` : 900000 + index,
    version: "3.2",
    idcId: pick(DEMO_IDC_IDS, index),
    houseId: 88001 + (index % 5),
    day: Number(formatTime(-index).slice(0, 10).replace(/-/g, "")),
  };

  switch (type) {
    case "audit":
      return {
        ...base,
        logType: 1 + (index % 4),
        deviceType: 1 + (index % 3),
        deviceId: `DEV-${String((index % 6) + 1).padStart(3, "0")}`,
        userName: `operator${(index % 5) + 1}`,
        operateContent: "示例操作：策略查询 / 配置查看",
        operIp: `192.0.2.${10 + (index % 20)}`,
        ipAddress: pick(DEMO_DEVICE_IPS, index),
        fileName: "",
        fileType: 0,
        operateType: 1,
        operateTime: formatTime(-index * 4),
      };
    case "active-ip":
      return {
        ...base,
        provinceId: pick(LOCAL_ENTERPRISE_OPTIONS, index).provinceId,
        findDomainListDomain: pick(DEMO_DOMAINS, index),
        ip: `198.51.100.${10 + (index % 200)}`,
        ipdomain: `203.0.113.${10 + (index % 200)}`,
        port: pick([80, 443, 8080, 8443], index),
        trafficType: 1 + (index % 2),
        protocol: 6,
        applicationProtocol: 1,
        businessProtocol: 1,
        findIpListFirstTime: formatTime(-index * 3),
        findIpListLastTime: formatTime(-index),
        title: toBase64("示例活跃资源"),
        visitsCount: 100 + Math.floor(rand() * 9000),
      };
    case "active-url":
      return {
        ...base,
        provinceId: pick(LOCAL_ENTERPRISE_OPTIONS, index).provinceId,
        ip: `203.0.113.${10 + (index % 200)}`,
        url: toBase64(pick(DEMO_URLS, index)),
        trafficType: 1 + (index % 2),
        applicationProtocol: 1,
        referer: "",
        location: "",
        title: toBase64("示例页面标题"),
        content: toBase64("示例页面内容"),
        findIpListFirstTime: formatTime(-index * 3),
        findIpListLastTime: formatTime(-index),
        visitsCount: 50 + Math.floor(rand() * 3000),
      };
    case "filter":
      return {
        ...base,
        commandId: makeCommandId(index + 1),
        domainName: pick(DEMO_DOMAINS, index),
        srcIp: `192.0.2.${1 + (index % 200)}`,
        destIp: `198.51.100.${1 + (index % 200)}`,
        srcPort: 10000 + (index % 5000),
        destPort: pick([80, 443], index),
        protocol: 6,
        trafficType: 1 + (index % 2),
        provinceId: pick(LOCAL_ENTERPRISE_OPTIONS, index).provinceId,
        title: "示例监测标题",
        content: "示例监测内容摘要",
        gatherTime: formatTime(-index * 2),
        proxyType: 0,
        virusOs: 0,
      };
    case "access":
      return {
        ...base,
        commandId: makeCommandId(index + 1),
        domain: pick(DEMO_DOMAINS, index),
        url: pick(DEMO_URLS, index),
        srcIp: `192.0.2.${1 + (index % 200)}`,
        destIp: `198.51.100.${1 + (index % 200)}`,
        srcPort: 20000 + (index % 4000),
        destPort: 443,
        protocolType: 1,
        applicationProtocol: 1,
        businessProtocol: 1,
        accessTime: formatTime(-index * 2),
      };
    default:
      return {
        ...base,
        commandId: makeCommandId(index + 1),
        domain: pick(DEMO_DOMAINS, index),
        url: pick(DEMO_URLS, index),
        srcIp: `192.0.2.${1 + (index % 200)}`,
        destIp: `198.51.100.${1 + (index % 200)}`,
        srcPort: 10000 + (index % 5000),
        destPort: pick([80, 443, 8080], index),
        protocolType: 1,
        applicationProtocol: 1,
        businessProtocol: 1,
        trafficType: 1 + (index % 2),
        provinceId: pick(LOCAL_ENTERPRISE_OPTIONS, index).provinceId,
        timeStamp: formatTime(-index * 2),
        accessTime: formatTime(-index * 2),
        gatherTime: formatTime(-index * 2),
        title: "示例采集标题",
        content: "示例采集内容摘要",
        view: 100 + Math.floor(rand() * 5000),
        proxyType: 0,
        pcapList: `example-${index}.pcap`,
      };
  }
}

/** 生成流量文件台账行 */
export function makeFlowFileRecord(index: number): Record<string, unknown> {
  return {
    flowFileName: `demo-flow-${formatTime(-index * 60).slice(0, 10).replace(/-/g, "")}-${index + 1}.zip`,
    houseId: 88001 + (index % 5),
    dataType: String(1 + (index % 3)),
    reportDate: formatTime(-index * 60).slice(0, 10),
    commandId: makeCommandId(index + 1),
    provinceId: pick(LOCAL_ENTERPRISE_OPTIONS, index).provinceId,
    vendorId: 1 + (index % 3),
    deviceType: 1 + (index % 3),
    deviceId: `DEV-${String((index % 6) + 1).padStart(3, "0")}`,
    filePath: `/mock/flow/demo-flow-${index + 1}.zip`,
    insertTime: formatTime(-index * 60),
    day: Number(formatTime(-index * 60).slice(0, 10).replace(/-/g, "")),
  };
}

/** 生成活跃资源统计行 */
export function makeActiveResourceRow(
  view: "domain" | "ip" | "url",
  index: number
): Record<string, unknown> {
  const rand = seeded(index * 71 + view.length);
  return {
    domain:
      view === "domain"
        ? pick(DEMO_DOMAINS, index)
        : view === "ip"
          ? `198.51.100.${10 + (index % 200)}`
          : pick(DEMO_URLS, index),
    topDomain: view === "domain" ? "example.com" : undefined,
    ip: `203.0.113.${10 + (index % 200)}`,
    port: view === "ip" ? pick([80, 443, 8080], index) : undefined,
    trafficType: 1 + (index % 2),
    firstTime: formatTime(-index * 5),
    lastTime: formatTime(-index),
    title: `示例${view}资源`,
    houseId: 88001 + (index % 5),
    updateTime: formatTime(-index),
    visitsCount: 20 + Math.floor(rand() * 5000),
  };
}

/** 生成导入批次行 */
export function makeBatchRow(index: number): Record<string, unknown> {
  const created = -600 + index * 7;
  return {
    batchNo: makeBatchNo(index),
    cmdType: pick(
      ["collect", "monitor", "filter", "nofilter", "blacklist", "baseinfo"],
      index
    ),
    fileName: `demo-import-${index + 1}.csv`,
    total: 12 + (index % 40),
    cmdStatus: `${DEMO_DEVICE_IPS[index % 3]}=${pick(DEMO_STATUSES, index)}`,
    dispatchTime: formatTime(created + 2),
    refreshTime: formatTime(created + 10),
    failedCount: index % 7 === 0 ? 1 : 0,
    createTime: formatTime(created),
    updateTime: formatTime(created + 10),
  };
}

/**
 * 根据策略查询页签的 spec 定义生成 PolicyRow.values
 * 直接使用 STRATEGIES 的 cols / groups / fields，保证字段与页面完全对齐
 */
export function makePolicyValues(spec: StrategySpec, index: number): Record<string, unknown> {
  const rand = seeded(index * 97 + spec.no * 13);
  const keys = new Set<string>();
  spec.cols.forEach((c) => keys.add(c.k));
  spec.groups.forEach((g) => g.items.forEach((i) => keys.add(i.k)));
  spec.fields.forEach((f) => {
    keys.add(f.c);
    if (f.emit?.length === 2) {
      keys.add(f.emit[0]);
      keys.add(f.emit[1]);
    }
  });

  const values: Record<string, unknown> = {};
  keys.forEach((k) => {
    const low = k.toLowerCase();
    const label = spec.labels[k];
    if (label && Object.keys(label).length) {
      values[k] = pick(Object.keys(label), index);
    } else if (/ip/i.test(low) && !/script/i.test(low)) {
      values[k] = `192.0.2.${1 + ((index * 7 + k.length) % 240)}`;
    } else if (/port/i.test(low)) {
      values[k] = pick([80, 443, 8080, 8443], index);
    } else if (/domain/i.test(low)) {
      values[k] = pick(DEMO_DOMAINS, index + k.length);
    } else if (/url/i.test(low)) {
      values[k] = pick(DEMO_URLS, index + k.length);
    } else if (/time|date/i.test(low)) {
      values[k] = formatTime(-index * 3);
    } else if (/id$|code$|no$/i.test(low) && !/commandid/i.test(low)) {
      values[k] = 88001 + (index % 50);
    } else if (/count|num|total|view|rate/i.test(low)) {
      values[k] = 10 + Math.floor(rand() * 900);
    } else if (/name|title|content|reason|summary|owner/i.test(low)) {
      values[k] = `示例${k} ${index + 1}`;
    } else {
      values[k] = String(1 + ((index + k.length) % 5));
    }
  });

  values.commandId = String(makeCommandId(index + 1));
  values.version = "3.2";
  values.timeStamp = formatTime(-index * 3);
  return values;
}

/** 生成策略查询页签行 */
export function makePolicyRow(spec: StrategySpec, index: number): Record<string, unknown> {
  const status = pick(["2", "2", "2", "3", "4"], index);
  const devices = DEMO_DEVICE_IPS.slice(0, 3 + (index % 3)).map((ip, di) => {
    const st = di === index % 3 && status === "3" ? "3" : "2";
    return {
      code: `DEV-${String(di + 1).padStart(3, "0")}`,
      ip,
      status: st,
      statusText: st === "2" ? "生效中" : "下发失败",
      source: "db",
      failReason: st === "3" ? "示例：设备未应答" : "",
      operate: "下发",
    };
  });

  return {
    id: `${spec.key}-${index + 1}`,
    commandId: String(makeCommandId(index + 1)),
    status,
    statusText: status === "2" ? "生效中" : status === "3" ? "下发失败" : "已失效",
    statusSource: "db",
    notice: "",
    devices,
    rules: Array.from({ length: 2 + (index % 2) }, (_, ri) => ({
      subtype: String(1 + ((index + ri) % 14)),
      valueStart: pick(DEMO_DOMAINS, index + ri),
      positive: "1",
    })),
    values: makePolicyValues(spec, index),
  };
}

/** 生成策略统计结果 */
export function makePolicyStats(
  mode: "all" | "bydev",
  deviceIp?: string
): Record<string, unknown> {
  const rows = STRATEGIES.map((spec, i) => {
    const total = 18 + ((i * 13) % 60);
    const fail = i % 5 === 0 ? 2 : 0;
    const success = total - fail;
    return {
      key: spec.key,
      no: spec.no,
      name: spec.name,
      total,
      success,
      fail,
      rate: Number(((success / total) * 100).toFixed(2)),
      status: fail ? "部分成功" : "全部成功",
      applicable: true,
      notice: "",
    };
  });
  const total = rows.reduce((acc, r) => acc + r.total, 0);
  const success = rows.reduce((acc, r) => acc + r.success, 0);
  return {
    mode,
    deviceCode: mode === "bydev" ? "DEV-MOCK" : undefined,
    deviceIp,
    source: "db",
    total,
    success,
    fail: total - success,
    rate: Number(((success / total) * 100).toFixed(2)),
    computedAt: formatTime(0),
    scope: "示例统计数据（Mock）",
    notice: "",
    rows,
  };
}

export const STRATEGY_BY_KEY = new Map<string, StrategySpec>(
  STRATEGIES.map((s) => [s.key, s])
);

export function makePaginated<T>(list: T[], pageNo: number, pageSize: number) {
  const safePage = Math.max(1, Number(pageNo) || 1);
  const safeSize = Math.min(500, Math.max(1, Number(pageSize) || 10));
  const start = (safePage - 1) * safeSize;
  return {
    total: list.length,
    pageNum: safePage,
    pageSize: safeSize,
    list: list.slice(start, start + safeSize),
  };
}
