/**
 * ============================================================
 * 接口规范代码表字典
 * ------------------------------------------------------------
 * 依据《中国移动IDCISP信息安全管理系统接口规范 V3.11.1》
 * 第 8 章代码表 + 第 9.4 节（控制平台与信安省端执行系统接口）整理。
 *
 * 约定:
 * 1. 每个 MAP 的 key 为规范中的代码号, value 为规范中的中文名称;
 * 2. 页面只使用 getXxxLabel / Xxx_OPTIONS, 不要在各页面重复维护映射;
 * 3. 码值未命中时回退为原始值, 便于联调时直接看到报文里的码值。
 * ============================================================
 */

/** 下拉选项 */
export interface CodeOption {
  label: string;
  value: string;
}

/** MAP → 下拉选项 */
export const toOptions = (map: Record<string, string>): CodeOption[] =>
  Object.entries(map).map(([value, label]) => ({ label, value }));

/** 码值 → 中文(未命中回退原值) */
export const getCodeLabel = (
  map: Record<string, string>,
  code?: string | number | null,
  fallback = "-"
): string => {
  if (code === undefined || code === null || code === "") return fallback;
  return map[String(code)] ?? String(code);
};

/** 多值码值 → 中文(支持 "|" / "," 分隔, 如 keywordRange=0|1) */
export const getMultiCodeLabel = (
  map: Record<string, string>,
  codes?: string | number | null,
  fallback = "-"
): string => {
  if (codes === undefined || codes === null || codes === "") return fallback;
  return String(codes)
    .split(/[|,]/)
    .filter((code) => code !== "")
    .map((code) => map[code] ?? code)
    .join("、");
};

/* ------------------------------------------------------------------
 * 8.25 指令来源代码表
 * ------------------------------------------------------------------ */
export const COMMAND_SOURCE_MAP: Record<string, string> = {
  "100": "部基础设施",
  "101": "部信安",
  "102": "部网安",
  "103": "部数安",
  "104": "部FZ",
  "105": "部其他",
  "200": "省基础设施",
  "201": "省信安",
  "202": "省网安",
  "203": "省数安",
  "204": "省FZ",
  "205": "省其他",
  "300": "企业基础设施",
  "301": "企业信安",
  "302": "企业网安",
  "303": "企业数安",
  "304": "企业其他",
  "400": "集团基础设施",
  "401": "集团FZ",
  "402": "集团其他",
  "410": "集团APT监测处置系统",
  "411": "集团网络安全攻击防御系统",
  "999": "其他来源",
};

export const COMMAND_SOURCE_OPTIONS = toOptions(COMMAND_SOURCE_MAP);

export const getCommandSourceLabel = (code?: string | number | null) =>
  getCodeLabel(COMMAND_SOURCE_MAP, code);

/* ------------------------------------------------------------------
 * 8.26 设备(模块)类型代码表
 * ------------------------------------------------------------------ */
export const DEVICE_MODULE_TYPE_MAP: Record<string, string> = {
  "10": "信安省端执行系统",
  "11": "数据安全监测设备",
  "12": "基础IDC网安设备",
  "13": "示例IDC网安设备",
  "14": "统一DPI",
  "15": "信安管理模块",
  "16": "数安管理模块",
  "17": "网安管理模块",
  "99": "其他",
};

export const DEVICE_MODULE_TYPE_OPTIONS = toOptions(DEVICE_MODULE_TYPE_MAP);

export const getDeviceModuleTypeLabel = (code?: string | number | null) =>
  getCodeLabel(DEVICE_MODULE_TYPE_MAP, code);

/* ------------------------------------------------------------------
 * 8.7 监测规则及过滤规则代码表
 * ------------------------------------------------------------------ */
export const RULE_SUBTYPE_MAP: Record<string, string> = {
  "1": "域名",
  "2": "URL",
  "3": "关键字",
  "4": "源IP地址",
  "5": "目的IP地址",
  "6": "源端口",
  "7": "目的端口",
  "8": "传输层协议",
  "9": "应用层协议",
  "10": "业务层协议",
  "11": "图片",
  "12": "音频",
  "13": "视频",
  "14": "Snort规则",
};

export const RULE_SUBTYPE_OPTIONS = toOptions(RULE_SUBTYPE_MAP);

export const getRuleSubtypeLabel = (code?: string | number | null) =>
  getCodeLabel(RULE_SUBTYPE_MAP, code);

/* ------------------------------------------------------------------
 * 8.10 指令优先级代码表(仅列出规范中给出的取值)
 * ------------------------------------------------------------------ */
