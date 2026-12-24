import defaultSettings from "@/settings";

// 导入 Element Plus 中英文语言包
import zhCn from "element-plus/es/locale/lang/zh-cn";
import en from "element-plus/es/locale/lang/en";
import { store } from "@/store";
import { DeviceEnum } from "@/enums/DeviceEnum";
import { SidebarStatusEnum } from "@/enums/SidebarStatusEnum";

/** 系统基础信息(原 @/api/system/config 的 BaseInfo, 接口层已移除) */
interface BaseInfo {
  sysName: string;
  companyName: string;
  logo?: string;
  version?: string;
}

export const useAppStore = defineStore("app", () => {
  // 设备类型
  const device = useStorage("device", DeviceEnum.DESKTOP);
  // 布局大小
  const size = useStorage("size", defaultSettings.size);
  // 语言
  const language = useStorage("language", defaultSettings.language);
  // 侧边栏状态
  const sidebarStatus = useStorage("sidebarStatus", SidebarStatusEnum.CLOSED);
  const sidebar = reactive({
    opened: sidebarStatus.value === SidebarStatusEnum.OPENED,
    withoutAnimation: false,
  });

  // 顶部菜单激活路径
  const activeTopMenuPath = useStorage("activeTopMenuPath", "");

  /**
   * 根据语言标识读取对应的语言包
   */
  const locale = computed(() => {
    if (language?.value == "en") {
      return en;
    } else {
      return zhCn;
    }
  });

  // 切换侧边栏
  function toggleSidebar() {
    sidebar.opened = !sidebar.opened;
    sidebarStatus.value = sidebar.opened
      ? SidebarStatusEnum.OPENED
      : SidebarStatusEnum.CLOSED;
  }

  // 关闭侧边栏
  function closeSideBar() {
    sidebar.opened = false;
    sidebarStatus.value = SidebarStatusEnum.CLOSED;
  }

  // 打开侧边栏
  function openSideBar() {
    sidebar.opened = true;
    sidebarStatus.value = SidebarStatusEnum.OPENED;
  }

  // 切换设备
  function toggleDevice(val: string) {
    device.value = val;
  }

  /**
   * 改变布局大小
   *
   * @param val 布局大小 default | small | large
   */
  function changeSize(val: string) {
    size.value = val;
  }
  /**
   * 切换语言
   *
   * @param val
   */
  function changeLanguage(val: string) {
    language.value = val;
  }
  /**
   * 混合模式顶部切换
   */
  function activeTopMenu(val: string) {
    activeTopMenuPath.value = val;
  }

  //获取系统基础信息
  const systemBaseInfo = ref<BaseInfo>({} as BaseInfo); // 系统基础信息
  // 系统版本（持久化保存，其他页面可直接使用）
  const systemVersion = useStorage<string>("systemVersion", "");
  // 品牌标识（纯前端本地覆盖: 不调用接口, 仅存 localStorage, 便于演示时改 Logo 与系统名称）
  const brandSysName = useStorage<string>("brandSysName", "");
  const brandLogo = useStorage<string>("brandLogo", "");
  // 展示用系统名称: 优先本地自定义, 其次系统基础信息, 最后取默认标题
  const displaySysName = computed(
    () =>
      brandSysName.value ||
      systemBaseInfo.value.sysName ||
      defaultSettings.title
  );
  // 展示用 Logo: 优先本地自定义(base64 dataURL), 其次系统基础信息, 最后使用 public 目录下的默认 Logo
  const displayLogo = computed(
    () =>
      brandLogo.value || systemBaseInfo.value.logo || defaultSettings.logo || ""
  );

  // 系统名称变化时同步浏览器标题
  watch(
    displaySysName,
    (val: string) => {
      if (val) document.title = val;
    },
    { immediate: true }
  );

  /** 修改系统名称（传空串则回退到默认名称） */
  function setBrandSysName(val: string) {
    brandSysName.value = val ?? "";
  }

  /** 修改系统 Logo（base64 dataURL，传空串则清除） */
  function setBrandLogo(val: string) {
    brandLogo.value = val ?? "";
  }

  /** 清除本地自定义的品牌标识 */
  function resetBrand() {
    brandSysName.value = "";
    brandLogo.value = "";
  }

  async function fetchBaseInfo(cb: () => void) {
    // 汇报演示版: 纯前端, 不调用任何接口, 直接写死系统信息
    const data = {
      sysName: "运维管理平台",
      companyName: "",
      sysLogoFileName: "",
      version: "1.0.0",
      logo: "",
    };
    systemBaseInfo.value = data as BaseInfo;
    // 保存系统版本
    systemVersion.value = data.version ?? "";
    if (cb) {
      cb();
    }
  }

  return {
    device,
    sidebar,
    language,
    locale,
    size,
    activeTopMenu,
    toggleDevice,
    changeSize,
    changeLanguage,
    toggleSidebar,
    closeSideBar,
    openSideBar,
    activeTopMenuPath,
    systemBaseInfo,
    systemVersion,
    brandSysName,
    brandLogo,
    displaySysName,
    displayLogo,
    setBrandSysName,
    setBrandLogo,
    resetBrand,
    fetchBaseInfo,
  };
});

/**
 * 用于在组件外部（如在Pinia Store 中）使用 Pinia 提供的 store 实例。
 * 官方文档解释了如何在组件外部使用 Pinia Store：
 * https://pinia.vuejs.org/core-concepts/outside-component-usage.html#using-a-store-outside-of-a-component
 */
export function useAppStoreHook() {
  return useAppStore(store);
}
