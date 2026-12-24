import type { RouteRecordRaw } from "vue-router";
import { constantRoutes } from "@/router";
import { store } from "@/store";

import router from "@/router";

/** 菜单路由节点(原 @/api/system/menu 的 RouteVO, 接口层已移除) */
interface RouteMetaVO {
  alwaysShow?: boolean;
  hidden?: boolean;
  icon?: string;
  keepAlive?: boolean;
  title?: string;
  params?: any;
  noCache?: boolean;
  link?: string | null;
}

interface RouteVO {
  children?: RouteVO[];
  component?: string;
  meta?: RouteMetaVO;
  name?: string;
  path?: string;
  redirect?: string;
}

const modules = import.meta.glob("../../views/**/**.vue");
const Layout = () => import("@/layout/index.vue");

export const usePermissionStore = defineStore("permission", () => {
  // 所有路由，包括静态和动态路由
  const routes = ref<RouteRecordRaw[]>([]);
  // 混合模式左侧菜单
  const mixLeftMenus = ref<RouteRecordRaw[]>([]);
  // 路由是否已加载
  const isRoutesLoaded = ref(false);

  /**
   * 生成动态路由
   *
   * 汇报演示版: 菜单前端写死, 不再请求后端
   * 1 个一级路由 /screen (大屏外壳) + 2 个二级菜单:
   * /screen/strategy-query 策略查询、/screen/device-monitor 设备监控(外链 Grafana)
   */
  function generateRoutes() {
    return new Promise<RouteRecordRaw[]>((resolve) => {
      // 前端写死的菜单（汇报演示版）：仅保留 2 个业务
      // 父级使用 views/screen/index.vue 作为大屏外壳（含 Three.js 背景 + 侧边导航 + 顶栏 + <router-view />）
      const localMenuData: RouteVO[] = [
        {
          path: "/screen",
          component: "screen/index",
          name: "/screen",
          meta: {
            title: "运维管理平台",
            icon: "",
            hidden: false,
            alwaysShow: true,
            params: null,
          },
          children: [
            {
              path: "strategy-query",
              component: "strategy-query/index",
              name: "StrategyQuery",
              meta: {
                title: "策略查询",
                icon: "查询",
                hidden: false,
                keepAlive: false,
                alwaysShow: false,
                params: null,
              },
              children: [],
            },
            {
              path: "device-monitor",
              component: "device-monitor/index",
              name: "DeviceMonitor",
              meta: {
                title: "设备监控",
                icon: "监控运维",
                hidden: false,
                keepAlive: false,
                alwaysShow: false,
                params: null,
              },
              children: [],
            },
          ],
        },
      ];

      const dynamicRoutes = transformRoutes(localMenuData);
      routes.value = constantRoutes.concat(dynamicRoutes);
      isRoutesLoaded.value = true;
      console.log(dynamicRoutes);

      resolve(dynamicRoutes);
    });
  }

  // function generateRoutes() {
  //   return new Promise<RouteRecordRaw[]>((resolve) => {
  //     let data: any[] = [
  //       // {
  //       //   path: "/codegen",
  //       //   component: "Layout",
  //       //   redirect: "/codegen/codegen",
  //       //   name: "/codegen",
  //       //   meta: {
  //       //     title: "系统工具",
  //       //     icon: "menu",
  //       //     hidden: false,
  //       //     alwaysShow: false,
  //       //     params: null,
  //       //   },
  //       //   children: [
  //       //     {
  //       //       path: "codegen",
  //       //       component: "codegen/index",
  //       //       name: "Codegen",
  //       //       meta: {
  //       //         title: "代码生成",
  //       //         icon: "code",
  //       //         hidden: false,
  //       //         keepAlive: true,
  //       //         alwaysShow: false,
  //       //         params: null,
  //       //       },
  //       //     },
  //       //   ],
  //       // },
  //       // {
  //       //   path: "/api",
  //       //   component: "Layout",
  //       //   name: "/api",
  //       //   meta: {
  //       //     title: "接口文档",
  //       //     icon: "api",
  //       //     hidden: false,
  //       //     alwaysShow: true,
  //       //     params: null,
  //       //   },
  //       //   children: [
  //       //     {
  //       //       path: "apifox",
  //       //       component: "demo/api/apifox",
  //       //       name: "Apifox",
  //       //       meta: {
  //       //         title: "Apifox",
  //       //         icon: "api",
  //       //         hidden: false,
  //       //         keepAlive: true,
  //       //         alwaysShow: false,
  //       //         params: null,
  //       //       },
  //       //     },
  //       //   ],
  //       // },
  //       // {
  //       //   path: "/doc",
  //       //   component: "Layout",
  //       //   redirect: "https://juejin.cn/post/7228990409909108793",
  //       //   name: "/doc",
  //       //   meta: {
  //       //     title: "平台文档",
  //       //     icon: "document",
  //       //     hidden: false,
  //       //     alwaysShow: false,
  //       //     params: null,
  //       //   },
  //       //   children: [
  //       //     {
  //       //       path: "internal-doc",
  //       //       component: "demo/internal-doc",
  //       //       name: "InternalDoc",
  //       //       meta: {
  //       //         title: "document",
  //       //         icon: "document",
  //       //         hidden: false,
  //       //         alwaysShow: false,
  //       //         params: null,
  //       //       },
  //       //     },
  //       //     {
  //       //       path: "https://juejin.cn/post/7228990409909108793",
  //       //       name: "Https://juejin.cn/post/7228990409909108793",
  //       //       meta: {
  //       //         title: "平台文档(外链)",
  //       //         icon: "link",
  //       //         hidden: false,
  //       //         alwaysShow: false,
  //       //         params: null,
  //       //       },
  //       //     },
  //       //   ],
  //       // },
  //       // {
  //       //   path: "/multi-level",
  //       //   component: "Layout",
  //       //   name: "/multiLevel",
  //       //   meta: {
  //       //     title: "多级菜单",
  //       //     icon: "cascader",
  //       //     hidden: false,
  //       //     alwaysShow: true,
  //       //     params: null,
  //       //   },
  //       //   children: [
  //       //     {
  //       //       path: "multi-level1",
  //       //       component: "demo/multi-level/level1",
  //       //       name: "MultiLevel1",
  //       //       meta: {
  //       //         title: "菜单一级",
  //       //         icon: "",
  //       //         hidden: false,
  //       //         alwaysShow: true,
  //       //         params: null,
  //       //       },
  //       //       children: [
  //       //         {
  //       //           path: "multi-level2",
  //       //           component: "demo/multi-level/children/level2",
  //       //           name: "MultiLevel2",
  //       //           meta: {
  //       //             title: "菜单二级",
  //       //             icon: "",
  //       //             hidden: false,
  //       //             alwaysShow: false,
  //       //             params: null,
  //       //           },
  //       //           children: [
  //       //             {
  //       //               path: "multi-level3-1",
  //       //               component: "demo/multi-level/children/children/level3-1",
  //       //               name: "MultiLevel31",
  //       //               meta: {
  //       //                 title: "菜单三级-1",
  //       //                 icon: "",
  //       //                 hidden: false,
  //       //                 keepAlive: true,
  //       //                 alwaysShow: false,
  //       //                 params: null,
  //       //               },
  //       //             },
  //       //             {
  //       //               path: "multi-level3-2",
  //       //               component: "demo/multi-level/children/children/level3-2",
  //       //               name: "MultiLevel32",
  //       //               meta: {
  //       //                 title: "菜单三级-2",
  //       //                 icon: "",
  //       //                 hidden: false,
  //       //                 keepAlive: true,
  //       //                 alwaysShow: false,
  //       //                 params: null,
  //       //               },
  //       //             },
  //       //           ],
  //       //         },
  //       //       ],
  //       //     },
  //       //   ],
  //       // },
  //       // {
  //       //   path: "/component",
  //       //   component: "Layout",
  //       //   name: "/component",
  //       //   meta: {
  //       //     title: "组件封装",
  //       //     icon: "menu",
  //       //     hidden: false,
  //       //     alwaysShow: false,
  //       //     params: null,
  //       //   },
  //       //   children: [
  //       //     {
  //       //       path: "curd",
  //       //       component: "demo/curd/index",
  //       //       name: "Curd",
  //       //       meta: {
  //       //         title: "增删改查",
  //       //         icon: "",
  //       //         hidden: false,
  //       //         keepAlive: true,
  //       //         alwaysShow: false,
  //       //         params: null,
  //       //       },
  //       //     },
  //       //     {
  //       //       path: "table-select",
  //       //       component: "demo/table-select/index",
  //       //       name: "TableSelect",
  //       //       meta: {
  //       //         title: "列表选择器",
  //       //         icon: "",
  //       //         hidden: false,
  //       //         keepAlive: true,
  //       //         alwaysShow: false,
  //       //         params: null,
  //       //       },
  //       //     },
  //       //     {
  //       //       path: "wang-editor",
  //       //       component: "demo/wang-editor",
  //       //       name: "WangEditor",
  //       //       meta: {
  //       //         title: "富文本编辑器",
  //       //         icon: "",
  //       //         hidden: false,
  //       //         keepAlive: true,
  //       //         alwaysShow: false,
  //       //         params: null,
  //       //       },
  //       //     },
  //       //     {
  //       //       path: "upload",
  //       //       component: "demo/upload",
  //       //       name: "Upload",
  //       //       meta: {
  //       //         title: "图片上传",
  //       //         icon: "",
  //       //         hidden: false,
  //       //         keepAlive: true,
  //       //         alwaysShow: false,
  //       //         params: null,
  //       //       },
  //       //     },
  //       //     {
  //       //       path: "dict-demo",
  //       //       component: "demo/dictionary",
  //       //       name: "DictDemo",
  //       //       meta: {
  //       //         title: "字典组件",
  //       //         icon: "",
  //       //         hidden: false,
  //       //         keepAlive: true,
  //       //         alwaysShow: false,
  //       //         params: null,
  //       //       },
  //       //     },
  //       //     {
  //       //       path: "icon-selector",
  //       //       component: "demo/icon-selector",
  //       //       name: "IconSelector",
  //       //       meta: {
  //       //         title: "图标选择器",
  //       //         icon: "",
  //       //         hidden: false,
  //       //         keepAlive: true,
  //       //         alwaysShow: false,
  //       //         params: null,
  //       //       },
  //       //     },
  //       //   ],
  //       // },
  //       // {
  //       //   path: "/route-param",
  //       //   component: "Layout",
  //       //   name: "/routeParam",
  //       //   meta: {
  //       //     title: "路由参数",
  //       //     icon: "el-icon-ElementPlus",
  //       //     hidden: false,
  //       //     alwaysShow: true,
  //       //     params: null,
  //       //   },
  //       //   children: [
  //       //     {
  //       //       path: "route-param-type1",
  //       //       component: "demo/route-param",
  //       //       name: "RouteParamType1",
  //       //       meta: {
  //       //         title: "参数(type=1)",
  //       //         icon: "el-icon-Star",
  //       //         hidden: false,
  //       //         keepAlive: true,
  //       //         alwaysShow: false,
  //       //         params: {
  //       //           type: "1",
  //       //         },
  //       //       },
  //       //     },
  //       //     {
  //       //       path: "route-param-type2",
  //       //       component: "demo/route-param",
  //       //       name: "RouteParamType2",
  //       //       meta: {
  //       //         title: "参数(type=2)",
  //       //         icon: "el-icon-StarFilled",
  //       //         hidden: false,
  //       //         keepAlive: true,
  //       //         alwaysShow: false,
  //       //         params: {
  //       //           type: "2",
  //       //         },
  //       //       },
  //       //     },
  //       //   ],
  //       // },
  //       // {
  //       //   path: "/function",
  //       //   component: "Layout",
  //       //   name: "/function",
  //       //   meta: {
  //       //     title: "功能演示",
  //       //     icon: "menu",
  //       //     hidden: false,
  //       //     alwaysShow: false,
  //       //     params: null,
  //       //   },
  //       //   children: [
  //       //     {
  //       //       path: "icon-demo",
  //       //       component: "demo/icons",
  //       //       name: "IconDemo",
  //       //       meta: {
  //       //         title: "Icons",
  //       //         icon: "el-icon-Notification",
  //       //         hidden: false,
  //       //         keepAlive: true,
  //       //         alwaysShow: false,
  //       //         params: null,
  //       //       },
  //       //     },
  //       //     {
  //       //       path: "/function/websocket",
  //       //       component: "demo/websocket",
  //       //       name: "/function/websocket",
  //       //       meta: {
  //       //         title: "Websocket",
  //       //         icon: "",
  //       //         hidden: false,
  //       //         keepAlive: true,
  //       //         alwaysShow: false,
  //       //         params: null,
  //       //       },
  //       //     },
  //       //     {
  //       //       path: "other/:id",
  //       //       component: "demo/other",
  //       //       name: "Other/:id",
  //       //       meta: {
  //       //         title: "敬请期待...",
  //       //         icon: "",
  //       //         hidden: false,
  //       //         alwaysShow: false,
  //       //         params: null,
  //       //       },
  //       //     },
  //       //   ],
  //       // },
  //       // 流量采集还原
  //       {
  //         path: "/trafficCollectionRestoration",
  //         component: "Layout",
  //         name: "/trafficCollectionRestoration",
  //         redirect: "/trafficCollectionRestoration/statisticalAnalysis",
  //         meta: {
  //           title: "流量采集还原",
  //           icon: "流量",
  //           hidden: false,
  //           alwaysShow: true,
  //           params: null,
  //         },
  //         children: [
  //           {
  //             path: "statisticalAnalysis",
  //             component:
  //               "traffic-collection-restoration/statistical-analysis/Index",
  //             name: "StatisticalAnalysisTraffic",
  //             meta: {
  //               title: "流量还原统计分析",
  //               icon: "统计分析",
  //               hidden: false,
  //               alwaysShow: true,
  //               params: null,
  //             },
  //           },
  //           {
  //             path: "record",
  //             component: "traffic-collection-restoration/record/Index",
  //             name: "Record",
  //             meta: {
  //               title: "流量还原记录",
  //               icon: "记录",
  //               hidden: false,
  //               alwaysShow: true,
  //               params: null,
  //             },
  //           },
  //           {
  //             path: "visited",
  //             component: "traffic-collection-restoration/visited/Index",
  //             name: "Visited",
  //             meta: {
  //               title: "加密流量访问行为记录",
  //               icon: "域名访问行为",
  //               hidden: false,
  //               alwaysShow: true,
  //               params: null,
  //             },
  //           },

  //           {
  //             path: "dataLog",
  //             component: "traffic-collection-restoration/data-log/Index",
  //             name: "DataLog",
  //             meta: {
  //               title: "数据传输统计日志",
  //               icon: "数据传输",
  //               hidden: false,
  //               alwaysShow: true,
  //               params: null,
  //             },
  //           },
  //           {
  //             path: "aigc",
  //             component: "traffic-collection-restoration/aigc/Index",
  //             name: "AIGC",
  //             meta: {
  //               title: "AIGC监测记录",
  //               icon: "AIGC",
  //               hidden: false,
  //               alwaysShow: true,
  //               params: null,
  //             },
  //           },
  //           {
  //             path: "keyBusiness",
  //             component: "traffic-collection-restoration/key-business/Index",
  //             name: "KeyBusiness",
  //             meta: {
  //               title: "重点业务监测记录",
  //               icon: "重点业务",
  //               hidden: false,
  //               alwaysShow: true,
  //               params: null,
  //             },
  //           },
  //         ],
  //       },
  //       // 网络资源爬取
  //       {
  //         path: "/networkResourceCrawling",
  //         // redirect: "/networkResourceCrawling/statisticalAnalysis",
  //         redirect: "/networkResourceCrawling/taskConfig",

  //         component: "Layout",
  //         name: "/network-resource-crawling",
  //         meta: {
  //           title: "网络资源爬取",
  //           icon: "服务爬取",
  //           hidden: false,
  //           alwaysShow: true,
  //           params: null,
  //         },
  //         children: [
  //           {
  //             path: "statisticalAnalysis",
  //             component: "network-resource-crawling/statistical-analysis/Index",
  //             name: "StatisticalAnalysisNet",
  //             meta: {
  //               title: "网络资源爬取统计分析",
  //               icon: "统计分析",
  //               hidden: false,
  //               alwaysShow: true,
  //               params: null,
  //             },
  //           },
  //           // {
  //           //   path: "taskConfig",
  //           //   component: "network-resource-crawling/task-config/Index",
  //           //   name: "TaskConfig",
  //           //   meta: {
  //           //     title: "爬取任务配置",
  //           //     icon: "任务配置",
  //           //     hidden: false,
  //           //     alwaysShow: true,
  //           //     params: null,
  //           //   },
  //           // },
  //           {
  //             path: "fileRecord",
  //             component: "network-resource-crawling/file-record/Index",
  //             name: "FileRecord",
  //             meta: {
  //               title: "文本爬取记录",
  //               icon: "文本",
  //               hidden: false,
  //               alwaysShow: true,
  //               params: null,
  //             },
  //           },
  //           {
  //             path: "pictureRecord",
  //             component: "network-resource-crawling/picture-record/Index",
  //             name: "PictureRecord",
  //             meta: {
  //               title: "图片爬取记录",
  //               icon: "图片",
  //               hidden: false,
  //               alwaysShow: true,
  //               params: null,
  //             },
  //           },
  //           {
  //             path: "audioRecord",
  //             component: "network-resource-crawling/audio-record/Index",
  //             name: "AudioRecord",
  //             meta: {
  //               title: "音频爬取记录",
  //               icon: "音频",
  //               hidden: false,
  //               alwaysShow: true,
  //               params: null,
  //             },
  //           },
  //           {
  //             path: "videoRecord",
  //             component: "network-resource-crawling/video-record/Index",
  //             name: "VideoRecord",
  //             meta: {
  //               title: "视频爬取记录",
  //               icon: "视频",
  //               hidden: false,
  //               alwaysShow: true,
  //               params: null,
  //             },
  //           },
  //           // {
  //           //   path: "abroadIntelligenceCrawling",
  //           //   component:
  //           //     "network-resource-crawling/abroad-intelligence-crawling/Index",
  //           //   name: "AbroadIntelligenceCrawling",
  //           //   meta: {
  //           //     title: "跨境情报爬取",
  //           //     icon: "",
  //           //     hidden: false,
  //           //     alwaysShow: true,
  //           //     params: null,
  //           //   },
  //           // },
  //           // v1.0.1
  //           {
  //             path: "commandTrack",
  //             component: "network-resource-crawling/command-track/Index",
  //             name: "CommandTrack",
  //             meta: {
  //               title: "违法违规重点检测指令跟踪",
  //               icon: "跟踪",
  //               hidden: false,
  //               alwaysShow: true,
  //               params: null,
  //             },
  //           },
  //         ],
  //       },

  //       // 有害信息检测
  //       {
  //         path: "/illegalMonitoring",
  //         component: "Layout",
  //         name: "/illegalMonitoring",
  //         // redirect: "/illegalMonitoring/statisticalAnalysis",
  //         redirect: "/illegalMonitoring/text/result",

  //         meta: {
  //           title: "有害信息检测",
  //           icon: "企业违法违规概况",
  //           hidden: false,
  //           alwaysShow: true,
  //           params: null,
  //         },
  //         children: [
  //           // {
  //           //   path: "statisticalAnalysis",
  //           //   component: "illegal-monitoring/statistical-analysis/Index",
  //           //   name: "StatisticalAnalysisIll",
  //           //   meta: {
  //           //     title: "违法违规统计分析",
  //           //     icon: "",
  //           //     hidden: false,
  //           //     alwaysShow: true,
  //           //     params: null,
  //           //   },
  //           // },
  //           {
  //             path: "text",
  //             redirect: "/illegalMonitoring/text/result",
  //             name: "/text",
  //             meta: {
  //               title: "文本检测",
  //               icon: "文本",
  //               hidden: false,
  //               alwaysShow: true,
  //               params: null,
  //             },
  //             children: [
  //               {
  //                 path: "statisticalAnalysis",
  //                 component:
  //                   "illegal-monitoring/text/statistical-analysis/Index",
  //                 name: "StatisticalAnalysisText",
  //                 meta: {
  //                   title: "文本检测统计分析",
  //                   icon: "统计分析",
  //                   hidden: false,
  //                   alwaysShow: true,
  //                   params: null,
  //                 },
  //               },
  //               {
  //                 path: "result",
  //                 component: "illegal-monitoring/text/result/Index",
  //                 name: "TextResult",
  //                 meta: {
  //                   title: "文本检测结果",
  //                   icon: "文本",
  //                   hidden: false,
  //                   alwaysShow: true,
  //                   params: null,
  //                 },
  //               },
  //               // {
  //               //   path: "engineConfig",
  //               //   component: "illegal-monitoring/text/engine-config/Index",
  //               //   name: "TextEngineConfig",
  //               //   meta: {
  //               //     title: "文本检测引擎配置",
  //               //     icon: "",
  //               //     hidden: false,
  //               //     alwaysShow: true,
  //               //     params: null,
  //               //   },
  //               // },
  //             ],
  //           },
  //           {
  //             path: "picture",
  //             // redirect: "/illegalMonitoring/picture/statisticalAnalysis",
  //             redirect: "/illegalMonitoring/picture/result",

  //             name: "/picture",
  //             meta: {
  //               title: "图片检测",
  //               icon: "图片",
  //               hidden: false,
  //               alwaysShow: true,
  //               params: null,
  //             },
  //             children: [
  //               {
  //                 path: "statisticalAnalysis",
  //                 component:
  //                   "illegal-monitoring/picture/statistical-analysis/Index",
  //                 name: "StatisticalAnalysisPicture",
  //                 meta: {
  //                   title: "图片检测统计分析",
  //                   icon: "统计分析",
  //                   hidden: false,
  //                   alwaysShow: true,
  //                   params: null,
  //                 },
  //               },

  //               {
  //                 path: "result",
  //                 component: "illegal-monitoring/picture/result/Index",
  //                 name: "PictureResult",
  //                 meta: {
  //                   title: "图片检测结果",
  //                   icon: "图片",
  //                   hidden: false,
  //                   alwaysShow: true,
  //                   params: null,
  //                 },
  //               },
  //               // {
  //               //   path: "engineConfig",
  //               //   component: "illegal-monitoring/picture/engine-config/Index",
  //               //   name: "EngineConfig",
  //               //   meta: {
  //               //     title: "图片检测引擎配置",
  //               //     icon: "",
  //               //     hidden: false,
  //               //     alwaysShow: true,
  //               //     params: null,
  //               //   },
  //               // },
  //             ],
  //           },
  //           {
  //             path: "audio",
  //             // redirect: "/illegalMonitoring/audio/statisticalAnalysis",
  //             redirect: "/illegalMonitoring/audio/result",

  //             name: "/audio",
  //             meta: {
  //               title: "音频检测",
  //               icon: "音频",
  //               hidden: false,
  //               alwaysShow: true,
  //               params: null,
  //             },
  //             children: [
  //               {
  //                 path: "statisticalAnalysis",
  //                 component:
  //                   "illegal-monitoring/audio/statistical-analysis/Index",
  //                 name: "StatisticalAnalysisAudio",
  //                 meta: {
  //                   title: "音频检测统计分析",
  //                   icon: "统计分析",
  //                   hidden: false,
  //                   alwaysShow: true,
  //                   params: null,
  //                 },
  //               },
  //               {
  //                 path: "result",
  //                 component: "illegal-monitoring/audio/result/Index",
  //                 name: "AudioResult",
  //                 meta: {
  //                   title: "音频检测结果",
  //                   icon: "音频",
  //                   hidden: false,
  //                   alwaysShow: true,
  //                   params: null,
  //                 },
  //               },
  //               // {
  //               //   path: "engineConfig",
  //               //   component: "illegal-monitoring/audio/engine-config/Index",
  //               //   name: "EngineConfig",
  //               //   meta: {
  //               //     title: "音频检测引擎配置",
  //               //     icon: "",
  //               //     hidden: false,
  //               //     alwaysShow: true,
  //               //     params: null,
  //               //   },
  //               // },
  //             ],
  //           },
  //           {
  //             path: "video",
  //             redirect: "/illegalMonitoring/video/result",
  //             name: "/video",
  //             meta: {
  //               title: "视频检测",
  //               icon: "视频",
  //               hidden: false,
  //               alwaysShow: true,
  //               params: null,
  //             },
  //             children: [
  //               {
  //                 path: "statisticalAnalysis",
  //                 component:
  //                   "illegal-monitoring/video/statistical-analysis/Index",
  //                 name: "StatisticalAnalysisVideo",
  //                 meta: {
  //                   title: "视频检测统计分析",
  //                   icon: "统计分析",
  //                   hidden: false,
  //                   alwaysShow: true,
  //                   params: null,
  //                 },
  //               },
  //               {
  //                 path: "result",
  //                 component: "illegal-monitoring/video/result/Index",
  //                 name: "VideoResult",
  //                 meta: {
  //                   title: "视频检测结果",
  //                   icon: "视频",
  //                   hidden: false,
  //                   alwaysShow: true,
  //                   params: null,
  //                 },
  //               },
  //               // {
  //               //   path: "engineConfig",
  //               //   component: "illegal-monitoring/video/engine-config/Index",
  //               //   name: "EngineConfig",
  //               //   meta: {
  //               //     title: "视频检测引擎配置",
  //               //     icon: "",
  //               //     hidden: false,
  //               //     alwaysShow: true,
  //               //     params: null,
  //               //   },
  //               // },
  //             ],
  //           },
  //         ],
  //       },

  //       // 深度合成伪造检测
  //       {
  //         path: "/deepFakeMonitoring",
  //         component: "Layout",
  //         name: "/deepFakeMonitoring",
  //         // redirect: "/illegalMonitoring/statisticalAnalysis",
  //         redirect: "/deepFakeMonitoring/picture/result",

  //         meta: {
  //           title: "深度合成伪造检测",
  //           icon: "合成",
  //           hidden: false,
  //           alwaysShow: true,
  //           params: null,
  //         },
  //         children: [
  //           // {
  //           //   path: "statisticalAnalysis",
  //           //   component: "illegal-monitoring/statistical-analysis/Index",
  //           //   name: "StatisticalAnalysisIll",
  //           //   meta: {
  //           //     title: "违法违规统计分析",
  //           //     icon: "",
  //           //     hidden: false,
  //           //     alwaysShow: true,
  //           //     params: null,
  //           //   },
  //           // },
  //           // {
  //           //   path: "text",
  //           //   redirect: "/deepFakeMonitoring/text/result",
  //           //   name: "/text1",
  //           //   meta: {
  //           //     title: "文本检测",
  //           //     icon: "文本",
  //           //     hidden: false,
  //           //     alwaysShow: true,
  //           //     params: null,
  //           //   },
  //           //   children: [
  //           //     {
  //           //       path: "statisticalAnalysis",
  //           //       component:
  //           //         "deep-fake-monitoring/text/statistical-analysis/Index",
  //           //       name: "StatisticalAnalysisText1",
  //           //       meta: {
  //           //         title: "文本检测统计分析",
  //           //         icon: "统计分析",
  //           //         hidden: false,
  //           //         alwaysShow: true,
  //           //         params: null,
  //           //       },
  //           //     },
  //           //     {
  //           //       path: "result",
  //           //       component: "deep-fake-monitoring/text/result/Index",
  //           //       name: "TextResult1",
  //           //       meta: {
  //           //         title: "文本检测结果",
  //           //         icon: "文本",
  //           //         hidden: false,
  //           //         alwaysShow: true,
  //           //         params: null,
  //           //       },
  //           //     },
  //           //     // {
  //           //     //   path: "engineConfig",
  //           //     //   component: "illegal-monitoring/text/engine-config/Index",
  //           //     //   name: "TextEngineConfig",
  //           //     //   meta: {
  //           //     //     title: "文本检测引擎配置",
  //           //     //     icon: "",
  //           //     //     hidden: false,
  //           //     //     alwaysShow: true,
  //           //     //     params: null,
  //           //     //   },
  //           //     // },
  //           //   ],
  //           // },
  //           {
  //             path: "picture",
  //             // redirect: "/illegalMonitoring/picture/statisticalAnalysis",
  //             redirect: "/deepFakeMonitoring/picture/result",

  //             name: "/picture1",
  //             meta: {
  //               title: "图片检测",
  //               icon: "图片",
  //               hidden: false,
  //               alwaysShow: true,
  //               params: null,
  //             },
  //             children: [
  //               {
  //                 path: "statisticalAnalysis",
  //                 component:
  //                   "deep-fake-monitoring/picture/statistical-analysis/Index",
  //                 name: "StatisticalAnalysisPicture1",
  //                 meta: {
  //                   title: "图片检测统计分析",
  //                   icon: "统计分析",
  //                   hidden: false,
  //                   alwaysShow: true,
  //                   params: null,
  //                 },
  //               },

  //               {
  //                 path: "result",
  //                 component: "deep-fake-monitoring/picture/result/Index",
  //                 name: "PictureResult1",
  //                 meta: {
  //                   title: "图片检测结果",
  //                   icon: "图片",
  //                   hidden: false,
  //                   alwaysShow: true,
  //                   params: null,
  //                 },
  //               },
  //               // {
  //               //   path: "engineConfig",
  //               //   component: "illegal-monitoring/picture/engine-config/Index",
  //               //   name: "EngineConfig",
  //               //   meta: {
  //               //     title: "图片检测引擎配置",
  //               //     icon: "",
  //               //     hidden: false,
  //               //     alwaysShow: true,
  //               //     params: null,
  //               //   },
  //               // },
  //             ],
  //           },
  //           {
  //             path: "audio",
  //             // redirect: "/illegalMonitoring/audio/statisticalAnalysis",
  //             redirect: "/deepFakeMonitoring/audio/result",

  //             name: "/audio1",
  //             meta: {
  //               title: "音频检测",
  //               icon: "音频",
  //               hidden: false,
  //               alwaysShow: true,
  //               params: null,
  //             },
  //             children: [
  //               {
  //                 path: "statisticalAnalysis",
  //                 component:
  //                   "deep-fake-monitoring/audio/statistical-analysis/Index",
  //                 name: "StatisticalAnalysisAudio1",
  //                 meta: {
  //                   title: "音频检测统计分析",
  //                   icon: "统计分析",
  //                   hidden: false,
  //                   alwaysShow: true,
  //                   params: null,
  //                 },
  //               },
  //               {
  //                 path: "result",
  //                 component: "deep-fake-monitoring/audio/result/Index",
  //                 name: "AudioResult1",
  //                 meta: {
  //                   title: "音频检测结果",
  //                   icon: "音频",
  //                   hidden: false,
  //                   alwaysShow: true,
  //                   params: null,
  //                 },
  //               },
  //               // {
  //               //   path: "engineConfig",
  //               //   component: "illegal-monitoring/audio/engine-config/Index",
  //               //   name: "EngineConfig",
  //               //   meta: {
  //               //     title: "音频检测引擎配置",
  //               //     icon: "",
  //               //     hidden: false,
  //               //     alwaysShow: true,
  //               //     params: null,
  //               //   },
  //               // },
  //             ],
  //           },
  //           {
  //             path: "video",
  //             redirect: "/deepFakeMonitoring/video/result",
  //             name: "/video1",
  //             meta: {
  //               title: "视频检测",
  //               icon: "视频",
  //               hidden: false,
  //               alwaysShow: true,
  //               params: null,
  //             },
  //             children: [
  //               {
  //                 path: "statisticalAnalysis",
  //                 component:
  //                   "deep-fake-monitoring/video/statistical-analysis/Index",
  //                 name: "StatisticalAnalysisVideo1",
  //                 meta: {
  //                   title: "视频检测统计分析",
  //                   icon: "统计分析",
  //                   hidden: false,
  //                   alwaysShow: true,
  //                   params: null,
  //                 },
  //               },
  //               {
  //                 path: "result",
  //                 component: "deep-fake-monitoring/video/result/Index",
  //                 name: "VideoResult1",
  //                 meta: {
  //                   title: "视频检测结果",
  //                   icon: "视频",
  //                   hidden: false,
  //                   alwaysShow: true,
  //                   params: null,
  //                 },
  //               },
  //               // {
  //               //   path: "engineConfig",
  //               //   component: "illegal-monitoring/video/engine-config/Index",
  //               //   name: "EngineConfig",
  //               //   meta: {
  //               //     title: "视频检测引擎配置",
  //               //     icon: "",
  //               //     hidden: false,
  //               //     alwaysShow: true,
  //               //     params: null,
  //               //   },
  //               // },
  //             ],
  //           },
  //         ],
  //       },

  //       // 跨境通信检测
  //       {
  //         path: "/crossBorderCommunicationSecurityMonitoring",
  //         component: "Layout",
  //         name: "/crossBorderCommunicationSecurityMonitoring",
  //         redirect: "/crossBorderCommunicationMonitoring/reult",
  //         meta: {
  //           title: "跨境通信安全监测",
  //           icon: "网络数据防泄漏系统",
  //           hidden: false,
  //           alwaysShow: true,
  //           params: null,
  //         },
  //         children: [
  //           {
  //             path: "/crossBorderCommunicationMonitoring",
  //             name: "/crossBorderCommunicationMonitoring",
  //             redirect:
  //               "/crossBorderCommunicationMonitoring/statisticalAnalysis",
  //             meta: {
  //               title: "跨境通信监测",
  //               icon: "网络数据防泄漏系统",
  //               hidden: false,
  //               alwaysShow: true,
  //               params: null,
  //             },
  //             children: [
  //               {
  //                 path: "statisticalAnalysis",
  //                 component:
  //                   "cross-border-communication-monitoring/statisticalAnalysis/Index",
  //                 name: "CrossBorderCommunicationMonitoringStatisticalAnalysis",
  //                 meta: {
  //                   title: "跨境通信检测统计分析",
  //                   icon: "统计分析",
  //                   hidden: false,
  //                   alwaysShow: true,
  //                   params: null,
  //                 },
  //               },
  //               {
  //                 path: "result",
  //                 component:
  //                   "cross-border-communication-monitoring/result/Index",
  //                 name: "CrossBorderCommunicationMonitoringResult",
  //                 meta: {
  //                   title: "跨境通信检测结果",
  //                   icon: "网络数据防泄漏系统",
  //                   hidden: false,
  //                   alwaysShow: true,
  //                   params: null,
  //                 },
  //               },
  //               {
  //                 path: "proxyNode",
  //                 component:
  //                   "cross-border-communication-monitoring/proxy-node/Index",
  //                 name: "CrossBorderCommunicationMonitoringProxyNode",
  //                 meta: {
  //                   title: "跨境代理节点",
  //                   icon: "网络数据防泄漏系统",
  //                   hidden: false,
  //                   alwaysShow: true,
  //                   params: null,
  //                 },
  //               },

  //               {
  //                 path: "illegalWebsite",
  //                 component:
  //                   "cross-border-communication-monitoring/illegal-website/Index",
  //                 name: "CrossBorderCommunicationMonitoringIllegalWebsite",
  //                 meta: {
  //                   title: "跨境违法网站访问记录",
  //                   icon: "网络数据防泄漏系统",
  //                   hidden: false,
  //                   alwaysShow: true,
  //                   params: null,
  //                 },
  //               },
  //             ],
  //           },

  //           {
  //             path: "/trafficNSMonitoring",
  //             name: "/trafficNSMonitoring",
  //             redirect: "/trafficNSMonitoring/ds",
  //             meta: {
  //               title: "加密流量安全监测",
  //               icon: "加密",
  //               hidden: false,
  //               alwaysShow: true,
  //               params: null,
  //             },
  //             children: [
  //               {
  //                 path: "ds",
  //                 component:
  //                   "cross-border-communication-security-monitoring/traffic/DS/Index",
  //                 name: "TrafficDSMonitoringStatisticalAnalysis",
  //                 meta: {
  //                   title: "加密流量数据安全监测记录",
  //                   icon: "数据安全",
  //                   hidden: false,
  //                   alwaysShow: true,
  //                   params: null,
  //                 },
  //               },
  //               {
  //                 path: "ns",
  //                 component:
  //                   "cross-border-communication-security-monitoring/traffic/NS/Index",
  //                 name: "TrafficNSMonitoringRecord",
  //                 meta: {
  //                   title: "加密流量网络安全监测记录",
  //                   icon: "网络安全",
  //                   hidden: false,
  //                   alwaysShow: true,
  //                   params: null,
  //                 },
  //               },
  //             ],
  //           },

  //           {
  //             path: "/crossBorderDSMonitoring",
  //             name: "/crossBorderDSMonitoring",
  //             redirect: "/crossBorderDSMonitoring/statisticalAnalysis",
  //             meta: {
  //               title: "跨境数据安全监测",
  //               icon: "数据安全",
  //               hidden: false,
  //               alwaysShow: true,
  //               params: null,
  //             },
  //             children: [
  //               {
  //                 path: "statisticalAnalysis",
  //                 component:
  //                   "cross-border-communication-security-monitoring/DS/statisticalAnalysis/Index",
  //                 name: "CrossBorderDSMonitoringStatisticalAnalysis",
  //                 meta: {
  //                   title: "跨境数据安全分析",
  //                   icon: "统计分析",
  //                   hidden: false,
  //                   alwaysShow: true,
  //                   params: null,
  //                 },
  //               },
  //               {
  //                 path: "record",
  //                 component:
  //                   "cross-border-communication-security-monitoring/DS/record/Index",
  //                 name: "CrossBorderDSMonitoringRecord",
  //                 meta: {
  //                   title: "跨境数据安全威胁监测记录",
  //                   icon: "网络数据防泄漏系统",
  //                   hidden: false,
  //                   alwaysShow: true,
  //                   params: null,
  //                 },
  //               },
  //             ],
  //           },

  //           {
  //             path: "/crossBorderNSMonitoring",
  //             name: "/crossBorderNSMonitoring",
  //             redirect: "/crossBorderNSMonitoring/statisticalAnalysis",
  //             meta: {
  //               title: "跨境网络安全监测",
  //               icon: "网络安全",
  //               hidden: false,
  //               alwaysShow: true,
  //               params: null,
  //             },
  //             children: [
  //               {
  //                 path: "statisticalAnalysis",
  //                 component:
  //                   "cross-border-communication-security-monitoring/NS/statisticalAnalysis/Index",
  //                 name: "CrossBorderNSMonitoringStatisticalAnalysis",
  //                 meta: {
  //                   title: "跨境网络安全分析",
  //                   icon: "统计分析",
  //                   hidden: false,
  //                   alwaysShow: true,
  //                   params: null,
  //                 },
  //               },
  //               {
  //                 path: "record",
  //                 component:
  //                   "cross-border-communication-security-monitoring/NS/record/Index",
  //                 name: "CrossBorderNSMonitoringRecord",
  //                 meta: {
  //                   title: "跨境网络安全威胁监测记录",
  //                   icon: "网络数据防泄漏系统",
  //                   hidden: false,
  //                   alwaysShow: true,
  //                   params: null,
  //                 },
  //               },
  //             ],
  //           },
  //           // {
  //           //   path: "user",
  //           //   component:
  //           //     "cross-border-communication-security-monitoring/user/Index",
  //           //   name: "CrossBorderUser",
  //           //   meta: {
  //           //     title: "跨境用户画像",
  //           //     icon: "用户画像",
  //           //     hidden: false,
  //           //     alwaysShow: true,
  //           //     params: null,
  //           //   },
  //           // },
  //         ],
  //       },

  //       // 知识库管理
  //       {
  //         path: "/knowledgeBase",
  //         component: "Layout",
  //         name: "/knowledgeBase",
  //         redirect: "/knowledgeBase/others",
  //         meta: {
  //           title: "知识库管理",
  //           icon: "cascader",
  //           hidden: false,
  //           alwaysShow: true,
  //           params: null,
  //         },
  //         children: [
  //           {
  //             path: "others",
  //             component: "knowledge-base/others/Index",
  //             name: "KnowledgeBaseOthers",
  //             meta: {
  //               title: "跨境通信情报库(其他类)",
  //               icon: "",
  //               hidden: false,
  //               alwaysShow: true,
  //               params: null,
  //             },
  //           },
  //           {
  //             path: "service",
  //             component: "knowledge-base/service/Index",
  //             name: "KnowledgeBaseService",
  //             meta: {
  //               title: "跨境通信情报库(服务类)",
  //               icon: "",
  //               hidden: false,
  //               alwaysShow: true,
  //               params: null,
  //             },
  //           },

  //           {
  //             path: "illegalSampleStore",
  //             component: "knowledge-base/illegal-sample-store/Index",
  //             name: "KnowledgeBaseSampleStore",
  //             meta: {
  //               title: "违法违规样本库",
  //               icon: "生物样本库",
  //               hidden: false,
  //               alwaysShow: true,
  //               params: null,
  //             },
  //           },
  //         ],
  //       },

  //       // 日志记录上报
  //       {
  //         path: "/logUpdate",
  //         component: "Layout",
  //         name: "/logUpdate",
  //         redirect: "/logUpdate/illegalMonitoringRecord",
  //         meta: {
  //           title: "日志记录上报",
  //           icon: "日志记录上报",
  //           hidden: false,
  //           alwaysShow: true,
  //           params: null,
  //         },
  //         children: [
  //           {
  //             path: "statisticalAnalysis",
  //             component: "log-update/statisticalAnalysis/Index",
  //             name: "LogUpdateStatisticalAnalysis",
  //             meta: {
  //               title: "日志上报统计分析",
  //               icon: "统计分析",
  //               hidden: false,
  //               alwaysShow: true,
  //               params: null,
  //             },
  //           },
  //           {
  //             path: "illegalMonitoringRecordInfo",
  //             component: "log-update/illegal-monitoring-record-info/Index",
  //             name: "LogUpdateIllegalMonitoringRecordInfo",
  //             meta: {
  //               title: "违法违规监测详细记录",
  //               icon: "违法违规监测详细记录",
  //               hidden: false,
  //               alwaysShow: true,
  //               params: null,
  //             },
  //           },

  //           {
  //             path: "sampleRecord",
  //             component: "log-update/sample-record/Index",
  //             name: "LogUpdateSampleRecord",
  //             meta: {
  //               title: "违法违规监测样本上报记录",
  //               icon: "违法违规监测样本上报记录",
  //               hidden: false,
  //               alwaysShow: true,
  //               params: null,
  //             },
  //           },
  //           {
  //             path: "serviceRecord",
  //             component: "log-update/service-record/Index",
  //             name: "LogUpdateServiceRecord",
  //             meta: {
  //               title: "跨境情报上报记录(服务类)",
  //               icon: "",
  //               hidden: false,
  //               alwaysShow: true,
  //               params: null,
  //             },
  //           },
  //           {
  //             path: "othersRecord",
  //             component: "log-update/others-record/Index",
  //             name: "LogUpdateOthersRecord",
  //             meta: {
  //               title: "跨境情报上报记录(其他类)",
  //               icon: "",
  //               hidden: false,
  //               alwaysShow: true,
  //               params: null,
  //             },
  //           },
  //           {
  //             path: "crossBorderCommunicatingMonitoringRecord",
  //             component:
  //               "log-update/cross-border-communicating-monitoring-record/Index",
  //             name: "LogUpdateCrossBorderCommunicatingMonitoringRecord",
  //             meta: {
  //               title: "跨境通信监测记录",
  //               icon: "跨境通信监测记录",
  //               hidden: false,
  //               alwaysShow: true,
  //               params: null,
  //             },
  //           },

  //           // {
  //           //   path: "hitResult",
  //           //   component: "log-update/hit-result/Index",
  //           //   name: "LogUpdateHitResult",
  //           //   meta: {
  //           //     title: "鉴伪命中结果上报",
  //           //     icon: "鉴伪",
  //           //     hidden: false,
  //           //     alwaysShow: true,
  //           //     params: null,
  //           //   },
  //           // },
  //           {
  //             path: "restoreLog",
  //             component: "log-update/restore-log/Index",
  //             name: "RestoreLog",
  //             meta: {
  //               title: "流量日志上报记录",
  //               icon: "流量",
  //               hidden: false,
  //               alwaysShow: true,
  //               params: null,
  //             },
  //           },
  //           {
  //             path: "aigcLog",
  //             component: "log-update/aigc/Index",
  //             name: "AigcLog",
  //             meta: {
  //               title: "AIGC监测上报记录",
  //               icon: "AIGC",
  //               hidden: false,
  //               alwaysShow: true,
  //               params: null,
  //             },
  //           },
  //           {
  //             path: "keyBusinessLog",
  //             component: "log-update/key-business/Index",
  //             name: "KeyBusinessLog",
  //             meta: {
  //               title: "重点业务监测日志上报记录",
  //               icon: "重点业务",
  //               hidden: false,
  //               alwaysShow: true,
  //               params: null,
  //             },
  //           },

  //           // {
  //           //   path: "deviceRunningStatus",
  //           //   component: "log-update/device-running-status/Index",
  //           //   name: "DeviceRunningStatus",
  //           //   meta: {
  //           //     title: "设备运行状态上报记录",
  //           //     icon: "设备",
  //           //     hidden: false,
  //           //     alwaysShow: true,
  //           //     params: null,
  //           //   },
  //           // },

  //           // {
  //           //   path: "programRunningStatus",
  //           //   component: "log-update/program-running-status/Index",
  //           //   name: "ProgramRunningStatus",
  //           //   meta: {
  //           //     title: "程序运行状态上报记录",
  //           //     icon: "程序",
  //           //     hidden: false,
  //           //     alwaysShow: true,
  //           //     params: null,
  //           //   },
  //           // },

  //           // {
  //           //   path: "base",
  //           //   component: "log-update/base/Index",
  //           //   name: "LogUpdateBase",
  //           //   meta: {
  //           //     title: "基础情况上报",
  //           //     icon: "基础情况",
  //           //     hidden: false,
  //           //     alwaysShow: true,
  //           //     params: null,
  //           //   },
  //           // },

  //           // {
  //           //   path: "network",
  //           //   component: "log-update/network/Index",
  //           //   name: "LogUpdateNetwork",
  //           //   meta: {
  //           //     title: "互联网流量统计上报",
  //           //     icon: "互联网",
  //           //     hidden: false,
  //           //     alwaysShow: true,
  //           //     params: null,
  //           //   },
  //           // },

  //           // {
  //           //   path: "restoreTraffic",
  //           //   component: "log-update/restore-traffic/Index",
  //           //   name: "LogUpdateRestoreTraffic",
  //           //   meta: {
  //           //     title: "还原流量统计上报",
  //           //     icon: "流量",
  //           //     hidden: false,
  //           //     alwaysShow: true,
  //           //     params: null,
  //           //   },
  //           // },

  //           // {
  //           //   path: "restoreFileSize",
  //           //   component: "log-update/restore-file-size/Index",
  //           //   name: "LogUpdateRestoreFileSize",
  //           //   meta: {
  //           //     title: "还原文件大小上报",
  //           //     icon: "文件Size",
  //           //     hidden: false,
  //           //     alwaysShow: true,
  //           //     params: null,
  //           //   },
  //           // },

  //           // {
  //           //   path: "matchingResult",
  //           //   component: "log-update/matching-result/Index",
  //           //   name: "LogUpdateMatchingResult",
  //           //   meta: {
  //           //     title: "匹配结果统计上报",
  //           //     icon: "匹配结果",
  //           //     hidden: false,
  //           //     alwaysShow: true,
  //           //     params: null,
  //           //   },
  //           // },

  //           // {
  //           //   path: "face",
  //           //   component: "log-update/face/Index",
  //           //   name: "LogUpdateFace",
  //           //   meta: {
  //           //     title: "含特定人脸内容数量上报",
  //           //     icon: "人脸识别",
  //           //     hidden: false,
  //           //     alwaysShow: true,
  //           //     params: null,
  //           //   },
  //           // },

  //           // {
  //           //   path: "specificPersonCount",
  //           //   component: "log-update/specific-person-count/Index",
  //           //   name: "LogUpdateSpecificPersonCount",
  //           //   meta: {
  //           //     title: "特定人物数量上报",
  //           //     icon: "人物数量",
  //           //     hidden: false,
  //           //     alwaysShow: true,
  //           //     params: null,
  //           //   },
  //           // },

  //           // {
  //           //   path: "checkEngine",
  //           //   component: "log-update/check-engine/Index",
  //           //   name: "LogUpdateCheckEngine",
  //           //   meta: {
  //           //     title: "检测引擎统计上报",
  //           //     icon: "引擎",
  //           //     hidden: false,
  //           //     alwaysShow: true,
  //           //     params: null,
  //           //   },
  //           // },

  //           // {
  //           //   path: "timeConsuming",
  //           //   component: "log-update/time-consuming/Index",
  //           //   name: "LogUpdateTimeConsuming",
  //           //   meta: {
  //           //     title: "各环节时间上报",
  //           //     icon: "时间",
  //           //     hidden: false,
  //           //     alwaysShow: true,
  //           //     params: null,
  //           //   },
  //           // },

  //           // {
  //           //   path: "specificPersonConflate",
  //           //   component: "log-update/specific-person-conflate/Index",
  //           //   name: "SpecificPersonConflate",
  //           //   meta: {
  //           //     title: "特定人物合成占比数据",
  //           //     icon: "合成",
  //           //     hidden: false,
  //           //     alwaysShow: true,
  //           //     params: null,
  //           //   },
  //           // },

  //           // {
  //           //   path: "specificPersonConflateAll",
  //           //   component: "log-update/specific-person-conflate-all/Index",
  //           //   name: "SpecificPersonConflateAll",
  //           //   meta: {
  //           //     title: "特定人物合成占比汇总数据",
  //           //     icon: "合成",
  //           //     hidden: false,
  //           //     alwaysShow: true,
  //           //     params: null,
  //           //   },
  //           // },
  //           // {
  //           //   path: "oneToTenPerson",
  //           //   component: "log-update/one-to-ten-person/Index",
  //           //   name: "OneToTenPerson",
  //           //   meta: {
  //           //     title: "特定人物详情1-10号人物数据",
  //           //     icon: "1-10",
  //           //     hidden: false,
  //           //     alwaysShow: true,
  //           //     params: null,
  //           //   },
  //           // },

  //           // {
  //           //   path: "specificPersonConflateVideo",
  //           //   component: "log-update/specific-person-conflate-video/Index",
  //           //   name: "SpecificPersonConflateVideo",
  //           //   meta: {
  //           //     title: "特定人物现网合成视频数据",
  //           //     icon: "视频",
  //           //     hidden: false,
  //           //     alwaysShow: true,
  //           //     params: null,
  //           //   },
  //           // },
  //           // {
  //           //   path: "specificPersonConflatePicture",
  //           //   component: "log-update/specific-person-conflate-picture/Index",
  //           //   name: "SpecificPersonConflatePicture",
  //           //   meta: {
  //           //     title: "特定人物现网合成图像数据",
  //           //     icon: "图片",
  //           //     hidden: false,
  //           //     alwaysShow: true,
  //           //     params: null,
  //           //   },
  //           // },
  //           // {
  //           //   path: "specificPersonConflateAudio",
  //           //   component: "log-update/specific-person-conflate-audio/Index",
  //           //   name: "SpecificPersonConflateAudio",
  //           //   meta: {
  //           //     title: "特定人物现网合成音频数据",
  //           //     icon: "音频",
  //           //     hidden: false,
  //           //     alwaysShow: true,
  //           //     params: null,
  //           //   },
  //           // },
  //         ],
  //       },

  //       // 指令接收
  //       {
  //         path: "/commandReceive",
  //         component: "Layout",
  //         name: "/commandReceive",
  //         redirect: "/commandReceive/network",
  //         meta: {
  //           title: "指令接收",
  //           icon: "指令接收",
  //           hidden: false,
  //           alwaysShow: true,
  //           params: null,
  //         },
  //         children: [
  //           {
  //             path: "network",
  //             component: "command-receive/network/Index",
  //             name: "CommandReceiveNetwork",
  //             meta: {
  //               title: "网络资源爬取指令",
  //               icon: "服务爬取",
  //               hidden: false,
  //               alwaysShow: true,
  //               params: null,
  //             },
  //           },
  //           {
  //             path: "illegal",
  //             component: "command-receive/illegal/Index",
  //             name: "CommandReceiveIllegal",
  //             meta: {
  //               title: "违法违规重点任务监测指令",
  //               icon: "企业违法违规概况",
  //               hidden: false,
  //               alwaysShow: true,
  //               params: null,
  //             },
  //           },
  //           {
  //             path: "crossBorder",
  //             component: "command-receive/cross-border/Index",
  //             name: "CommandReceiveCrossBorder",
  //             meta: {
  //               title: "跨境通信情报接收记录",
  //               icon: "网络数据防泄漏系统",
  //               hidden: false,
  //               alwaysShow: true,
  //               params: null,
  //             },
  //           },

  //           // {
  //           //   path: "specific-person-register",
  //           //   component: "command-receive/specific-person-register/Index",
  //           //   name: "SpecificPersonRegister",
  //           //   meta: {
  //           //     title: "特定人注册指令",
  //           //     icon: "注册",
  //           //     hidden: false,
  //           //     alwaysShow: true,
  //           //     params: null,
  //           //   },
  //           // },

  //           // {
  //           //   path: "checkEngine",
  //           //   component: "command-receive/check-engine/Index",
  //           //   name: "CheckEngineCommand",
  //           //   meta: {
  //           //     title: "初检引擎策略调度指令",
  //           //     icon: "引擎",
  //           //     hidden: false,
  //           //     alwaysShow: true,
  //           //     params: null,
  //           //   },
  //           // },

  //           {
  //             path: "keyBusiness",
  //             component: "command-receive/key-business/Index",
  //             name: "KeyBusinessCommand",
  //             meta: {
  //               title: "重点业务监测指令",
  //               icon: "重点业务",
  //               hidden: false,
  //               alwaysShow: true,
  //               params: null,
  //             },
  //           },
  //         ],
  //       },

  //       // 运维监控
  //       {
  //         path: "/devopsMonitor",
  //         component: "Layout",
  //         name: "DevopsMonitor",
  //         meta: {
  //           title: "运维监控",
  //           icon: "",
  //           hidden: false,
  //           alwaysShow: false,
  //           params: null,
  //         },
  //         children: [
  //           {
  //             path: "index",
  //             component: "devops-monitor/home/Index",
  //             name: "DevopsMonitorHome",
  //             meta: {
  //               title: "运维监控",
  //               icon: "监控运维",
  //               hidden: false,
  //               alwaysShow: true,
  //               params: null,
  //             },
  //           },

  //           {
  //             path: "info/:deviceIp",
  //             component: "devops-monitor/info/Index",
  //             name: "DevopsMonitorInfo",
  //             meta: {
  //               title: `监控运维-设备详情`,
  //               icon: "监控运维",
  //               hidden: true,
  //               alwaysShow: true,
  //               params: null,
  //             },
  //           },
  //         ],
  //       },

  //       {
  //         path: "/system",
  //         component: "Layout",
  //         redirect: "/system/user",
  //         name: "/system",
  //         meta: {
  //           title: "系统配置",
  //           icon: "system",
  //           hidden: false,
  //           alwaysShow: false,
  //           params: null,
  //         },
  //         children: [
  //           {
  //             path: "user",
  //             component: "system/user/index",
  //             name: "User",
  //             meta: {
  //               title: "用户管理",
  //               icon: "el-icon-User",
  //               hidden: false,
  //               keepAlive: true,
  //               alwaysShow: false,
  //               params: null,
  //             },
  //           },
  //           {
  //             path: "role",
  //             component: "system/role/index",
  //             name: "Role",
  //             meta: {
  //               title: "角色管理",
  //               icon: "role",
  //               hidden: false,
  //               keepAlive: true,
  //               alwaysShow: false,
  //               params: null,
  //             },
  //           },
  //           // {
  //           //   path: "menu",
  //           //   component: "system/menu/index",
  //           //   name: "SysMenu",
  //           //   meta: {
  //           //     title: "菜单管理",
  //           //     icon: "menu",
  //           //     hidden: false,
  //           //     keepAlive: true,
  //           //     alwaysShow: false,
  //           //     params: null,
  //           //   },
  //           // },
  //           {
  //             path: "dept",
  //             component: "system/dept/index",
  //             name: "Dept",
  //             meta: {
  //               title: "部门管理",
  //               icon: "tree",
  //               hidden: false,
  //               keepAlive: true,
  //               alwaysShow: false,
  //               params: null,
  //             },
  //           },
  //           {
  //             path: "dict",
  //             component: "system/dict/index",
  //             name: "Dict",
  //             meta: {
  //               title: "字典管理",
  //               icon: "dict",
  //               hidden: false,
  //               keepAlive: true,
  //               alwaysShow: false,
  //               params: null,
  //             },
  //           },
  //           // {
  //           //   path: "log",
  //           //   component: "system/log/index",
  //           //   name: "Log",
  //           //   meta: {
  //           //     title: "系统日志",
  //           //     icon: "document",
  //           //     hidden: false,
  //           //     keepAlive: true,
  //           //     alwaysShow: false,
  //           //     params: null,
  //           //   },
  //           // },
  //           // {
  //           //   path: "dict-data",
  //           //   component: "system/dict/data",
  //           //   name: "DictData",
  //           //   meta: {
  //           //     title: "字典数据",
  //           //     icon: "",
  //           //     hidden: true,
  //           //     keepAlive: true,
  //           //     alwaysShow: false,
  //           //     params: null,
  //           //   },
  //           // },
  //           {
  //             path: "config",
  //             component: "system/config/index",
  //             name: "Config",
  //             meta: {
  //               title: "基础配置",
  //               icon: "setting",
  //               hidden: false,
  //               keepAlive: true,
  //               alwaysShow: false,
  //               params: null,
  //             },
  //           },

  //           // {
  //           //   path: "notice",
  //           //   component: "system/notice/index",
  //           //   name: "Notice",
  //           //   meta: {
  //           //     title: "通知公告",
  //           //     icon: "",
  //           //     hidden: false,
  //           //     alwaysShow: false,
  //           //     params: null,
  //           //   },
  //           // },
  //         ],
  //       },

  //       {
  //         path: "/pcdn",
  //         component: "Layout",
  //         redirect: "/pcdn/monitorLog",
  //         name: "/pcdn",
  //         meta: {
  //           title: "PCDN监测",
  //           icon: "pcdn",
  //           hidden: false,
  //           alwaysShow: false,
  //           params: null,
  //         },
  //         children: [
  //           {
  //             path: "statistical",
  //             component: "pcdn/statisticalAnalysis/Index",
  //             name: "PCDNStatistical",
  //             meta: {
  //               title: "PCDN统计分析",
  //               icon: "统计分析",
  //               hidden: false,
  //               keepAlive: true,
  //               alwaysShow: false,
  //               params: null,
  //             },
  //           },
  //           {
  //             path: "monitorLog",
  //             component: "pcdn/monitorLog/Index",
  //             name: "PCDNMonitorLog",
  //             meta: {
  //               title: "PCDN监测日志",
  //               icon: "日志记录上报",
  //               hidden: false,
  //               keepAlive: true,
  //               alwaysShow: false,
  //               params: null,
  //             },
  //           },
  //         ],
  //       },

  //       {
  //         path: "/threePartDataAccess",
  //         component: "Layout",
  //         redirect: "/threePartDataAccess/log",
  //         name: "/threePartDataAccess",
  //         meta: {
  //           title: "三方数据接入",
  //           icon: "第三方数据源",
  //           hidden: false,
  //           alwaysShow: false,
  //           params: null,
  //         },
  //         children: [
  //           // {
  //           //   path: "log",
  //           //   component: "three-part-data-access/log/Index",
  //           //   name: "ThreePartDataAccessLog",
  //           //   meta: {
  //           //     title: "访问日志",
  //           //     icon: "日志记录上报",
  //           //     hidden: false,
  //           //     keepAlive: true,
  //           //     alwaysShow: false,
  //           //     params: null,
  //           //   },
  //           // },
  //           {
  //             path: "network",
  //             component: "three-part-data-access/network/Index",
  //             name: "ThreePartDataAccessNetwork",
  //             meta: {
  //               title: "网络威胁监测记录",
  //               icon: "网络安全",
  //               hidden: false,
  //               keepAlive: true,
  //               alwaysShow: false,
  //               params: null,
  //             },
  //           },
  //           {
  //             path: "data",
  //             component: "three-part-data-access/data/Index",
  //             name: "ThreePartDataAccessData",
  //             meta: {
  //               title: "数据安全风险监测记录",
  //               icon: "数据安全",
  //               hidden: false,
  //               keepAlive: true,
  //               alwaysShow: false,
  //               params: null,
  //             },
  //           },
  //           {
  //             path: "base",
  //             component: "three-part-data-access/base/Index",
  //             name: "ThreePartDataAccessBase",
  //             meta: {
  //               title: "基础数据",
  //               icon: "日志记录上报",
  //               hidden: false,
  //               keepAlive: true,
  //               alwaysShow: false,
  //               params: null,
  //             },
  //           },
  //         ],
  //       },
  //     ];
  //     const dynamicRoutes = transformRoutes(data);
  //     routes.value = constantRoutes.concat(dynamicRoutes);
  //     isRoutesLoaded.value = true;
  //     resolve(dynamicRoutes);
  //   });
  // }

  /**
   * 混合模式菜单下根据顶部菜单路径设置左侧菜单
   *
   * @param topMenuPath - 顶部菜单路径
   */
  const setMixLeftMenus = (topMenuPath: string) => {
    const matchedItem = routes.value.find(
      (item: any) => item.path === topMenuPath
    );
    if (matchedItem && matchedItem.children) {
      mixLeftMenus.value = matchedItem.children;
    }
  };

  /**
   * 重置路由
   */
  const resetRouter = () => {
    // 删除动态路由，保留静态路由
    routes.value.forEach((route: { name: string | symbol | undefined }) => {
      if (route.name && !constantRoutes.find((r) => r.name === route.name)) {
        // 从 router 实例中移除动态路由
        router.removeRoute(route.name);
      }
    });

    routes.value = [];
    mixLeftMenus.value = [];
    isRoutesLoaded.value = false;
  };

  return {
    routes,
    generateRoutes,
    mixLeftMenus,
    setMixLeftMenus,
    isRoutesLoaded,
    resetRouter,
  };
});