export const COMMAND_LEVEL_MAP: Record<string, string> = {
  "1": "违法网站列表-目的IP列表",
  "16": "违法网站列表-IP域名列表",
  "64": "违法网站列表-域名列表",
  "513": "免过滤网站列表-目的IP列表",
  "528": "免过滤网站列表-IP域名列表",
  "576": "免过滤网站列表-域名列表",
  "1025": "违法信息过滤指令-目的IP规则",
  "1026": "违法信息过滤指令-目的端口规则",
  "1028": "违法信息过滤指令-协议类型规则(TCP)",
  "1032": "违法信息过滤指令-协议类型规则(UDP)",
  "1040": "违法信息过滤指令-源IP规则",
  "1056": "违法信息过滤指令-源端口规则",
  "1088": "违法信息过滤指令-域名规则",
  "1152": "违法信息过滤指令-URL规则",
  "1280": "违法信息过滤指令-关键字规则",
  "1288": "违法信息过滤指令-协议规则",
  "1408": "违法信息过滤指令-业务规则",
  "1409": "违法信息过滤指令-图片规则",
  "1410": "违法信息过滤指令-音频规则",
  "1411": "违法信息过滤指令-视频规则",
  "1412": "违法信息过滤指令-snort规则",
  "1537": "违法信息监测指令-目的IP规则",
  "1538": "违法信息监测指令-目的端口规则",
  "1540": "违法信息监测指令-协议类型规则(TCP)",
  "1544": "违法信息监测指令-协议类型规则(UDP)",
  "1552": "违法信息监测指令-源IP规则",
  "1568": "违法信息监测指令-源端口规则",
  "1600": "违法信息监测指令-域名规则",
  "1664": "违法信息监测指令-URL规则",
  "1792": "违法信息监测指令-关键字规则",
  "1800": "违法信息监测指令-协议规则",
  "1920": "违法信息监测指令-业务规则",
  "1921": "违法信息监测指令-图片规则",
  "1922": "违法信息监测指令-音频规则",
  "1923": "违法信息监测指令-视频规则",
  "1924": "违法信息监测指令-snort规则",
  "2048": "ISMS下发指令",
};

export const getCommandLevelLabel = (code?: string | number | null) =>
  getCodeLabel(COMMAND_LEVEL_MAP, code);

/**
 * 指令优先级展示文案: 码值 + 中文含义
 * 8.10 备注: 多规则组合时优先级为低 9 位逐位或, 结果可能落在字典外
 */
export const getCommandLevelText = (code?: string | number | null) => {
  if (code === undefined || code === null || code === "") return "-";
  const key = String(code);
  const label = COMMAND_LEVEL_MAP[key];
  if (label) return `${key} ${label}`;
  const num = Number(key);
  if (num >= 1025 && num <= 2047) return `${key} 组合规则`;
  return key;
};

/** 规则类型(8.7) → 过滤指令优先级(8.10) */
export const FILTER_LEVEL_BY_RULE_SUBTYPE: Record<string, string> = {
  "1": "1088",
  "2": "1152",
  "3": "1280",
  "4": "1040",
  "5": "1025",
  "6": "1056",
  "7": "1026",
  "8": "1028",
  "9": "1288",
  "10": "1408",
  "11": "1409",
  "12": "1410",
  "13": "1411",
  "14": "1412",
};

/** 规则类型(8.7) → 监测指令优先级(8.10) */
export const MONITOR_LEVEL_BY_RULE_SUBTYPE: Record<string, string> = {
  "1": "1600",
  "2": "1664",
  "3": "1792",
  "4": "1552",
  "5": "1537",
  "6": "1568",
  "7": "1538",
  "8": "1540",
  "9": "1800",
  "10": "1920",
  "11": "1921",
  "12": "1922",
  "13": "1923",
  "14": "1924",
};

/** 规则类型 → 优先级的取值范围组装成下拉选项 */
const toLevelOptions = (map: Record<string, string>) =>
  Array.from(new Set(Object.values(map)))
    .sort((a, b) => Number(a) - Number(b))
    .map((value) => ({
      value,
      label: `${value} ${COMMAND_LEVEL_MAP[value] ?? ""}`.trim(),
    }));

/** 8.10 指令优先级可选值(过滤指令) */
export const FILTER_LEVEL_OPTIONS = toLevelOptions(
  FILTER_LEVEL_BY_RULE_SUBTYPE
);

/** 8.10 指令优先级可选值(监测指令) */
export const MONITOR_LEVEL_OPTIONS = toLevelOptions(
  MONITOR_LEVEL_BY_RULE_SUBTYPE
);

/* ------------------------------------------------------------------
 * 网站列表类指令(9.4.1.15 免过滤网站列表 / 9.4.1.16 违法网站列表)
 * 两者 type 均为「1-域名 2-IP」, operationType 均为「0-新增 1-删除」
 * ------------------------------------------------------------------ */

