import { SizeEnum } from "./enums/SizeEnum";
import { LayoutEnum } from "./enums/LayoutEnum";
import { ThemeEnum } from "./enums/ThemeEnum";
import { LanguageEnum } from "./enums/LanguageEnum";

const { pkg } = __APP_INFO__;

const defaultSettings: AppSettings = {
  // 系统Title
  title: "运维管理平台",
  // 默认系统 Logo（public 目录下的静态资源）
  logo: "/logo.svg",
  // 系统版本
  version: pkg.version,
  // 是否显示设置
  showSettings: true,
  // 是否显示标签视图
  tagsView: true,
  // 是否固定头部
  fixedHeader: true,
  // 是否显示侧边栏Logo
  sidebarLogo: true,
  // 布局方式，默认为左侧布局
  layout: LayoutEnum.LEFT,
  // 主题，固定使用浅色模式
  theme: ThemeEnum.LIGHT,
  size: SizeEnum.DEFAULT,
  language: LanguageEnum.ZH_CN,
  // 主题颜色
  themeColor: "#2C43FF",
  // 按钮主色（独立于主题色）
  themeColorBtnPrimary: "#2C43FF",
  // 主题颜色-成功
  themeColorSuccess: "#05D8CA",
  // 主题颜色-警告
  themeColorWarning: "#FF9A2E",
  // 主题颜色-危险
  themeColorDanger: "#FF4D4F",
  // 主题颜色-信息
  themeColorInfo: "#BDC3C9",
  // 是否开启水印
  watermarkEnabled: false,
  // 水印内容
  watermarkContent: "运维管理平台",
};

export default defaultSettings;