/**
 * 递归查找第一个叶子节点
 */
function findFirstLeafNode(routes: any[]): any | null {
  for (const route of routes) {
    if (!route.meta?.hidden) {
      if (route.children && route.children.length > 0) {
        const leafNode = findFirstLeafNode(route.children);
        if (leafNode) {
          return leafNode;
        }
      } else {
        return route;
      }
    }
  }
  return null;
}

/**
 * 转换路由数据为组件
 */
/**
 * 转换路由数据为组件
 */
const transformRoutes = (routes: RouteVO[]) => {
  const asyncRoutes: RouteRecordRaw[] = [];
  routes.forEach((route) => {
    if (route.name === "Role") {
      route.children = route.children || [];
      route.children.push({
        component: "system/role/authUser",
        meta: {
          title: "分配用户",
          icon: "role",
          noCache: true,
          // @ts-ignore
          link: null,
          hidden: true,
        },
        name: route.name + "Detail", // 比如 UserList -> UserListDetail
        path: "info/:roleId",
      });
    }

    const tmpRoute = { ...route } as RouteRecordRaw;

    // 顶级目录，替换为 Layout 组件
    if (tmpRoute.component?.toString() == "Layout") {
      tmpRoute.component = Layout;
    } else {
      // 其他菜单，根据组件路径动态加载组件
      const component = modules[`../../views/${tmpRoute.component}.vue`];
      if (component) {
        tmpRoute.component = component;
      } else {
        tmpRoute.component = modules["../../views/error-page/404.vue"];
      }
    }

    if (tmpRoute.children) {
      tmpRoute.children = transformRoutes(route.children ?? []);

      // 为有子路由的父路由添加重定向到第一个叶子节点
      if (tmpRoute.children.length > 0) {
        const firstLeaf = findFirstLeafNode(tmpRoute.children);
        if (firstLeaf) {
          // 设置相对路径作为重定向，这样在面包屑跳转时会与父路径拼接
          tmpRoute.redirect = firstLeaf.path;
        }
      }
    }

    asyncRoutes.push(tmpRoute);
  });

  return asyncRoutes;
};
export function usePermissionStoreHook() {
  return usePermissionStore(store);
}