/** 列表项类型 type: 1-域名 2-IP */
export const SITE_LIST_TYPE_MAP: Record<string, string> = {
  "1": "域名",
  "2": "IP",
};

export const SITE_LIST_TYPE_OPTIONS = toOptions(SITE_LIST_TYPE_MAP);

export const getSiteListTypeLabel = (code?: string | number | null) =>
  getCodeLabel(SITE_LIST_TYPE_MAP, code);

/** 列表项类型 → el-tag 配色 */
export const getSiteListTypeTag = (code?: string | number | null) => {
  switch (String(code ?? "")) {
    case "1":
      return "primary";
    case "2":
      return "info";
    default:
      return "warning";
  }
};

/**
 * 8.10 指令优先级: 网站列表类指令的优先级由「类型」决定
 * - 免过滤网站列表基数为 512: 576-域名列表、513-目的IP列表
 * - 违法网站列表基数为 0: 64-域名列表、1-目的IP列表
 */
export const NO_FILTER_LEVEL_BY_TYPE: Record<string, string> = {
  "1": "576",
  "2": "513",
};

export const BLACKLIST_LEVEL_BY_TYPE: Record<string, string> = {
  "1": "64",
  "2": "1",
};

/** 8.10 指令优先级可选值(免过滤网站列表指令) */
export const NO_FILTER_LEVEL_OPTIONS = toLevelOptions(NO_FILTER_LEVEL_BY_TYPE);

/** 8.10 指令优先级可选值(违法网站列表指令) */
export const BLACKLIST_LEVEL_OPTIONS = toLevelOptions(BLACKLIST_LEVEL_BY_TYPE);

/**
 * 多列表项组合时的指令优先级
 *
 * 8.10 备注: 低 9 位逐位或。免过滤基数 512、违法网站列表基数 0,
 * 全部同一类型时结果与规范代码表一致; 类型混合时会算出代码表外的组合值。
 */
export const combineSiteListLevel = (levels: string[], base: number) => {
  const mask = levels.reduce((acc, level) => {
    const code = Number(level);
    return code ? acc | (code - base) : acc;
  }, 0);
  return String(base + mask);
};

/* ------------------------------------------------------------------
 * 8.5 代理类型代码表
 * ------------------------------------------------------------------ */
export const PROXY_TYPE_MAP: Record<string, string> = {
  "1": "HTTP代理",
  "2": "FTP代理",
  "3": "Telnet代理",
  "4": "SOCKS代理",
  "5": "网页代理",
  "6": "SSL代理",
  "7": "POP3代理",
  "8": "TUNNEL代理",
  "9": "文献代理",
  "10": "SSSO代理",
  "11": "ISA代理",
  "12": "透传代理",
  "999": "其它",
};

export const PROXY_TYPE_OPTIONS = toOptions(PROXY_TYPE_MAP);

export const getProxyTypeLabel = (code?: string | number | null) =>
  getCodeLabel(PROXY_TYPE_MAP, code);

/* ------------------------------------------------------------------
 * 8.12 应用层协议类型代码表
 * ------------------------------------------------------------------ */
