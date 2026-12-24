import { store } from "@/store";

/**
 * 字典类型(原 @/api/system/dict 的类型定义, 接口层已随 system 模块移除;
 * 汇报演示版不再请求后端字典, 枚举展示改用各页面 fields.ts 中的本地映射)
 */
export interface DictVO {
  id: string;
  name: string;
  dictCode: string;
  description?: string;
  dictDataList: DictItemVO[];
}

export interface DictItemVO {
  commandId?: string;
  dictName?: string;
  dictKey?: string;
  dictValue?: string;
  tagType?: "primary" | "danger" | "warning" | "info" | "success";
  description?: string;
  createTime?: string;
  updateTime?: string;
  /** 转换后的展示字段 */
  label?: string;
  value?: string;
  key?: string;
}

// cross_vpn_protocol 需要合并 network_protocol 中的 VPN 协议项（不区分大小写）
const CROSS_VPN_PROTOCOL_CODE = "cross_vpn_protocol";
const NETWORK_PROTOCOL_CODE = "network_protocol";
const VPN_PROTOCOL_LABELS = [
  "PPTP VPN",
  "L2TP VPN",
  "IPSEC VPN",
  "WireGuard",
  "OpenVPN",
];

export const useDictStore = defineStore("dict", () => {
  const dictionary = useStorage<Record<string, DictItemVO[]>>("dictionary", {});

  const setDictionary = (dict: DictVO) => {
    dictionary.value[dict.dictCode] = dict.dictDataList;
  };
  // TODO: lfm
  // const loadDictionaries = async () => {
  //   const dictList = await DictionaryAPI.getList();
  //   dictList.forEach(setDictionary);
  // };

  const getDictionary = (dictCode: string): DictItemVO[] => {
    const dictData = dictionary.value[dictCode] || [];
    // 当 code 为 cross_vpn_protocol 时，
    // 将 network_protocol 字典中名称为 PPTP VPN、L2TP VPN、IPSEC VPN、WireGuard、OpenVPN 的项合并返回
    if (dictCode === CROSS_VPN_PROTOCOL_CODE) {
      const networkProtocolData = dictionary.value[NETWORK_PROTOCOL_CODE] || [];
      const vpnItems = networkProtocolData.filter((item: any) => {
        const label = (item.label || "").toString().trim().toLowerCase();
        return VPN_PROTOCOL_LABELS.some((name) => label === name.toLowerCase());
      });
      return [...dictData, ...vpnItems];
    }
    return dictData;
  };

  const getLabel = (dictCode: string, value: string): string => {
    const dictItems = getDictionary(dictCode);
    const target: any = dictItems.find((item: any) => item.value == value);
    return target?.label || "-";
  };

  const clearDictionaryCache = () => {
    dictionary.value = {};
  };

  return {
    dictionary,
    setDictionary,
    getLabel,
    getDictionary,
    clearDictionaryCache,
  };
});

export function useDictStoreHook() {
  return useDictStore(store);
}
