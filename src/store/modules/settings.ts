import defaultSettings from "@/settings";
import { ThemeEnum } from "@/enums/ThemeEnum";
import {
  generateThemeColors,
  applyTheme,
  toggleDarkMode,
  applyAuxiliaryColors,
} from "@/utils/theme";
import { auxiliaryColors } from "@/constants/auxiliaryColors";

type SettingsValue = boolean | string;

export const useSettingsStore = defineStore("setting", () => {
  // 基本设置
  const settingsVisible = ref(false);
  // 页脚是否显示（影响表格自适应高度的底部偏移量）
  const footerVisible = ref(false);
  // 标签
  const tagsView = useStorage<boolean>("tagsView", defaultSettings.tagsView);
  // 侧边栏 Logo
  const sidebarLogo = useStorage<boolean>(
    "sidebarLogo",
    defaultSettings.sidebarLogo
  );
  // 固定头部
  const fixedHeader = useStorage<boolean>(
    "fixedHeader",
    defaultSettings.fixedHeader
  );
  // 布局
  const layout = useStorage<string>("layout", defaultSettings.layout);
  // 水印
  const watermarkEnabled = useStorage<boolean>(
    "watermarkEnabled",
    defaultSettings.watermarkEnabled
  );

  // 主题
  const themeColor = useStorage<string>(
    "themeColor",
    defaultSettings.themeColor
  );
  // 按钮主色（独立于主题色）
  const themeColorBtnPrimary = useStorage<string>(
    "themeColorBtnPrimary",
    defaultSettings.themeColorBtnPrimary
  );
  const themeColorSuccess = useStorage<string>(
    "themeColorSuccess",
    defaultSettings.themeColorSuccess
  );
  const themeColorWarning = useStorage<string>(
    "themeColorWarning",
    defaultSettings.themeColorWarning
  );
  const themeColorDanger = useStorage<string>(
    "themeColorDanger",
    defaultSettings.themeColorDanger
  );
  const themeColorInfo = useStorage<string>(
    "themeColorInfo",
    defaultSettings.themeColorInfo
  );
  // 主题，固定为浅色模式，不允许切换
  const theme = ref<string>(ThemeEnum.LIGHT);

  // 监听主题变化
  watch(
    [
      theme,
      themeColor,
      themeColorBtnPrimary,
      themeColorSuccess,
      themeColorWarning,
      themeColorDanger,
      themeColorInfo,
    ],
    ([newTheme]: any) => {
      toggleDarkMode(newTheme === ThemeEnum.DARK);
      const colors = generateThemeColors({
        primary: themeColor.value,
        success: themeColorSuccess.value,
        warning: themeColorWarning.value,
        danger: themeColorDanger.value,
        info: themeColorInfo.value,
      });
      console.log(newTheme);

      applyTheme(colors);

      // 按钮主色使用独立 CSS 变量，不跟随主题色
      document.documentElement.style.setProperty(
        "--btn-color-primary",
        themeColorBtnPrimary.value
      );

      // 应用辅助色色板
      applyAuxiliaryColors(auxiliaryColors);
    },
    { immediate: true }
  );
  // 设置更改函数
  const settingsMap: Record<string, Ref<SettingsValue>> = {
    fixedHeader,
    tagsView,
    sidebarLogo,
    layout,
    watermarkEnabled,
  };

  function changeSetting({
    key,
    value,
  }: {
    key: string;
    value: SettingsValue;
  }) {
    const setting = settingsMap[key];
    if (setting) setting.value = value;
  }

  function changeThemeColor(color: string) {
    themeColor.value = color;
  }

  function changeThemeColorBtnPrimary(color: string) {
    themeColorBtnPrimary.value = color;
  }

  function changeThemeColorSuccess(color: string) {
    themeColorSuccess.value = color;
  }

  function changeThemeColorWarning(color: string) {
    themeColorWarning.value = color;
  }

  function changeThemeColorDanger(color: string) {
    themeColorDanger.value = color;
  }

  function changeThemeColorInfo(color: string) {
    themeColorInfo.value = color;
  }

  function changeLayout(val: string) {
    layout.value = val;
  }

  /** 恢复默认设置 */
  function resetSettings() {
    themeColor.value = defaultSettings.themeColor;
    themeColorBtnPrimary.value = defaultSettings.themeColorBtnPrimary;
    themeColorSuccess.value = defaultSettings.themeColorSuccess;
    themeColorWarning.value = defaultSettings.themeColorWarning;
    themeColorDanger.value = defaultSettings.themeColorDanger;
    themeColorInfo.value = defaultSettings.themeColorInfo;
    tagsView.value = defaultSettings.tagsView;
    fixedHeader.value = defaultSettings.fixedHeader;
    sidebarLogo.value = defaultSettings.sidebarLogo;
    watermarkEnabled.value = defaultSettings.watermarkEnabled;
    layout.value = defaultSettings.layout;
  }

  return {
    settingsVisible,
    footerVisible,
    tagsView,
    fixedHeader,
    sidebarLogo,
    layout,
    themeColor,
    themeColorBtnPrimary,
    themeColorSuccess,
    themeColorWarning,
    themeColorDanger,
    themeColorInfo,
    theme,
    watermarkEnabled,
    changeSetting,
    changeThemeColor,
    changeThemeColorBtnPrimary,
    changeThemeColorSuccess,
    changeThemeColorWarning,
    changeThemeColorDanger,
    changeThemeColorInfo,
    changeLayout,
    resetSettings,
  };
});