export const APPLICATION_PROTOCOL_MAP: Record<string, string> = {
  "1": "FTP",
  "2": "SSH",
  "3": "TELNET",
  "4": "SMTP",
  "5": "HTTP",
  "6": "POP3",
  "7": "LDAP",
  "8": "HTTPS",
  "9": "RDP",
  "10": "DNS",
  "11": "SNMP",
  "12": "SSDP",
  "13": "VNC",
  "14": "MDNS",
  "15": "PPTP VPN",
  "16": "L2TP VPN",
  "17": "IPSEC VPN",
  "18": "ICMP",
  "19": "IMAP",
  "20": "DHCP",
  "21": "H.323",
  "22": "SOCKS4",
  "23": "SOCKS5",
  "24": "RADIUS",
  "25": "HTTP FLV",
  "26": "NTP",
  "27": "SNTP",
  "28": "TFTP",
  "29": "RTMP",
  "30": "SIP",
  "31": "RTP",
  "32": "RTCP",
  "33": "RTSP",
  "34": "XMPP",
  "35": "HLS",
  "36": "HDS",
  "37": "POP3S",
  "38": "SMTPS",
  "39": "FINS",
  "40": "JT/T808",
  "41": "JT/T809",
  "42": "JT/T905",
  "43": "GB/T32960",
  "44": "DoIP",
  "45": "MQTT",
  "46": "MQTTS",
  "47": "SMB1",
  "48": "SMB2",
  "49": "SMB3",
  "50": "NFS",
  "51": "FTPS",
  "52": "SFTP",
  "53": "TLS",
  "54": "MYSQL",
  "55": "TDS",
  "56": "DRDA",
  "57": "PostgreSQL",
  "58": "Thrift",
  "59": "RPC",
  "60": "RESP",
  "61": "TNS",
  "62": "OPC UA",
  "63": "COAP",
  "64": "DNP3",
  "65": "IEC 61850-GOOSE",
  "66": "IEC 61850-SV",
  "67": "IEC 61850-MMS",
  "68": "S7",
  "69": "Modbus TCP",
  "70": "EtherNet/IP",
  "71": "KERBEROS",
  "72": "ntlm",
  "73": "spnego",
  "74": "CIP",
  "75": "Cwmp",
  "76": "Syslog",
  "77": "Cldap",
  "78": "dcerpc",
  "79": "http2",
  "80": "STUN",
  "81": "BACnet",
  "82": "Xwin(X Window System / X11)",
  "83": "cflow",
  "84": "gre",
  "85": "dtls",
  "86": "isakmp",
  "87": "ocsp",
  "88": "bgp",
  "89": "ospf",
  "90": "rip",
  "91": "NMEA",
  "92": "h248",
  "93": "mgcp",
  "94": "mmse",
  "95": "megaco",
  "96": "LDP",
  "97": "PIM",
  "98": "ISIS",
  "99": "IGMP",
  "100": "SCTP",
  "101": "WireGuard",
  "102": "OpenVPN",
  "103": "MongoDB",
  "104": "IEC104",
  "105": "EDP",
  "106": "HL7",
  "107": "ETHMining",
  "108": "XMRMining",
  "109": "stratum",
  "110": "GetWork",
  "111": "GetBlockTemplate(GBT)",
  "112": "MCP",
  "113": "RTMFP",
  "114": "Dameng",
  "115": "KingBase",
  "116": "DOH",
  "117": "GIOP",
  "118": "AMS",
  "119": "CQL",
  "120": "Moxa-Nport",
  "121": "TPKT",
  "122": "SOME-IP",
  "123": "Gnutella",
  "124": "AMQP",
  "125": "Swarm",
  "126": "GQUIC",
  "127": "PCEP",
  "128": "XMCP",
  "129": "OpenWire",
  "130": "RDMA",
  "131": "echo",
  "132": "A2A",
  "133": "RSYNC",
  "134": "ONVIF",
  "135": "SSTP",
  "136": "MPLS",
  "137": "VXLAN",
  "138": "NVGRE",
  "139": "GENEVE",
  "140": "SOCKS5 OVER TLS",
  "141": "SRV6",
  "9999": "其他",
};

export const APPLICATION_PROTOCOL_OPTIONS = toOptions(APPLICATION_PROTOCOL_MAP);

export const getApplicationProtocolLabel = (code?: string | number | null) =>
  getCodeLabel(APPLICATION_PROTOCOL_MAP, code);

/* ------------------------------------------------------------------
 * 8.13 业务协议类型代码表
 * ------------------------------------------------------------------ */
export const BUSINESS_PROTOCOL_MAP: Record<string, string> = {
  "1": "即时通信",
  "2": "阅读",
  "3": "微博",
  "4": "地图导航",
  "5": "视频",
  "6": "音乐",
  "7": "应用商店",
  "8": "网上商城",
  "9": "影像处理",
  "10": "直播业务",
  "11": "游戏",
  "12": "支付",
  "13": "动漫",
  "14": "邮箱",
  "15": "P2P业务",
  "16": "VoIP业务",
  "17": "彩信",
  "18": "浏览下载",
  "19": "财经",
  "20": "安全杀毒",
  "21": "购物",
  "22": "出行旅游",
  "23": "VPN类应用",
  "24": "WAP类应用",
  "25": "网盘云服务",
  "26": "自营业务",
  "27": "公共流量",
  "28": "其它",
};

export const BUSINESS_PROTOCOL_OPTIONS = toOptions(BUSINESS_PROTOCOL_MAP);

export const getBusinessProtocolLabel = (code?: string | number | null) =>
  getCodeLabel(BUSINESS_PROTOCOL_MAP, code);

/* ------------------------------------------------------------------
 * 传输层协议类型(9.4 各表 protocolType / protocol 节点)
 * ------------------------------------------------------------------ */
export const TRANSPORT_PROTOCOL_MAP: Record<string, string> = {
  "0": "其他",
  "1": "TCP",
  "2": "UDP",
  "3": "SCTP",
  "4": "ICMP",
  "5": "ARP",
};

export const TRANSPORT_PROTOCOL_OPTIONS = toOptions(TRANSPORT_PROTOCOL_MAP);

export const getTransportProtocolLabel = (code?: string | number | null) =>
  getCodeLabel(TRANSPORT_PROTOCOL_MAP, code);

