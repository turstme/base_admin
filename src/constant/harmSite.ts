/**
 * ============================================================
 * 指令管理相关字典(harmSiteAccessLog / illegalCrossBorderCommLog)
 * ------------------------------------------------------------
 * 后端接口字段说明中给出的固定枚举, 暂以本地常量维护。
 * 若后续后端提供对应字典 code(走 dictStore), 可直接替换为 DictLabel。
 * ============================================================
 */

/** 违法违规网站类型(harmType): 多值以英文 "," 分隔 */
export const HARM_TYPE_OPTIONS = [
  { label: "涉政", value: "1", tagType: "danger" },
  { label: "涉港", value: "2", tagType: "danger" },
  { label: "宗教", value: "3", tagType: "warning" },
  { label: "涉藏", value: "4", tagType: "danger" },
  { label: "涉恐", value: "5", tagType: "danger" },
  { label: "其他", value: "6", tagType: "info" },
] as const;

/** harmType 码值 → 中文, 多值逐项转换(未知码原样保留) */
export const getHarmTypeLabel = (value?: string | number | null): string => {
  if (value === null || value === undefined || value === "") return "";
  return String(value)
    .split(",")
    .map((code) => {
      const key = code.trim();
      const item = HARM_TYPE_OPTIONS.find((o) => o.value === key);
      return item ? item.label : key;
    })
    .filter(Boolean)
    .join(",");
};

/**
 * 取首个 harmType 对应的标签颜色
 *
 * 同时兼容**码值**("1,6")与**中文**("涉政,其他") ——
 * 技术测试类页面已改为直接展示中文, 不再保留码值列(2026-09-22)。
 */
export const getHarmTypeTag = (value?: string | number | null) => {
  const first = String(value ?? "")
    .split(",")[0]
    ?.trim();
  return (
    HARM_TYPE_OPTIONS.find((o) => o.value === first || o.label === first)
      ?.tagType ?? "info"
  );
};

/** VPN跳板IP类型(vpnIpType) */
export const VPN_IP_TYPE_MAP: Record<string, string> = {
  "0": "其他",
  "1": "IDC IP地址",
  "2": "专线IP地址",
  "3": "家宽IP地址",
  "4": "跨境数据专线IP地址",
  "5": "移动网IP地址",
};

/** vpnIpType 码值 → 中文(未知码原样保留) */
export const getVpnIpTypeLabel = (value?: string | number | null): string => {
  if (value === null || value === undefined || value === "") return "";
  return VPN_IP_TYPE_MAP[String(value)] ?? String(value);
};

/** 检测方式(detectType): 违规跨境通信监测日志 */
export const DETECT_TYPE_MAP: Record<string, string> = {
  "0": "其他",
  "1": "情报检测",
  "2": "模型检测",
};

/** 检测方式下拉选项(码值字符串键, 顺序与字典一致) */
export const DETECT_TYPE_OPTIONS = Object.entries(DETECT_TYPE_MAP).map(
  ([value, label]) => ({ label, value })
);

/** detectType 码值 → 中文(未知码原样保留) */
export const getDetectTypeLabel = (value?: string | number | null): string => {
  if (value === null || value === undefined || value === "") return "";
  return DETECT_TYPE_MAP[String(value)] ?? String(value);
};

/** VPN协议类型(vpnProtocol): 多值以英文 "," 分隔 */
export const VPN_PROTOCOL_MAP: Record<string, string> = {
  "1": "PPTP",
  "2": "GRE",
  "3": "L2TP",
  "4": "IPSec",
  "5": "SSTP",
  "6": "MPLS",
  "7": "VXLAN",
  "8": "NVGRE",
  "9": "GENEVE",
  "10": "SOCKS4",
  "11": "SOCKS5",
  "12": "SOCKS5 over TLS",
  "13": "OpenVPN",
  "14": "WireGuard",
  "31": "SHADOWSOCKS",
  "32": "SHADOWSOCKSR",
  "33": "NaiveProxy",
  "34": "VMESS",
  "35": "TROJAN",
  "36": "VLESS",
  "37": "Hysteria",
  "999": "其他",
};

/** 下拉选项(码值字符串键按数值升序枚举, 顺序与字典一致) */
export const VPN_PROTOCOL_OPTIONS = Object.entries(VPN_PROTOCOL_MAP).map(
  ([value, label]) => ({ label, value })
);

/** vpnProtocol 码值 → 中文, 多值逐项转换(未知码原样保留) */
export const getVpnProtocolLabel = (value?: string | number | null): string => {
  if (value === null || value === undefined || value === "") return "";
  return String(value)
    .split(",")
    .map((code) => {
      const key = code.trim();
      return VPN_PROTOCOL_MAP[key] ?? key;
    })
    .filter(Boolean)
    .join(",");
};