/* ------------------------------------------------------------------
 * 流量类型
 * 指令表(monitorCommand / filterCommand)commandType: 1入向 2出向 3双向
 * 日志表(monitorResult / filterResult)trafficType: 1入向 2出向
 * ------------------------------------------------------------------ */
export const COMMAND_TRAFFIC_TYPE_MAP: Record<string, string> = {
  "1": "入向流量",
  "2": "出向流量",
  "3": "双向流量",
};

export const COMMAND_TRAFFIC_TYPE_OPTIONS = toOptions(COMMAND_TRAFFIC_TYPE_MAP);

export const getCommandTrafficTypeLabel = (code?: string | number | null) =>
  getCodeLabel(COMMAND_TRAFFIC_TYPE_MAP, code);

export const TRAFFIC_TYPE_MAP: Record<string, string> = {
  "1": "入向",
  "2": "出向",
};

export const TRAFFIC_TYPE_OPTIONS = toOptions(TRAFFIC_TYPE_MAP);

export const getTrafficTypeLabel = (code?: string | number | null) =>
  getCodeLabel(TRAFFIC_TYPE_MAP, code);

/* ------------------------------------------------------------------
 * 流量采集指令(dataCollect)相关代码
 * ------------------------------------------------------------------ */

/** 采集方式 collectType: 1-PCAP格式上报 2-原始流量上报 */
export const COLLECT_TYPE_MAP: Record<string, string> = {
  "1": "PCAP格式上报",
  "2": "原始流量上报",
};

export const COLLECT_TYPE_OPTIONS = toOptions(COLLECT_TYPE_MAP);

export const getCollectTypeLabel = (code?: string | number | null) =>
  getCodeLabel(COLLECT_TYPE_MAP, code);

/** 流量数据使用者 dataArea */
export const DATA_AREA_MAP: Record<string, string> = {
  "1": "基础设施",
  "2": "数安",
  "3": "网安",
  "4": "车联网",
};

export const DATA_AREA_OPTIONS = toOptions(DATA_AREA_MAP);

export const getDataAreaLabel = (code?: string | number | null) =>
  getCodeLabel(DATA_AREA_MAP, code);

/** 指令轮巡标示 cycleType */
export const CYCLE_TYPE_MAP: Record<string, string> = {
  "1": "专项指令",
  "2": "传统轮巡指令",
  "3": "机房内轮巡",
  "4": "IP列表轮巡",
  "5": "用户列表轮巡",
};

export const CYCLE_TYPE_OPTIONS = toOptions(CYCLE_TYPE_MAP);

export const getCycleTypeLabel = (code?: string | number | null) =>
  getCodeLabel(CYCLE_TYPE_MAP, code);

/** 报文特征规则类型 ruleType: 1-snort规则 2-一般规则 */
export const RULE_TYPE_MAP: Record<string, string> = {
  "1": "snort规则",
  "2": "一般规则",
};

export const RULE_TYPE_OPTIONS = toOptions(RULE_TYPE_MAP);

export const getRuleTypeLabel = (code?: string | number | null) =>
  getCodeLabel(RULE_TYPE_MAP, code);

/** 采集方向 collectWay: 1-入向 2-出向 3-双向 */
export const COLLECT_WAY_MAP: Record<string, string> = {
  "1": "入向",
  "2": "出向",
  "3": "双向",
};

export const COLLECT_WAY_OPTIONS = toOptions(COLLECT_WAY_MAP);

export const getCollectWayLabel = (code?: string | number | null) =>
  getCodeLabel(COLLECT_WAY_MAP, code);

/** 日志记录 log: 0-都不记录 1-都记录 2-只记录采集日志 3-只记录协议扩展信息 */
export const LOG_RECORD_MAP: Record<string, string> = {
  "0": "都不记录",
  "1": "都记录",
  "2": "只记录采集日志",
  "3": "只记录协议扩展信息",
};

export const LOG_RECORD_OPTIONS = toOptions(LOG_RECORD_MAP);

export const getLogRecordLabel = (code?: string | number | null) =>
  getCodeLabel(LOG_RECORD_MAP, code);

/** 日志上传 report: 0-不上传 1-上传 */
export const UPLOAD_MAP: Record<string, string> = {
  "0": "不上传",
  "1": "上传",
};

export const UPLOAD_OPTIONS = toOptions(UPLOAD_MAP);

export const getUploadLabel = (code?: string | number | null) =>
  getCodeLabel(UPLOAD_MAP, code);

/** 是/否(注意: 流量采集指令的 dataRecovery/protocolReport 为 0-是 1-否) */
export const IS_OR_NOT_MAP: Record<string, string> = {
  "0": "是",
  "1": "否",
};

export const IS_OR_NOT_OPTIONS = toOptions(IS_OR_NOT_MAP);

export const getIsOrNotLabel = (code?: string | number | null) =>
  getCodeLabel(IS_OR_NOT_MAP, code);

/** 批量类型 batchType(表9-4-1 / 9-4-13): 0-否 1-是(与「是否」类字段相反) */
export const BATCH_TYPE_MAP: Record<string, string> = {
  "0": "否",
  "1": "是",
};

export const BATCH_TYPE_OPTIONS = toOptions(BATCH_TYPE_MAP);

export const getBatchTypeLabel = (code?: string | number | null) =>
  getCodeLabel(BATCH_TYPE_MAP, code);

/* ------------------------------------------------------------------
 * 过滤指令(filterCommand) / 过滤日志(filterResult)相关代码
 * ------------------------------------------------------------------ */

/** 是否过滤 block: 0-不过滤 1-过滤 2-重定向 3-弹窗预警页面跳转 */
export const FILTER_BLOCK_MAP: Record<string, string> = {
  "0": "不过滤",
  "1": "过滤",
  "2": "重定向",
  "3": "弹窗预警页面跳转",
};

export const FILTER_BLOCK_OPTIONS = toOptions(FILTER_BLOCK_MAP);

export const getFilterBlockLabel = (code?: string | number | null) =>
  getCodeLabel(FILTER_BLOCK_MAP, code);

/** 是否过滤 → el-tag 配色 */
export const getFilterBlockTag = (code?: string | number | null) => {
  switch (String(code ?? "")) {
    case "1":
      return "danger";
    case "2":
    case "3":
      return "warning";
    default:
      return "info";
  }
};

/** 过滤指令中的日志记录/日志上传: 0-不记录 1-记录 */
export const FILTER_LOG_MAP: Record<string, string> = {
  "0": "不记录",
  "1": "记录",
};

export const FILTER_LOG_OPTIONS = toOptions(FILTER_LOG_MAP);

export const getFilterLogLabel = (code?: string | number | null) =>
  getCodeLabel(FILTER_LOG_MAP, code);

/** 过滤日志操作系统类型 virusOs */
export const VIRUS_OS_MAP: Record<string, string> = {
  "0": "其他",
  "1": "Windows",
  "2": "Linux",
  "3": "Mac",
  "4": "Android",
  "5": "IOS",
  "6": "WindowsPhone",
  "7": "Symbian",
};

export const VIRUS_OS_OPTIONS = toOptions(VIRUS_OS_MAP);

export const getVirusOsLabel = (code?: string | number | null) =>
  getCodeLabel(VIRUS_OS_MAP, code);

/* ------------------------------------------------------------------
 * 指令公共字段
 * ------------------------------------------------------------------ */

/** 正负向匹配 positive: 1-正向 0-负向 */
export const POSITIVE_MAP: Record<string, string> = {
  "1": "正向匹配",
  "0": "负向匹配",
};

export const POSITIVE_OPTIONS = toOptions(POSITIVE_MAP);

export const getPositiveLabel = (code?: string | number | null) =>
  getCodeLabel(POSITIVE_MAP, code);

/** 关键词匹配范围 keywordRange: 0-正文标题及正文 1-附件文件题目 2-附件正文 */
export const KEYWORD_RANGE_MAP: Record<string, string> = {
  "0": "正文标题及正文",
  "1": "附件文件题目",
  "2": "附件正文",
};

export const KEYWORD_RANGE_OPTIONS = toOptions(KEYWORD_RANGE_MAP);

export const getKeywordRangeLabel = (codes?: string | number | null) =>
  getMultiCodeLabel(KEYWORD_RANGE_MAP, codes);

/** 可读标记 visible: 0-不可读 1-可读 */
export const VISIBLE_MAP: Record<string, string> = {
  "0": "不可读",
  "1": "可读",
};

export const VISIBLE_OPTIONS = toOptions(VISIBLE_MAP);

export const getVisibleLabel = (code?: string | number | null) =>
  getCodeLabel(VISIBLE_MAP, code);

/** 操作类型 operationType(监测/采集指令): 0-新增 1-删除 */
export const OPERATION_TYPE_MAP: Record<string, string> = {
  "0": "新增",
  "1": "删除",
};

export const OPERATION_TYPE_OPTIONS = toOptions(OPERATION_TYPE_MAP);

export const getOperationTypeLabel = (code?: string | number | null) =>
  getCodeLabel(OPERATION_TYPE_MAP, code);

/** 操作类型 operationType(过滤指令): 0-新增 1-删除 2-解除处置 */
export const FILTER_OPERATION_TYPE_MAP: Record<string, string> = {
  "0": "新增",
  "1": "删除",
  "2": "解除处置",
};

export const FILTER_OPERATION_TYPE_OPTIONS = toOptions(
  FILTER_OPERATION_TYPE_MAP
);

export const getFilterOperationTypeLabel = (code?: string | number | null) =>
  getCodeLabel(FILTER_OPERATION_TYPE_MAP, code);

/** 操作类型 → el-tag 配色 */
export const getOperationTypeTag = (code?: string | number | null) => {
  switch (String(code ?? "")) {
    case "0":
      return "success";
    case "1":
      return "danger";
    default:
      return "warning";
  }
};

/* ------------------------------------------------------------------
 * 基础信息下发指令(表 9-4-21 / 9-4-22)
 * ------------------------------------------------------------------ */

/** IP 地址使用方式 ipSegInfo.type: 0-静态 1-动态 2-保留 3-专线 */
export const IP_SEG_TYPE_MAP: Record<string, string> = {
  "0": "静态",
  "1": "动态",
  "2": "保留",
  "3": "专线",
};

export const IP_SEG_TYPE_OPTIONS = toOptions(IP_SEG_TYPE_MAP);

export const getIpSegTypeLabel = (code?: string | number | null) =>
  getCodeLabel(IP_SEG_TYPE_MAP, code);

export const getIpSegTypeTag = (code?: string | number | null) => {
  switch (String(code ?? "")) {
    case "0":
      return "primary";
    case "1":
      return "success";
    case "2":
      return "warning";
    case "3":
      return "info";
    default:
      return "warning";
  }
};

/* ------------------------------------------------------------------
 * 活跃资源上报周期指令(表 9-4-10)
 * ------------------------------------------------------------------ */

/** 上报周期单位: 分钟 */
export const REPORT_TIME_UNIT = "分钟";

/** 上报周期须为 5 分钟的整数倍 */
export const REPORT_TIME_STEP = 5;

/** 上报周期取值范围 0-1440 分钟, 取值 0 表示不统计 */
export const REPORT_TIME_MIN = 0;
export const REPORT_TIME_MAX = 1440;

/** 上报周期展示: 非零值补上单位 */
export const formatReportTime = (value?: string | number | null) => {
  const code = String(value ?? "").trim();
  if (!code) return "";
  return code === "0" ? "0（不统计）" : `${code} ${REPORT_TIME_UNIT}`;
};

/* ------------------------------------------------------------------
 * 新增指令表单的规范默认值
 *
 * 仅用于「新增」表单的初始预填, 相关字段一律保持可编辑(不置灰/不锁定),
 * 用户可按实际需求覆盖。
 * ------------------------------------------------------------------ */

/** 版本号 version: 各指令表字段说明统一为「协议版本 3.2」 */
export const DEFAULT_COMMAND_VERSION = "3.2";

/** 正负向匹配 positive: 规范明确「1 正向; 0 负向(默认正向)」 */
export const DEFAULT_POSITIVE = "1";

/** 批量类型 batchRule.batchType: 选填项, 默认 0-否(表 9-4-1 / 9-4-13) */
export const DEFAULT_BATCH_TYPE = "0";

/** 可读标记 visible: 新建指令默认 1-可读 */
export const DEFAULT_VISIBLE = "1";

/** 操作类型 operationType: 新建指令固定 0-新增 */
export const DEFAULT_OPERATION_TYPE = "0";

/** 指令来源 source: 200-省基础设施(基础信息 / 上报周期类指令列表不返回来源, 编辑回填时按此兜底) */
export const DEFAULT_COMMAND_SOURCE = "200";

/* ------------------------------------------------------------------
 * 日志审计(logAudit)相关代码
 * ------------------------------------------------------------------ */

/** 日志类型 logType: 0-控制单元操作日志 1-数据日志文件 */
export const LOG_TYPE_MAP: Record<string, string> = {
  "0": "信安系统控制单元操作日志",
  "1": "信安系统数据日志文件",
};

export const LOG_TYPE_OPTIONS = toOptions(LOG_TYPE_MAP);

export const getLogTypeLabel = (code?: string | number | null) =>
  getCodeLabel(LOG_TYPE_MAP, code);

/** 日志审计操作类型 operateType: 1-新增 2-删除 3-上报 */
export const AUDIT_OPERATE_TYPE_MAP: Record<string, string> = {
  "1": "新增",
  "2": "删除",
  "3": "上报",
};

export const AUDIT_OPERATE_TYPE_OPTIONS = toOptions(AUDIT_OPERATE_TYPE_MAP);

export const getAuditOperateTypeLabel = (code?: string | number | null) =>
  getCodeLabel(AUDIT_OPERATE_TYPE_MAP, code);

/**
 * 日志文件类型 fileType(表 6-4-1 数据上报类型代码表)
 *
 * 只收录日志审计会出现的常见上报数据类型, 未收录的码值由 getFileTypeLabel
 * 回退为原始码值(规范里保留位与车联网细分类型较多, 演示系统不做穷举)。
 */
export const FILE_TYPE_MAP: Record<string, string> = {
  "1": "基础数据记录",
  "2": "基础数据监测异常记录",
  "3": "访问日志查询记录",
  "4": "违法信息监测记录",
  "5": "违法信息过滤记录",
  "7": "企业侧信安系统活动状态",
  "8": "活跃资源监测记录(入向)",
  "9": "违法违规网站监测记录",
  "10": "活跃资源监测记录(出向)",
  "11": "流量采集日志结果记录",
  "12": "入向原始流量数据",
  "13": "出向原始流量数据",
  "14": "双向原始流量数据",
  "15": "数据识别上报记录",
  "16": "数据安全监测巡查上报记录",
  "17": "数据安全取证文件上报",
  "31": "访问日志全量上报记录",
  "32": "访问日志查询上报记录",
  "33": "前端设备系统状态",
  "34": "管理指令查询上报记录",
  "35": "日志审计查询上报记录",
  "38": "协议扩展信息上报记录",
  "93": "流量统计查询指令结果",
  "94": "网络通联查询结果数据",
  "95": "访问查询结果",
  "96": "IP信息查询结果",
  "97": "流量推送控制结果",
};

export const FILE_TYPE_OPTIONS = toOptions(FILE_TYPE_MAP);

export const getFileTypeLabel = (code?: string | number | null) =>
  getCodeLabel(FILE_TYPE_MAP, code);

/** 日志审计操作类型 → el-tag 配色 */
export const getAuditOperateTypeTag = (code?: string | number | null) => {
  switch (String(code ?? "")) {
    case "1":
      return "success";
    case "2":
      return "danger";
    case "3":
      return "primary";
    default:
      return "info";
  }
};

/* ------------------------------------------------------------------
 * 前端设备状态上报(activeStatePrivate)相关代码
 * ------------------------------------------------------------------ */

/** 前端设备类型 executionDeviceTypeId(多值以 "|" 分隔) */
export const EXEC_DEVICE_TYPE_MAP: Record<string, string> = {
  "1": "基础设施",
  "2": "数安模块",
  "3": "统一DPI",
};

export const EXEC_DEVICE_TYPE_OPTIONS = toOptions(EXEC_DEVICE_TYPE_MAP);

export const getExecDeviceTypeLabel = (codes?: string | number | null) =>
  getMultiCodeLabel(EXEC_DEVICE_TYPE_MAP, codes);

/** 运行状态 abnormal: 0-正常运行 1-程序异常 2-设备故障 */
export const ABNORMAL_MAP: Record<string, string> = {
  "0": "正常运行",
  "1": "程序异常",
  "2": "设备故障",
};

export const ABNORMAL_OPTIONS = toOptions(ABNORMAL_MAP);

export const getAbnormalLabel = (code?: string | number | null) =>
  getCodeLabel(ABNORMAL_MAP, code);

/** 运行状态 → el-tag 配色 */
export const getAbnormalTag = (code?: string | number | null) => {
  switch (String(code ?? "")) {
    case "0":
      return "success";
    case "1":
      return "warning";
    case "2":
      return "danger";
    default:
      return "info";
  }
};

/** 采集日志类型 dataType: 1-基础模块 2-数安模块 3-统一DPI */
export const DATA_STATE_TYPE_MAP: Record<string, string> = {
  "1": "基础模块日志",
  "2": "数安模块日志",
  "3": "统一DPI日志",
};

export const DATA_STATE_TYPE_OPTIONS = toOptions(DATA_STATE_TYPE_MAP);

export const getDataStateTypeLabel = (code?: string | number | null) =>
  getCodeLabel(DATA_STATE_TYPE_MAP, code);

/** 指令类型 → 中文名(不含「指令」后缀以外的补充说明) */
export const COMMAND_TYPE_MAP: Record<string, string> = {
  collect: "流量采集指令",
  filter: "过滤指令",
  monitor: "监测指令",
  nofilter: "免过滤网站列表指令",
  blacklist: "违法网站列表指令",
  baseinfo: "基础信息指令",
  domaincycle: "活跃资源上报周期指令",
};

export const getCommandTypeLabel = (code?: string | null) =>
  COMMAND_TYPE_MAP[String(code ?? "")] || (code ? String(code) : "-");

/** 指令类型 → 指令管理页面路由(批量导入任务页下钻用) */
export const COMMAND_TYPE_ROUTE: Record<string, string> = {
  collect: "/command-management/traffic-collection",
  filter: "/command-management/filter",
  monitor: "/command-management/monitor",
  nofilter: "/command-management/no-filter-website",
  blacklist: "/command-management/blacklist-website",
  baseinfo: "/command-management/basic-info",
  domaincycle: "/command-management/active-resource-cycle",
};
