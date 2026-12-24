import vue from "@vitejs/plugin-vue";
import { type UserConfig, type ConfigEnv, loadEnv, defineConfig } from "vite";

import AutoImport from "unplugin-auto-import/vite";
import Components from "unplugin-vue-components/vite";
import { ElementPlusResolver } from "unplugin-vue-components/resolvers";

import { createSvgIconsPlugin } from "vite-plugin-svg-icons";

import UnoCSS from "unocss/vite";
import { resolve } from "path";
// name,
import {
  version,
  engines,
  dependencies,
  devDependencies,
} from "./package.json";

// 平台的名称、版本、运行所需的`node`版本、依赖、构建时间的类型提示
const __APP_INFO__ = {
  pkg: {
    name: "  ",
    version,
    engines,
    dependencies,
    devDependencies,
  },
  buildTimestamp: Date.now(),
};

const pathSrc = resolve(__dirname, "src");
/**
 * Vite配置 @see https://cn.vitejs.dev/config
 */
export default defineConfig(({ mode }: ConfigEnv): UserConfig => {
  const env = loadEnv(mode, process.cwd());
  // Grafana 直连地址; [live] allowed_origins 白名单里只有这个源,
  // 经同源代理访问时浏览器发出的 Origin 是本站地址, 需要改写成它才能通过校验
  const GRAFANA_TARGET = "http://backend.example.com:8001";
  // 新平台后端统一入口(指令管理 / 日志管理 / 取证评估), OpenAPI: ${NEW_API_TARGET}/v3/api-docs
  // const NEW_API_TARGET = "http://backend.example.com:18081";
  const NEW_API_TARGET = "http://backend.example.com:18081";

  // 运维管理平台 - 策略查询(12 类策略 / 统计 / 元数据 / 系统信息), OpenAPI: ${POLICY_API_TARGET}/v3/api-docs
  const POLICY_API_TARGET = "http://backend.example.com:18081";
  // const POLICY_API_TARGET = "http://backend.example.com:18081";

  /**
   * 归属新平台后端的路径统一转发规则; 去掉 /dev-api 前缀后原样打给后端
   */
  const toNewApi = () => ({
    changeOrigin: true,
    target: NEW_API_TARGET,
    rewrite: (path: string) => path.replace(/^\/dev-api/, ""),
  });
  return {
    base: "./",
    resolve: {
      alias: {
        "@": pathSrc,
      },
    },
    css: {
      // CSS 预处理器
      preprocessorOptions: {
        // 定义全局 SCSS 变量
        scss: {
          javascriptEnabled: true,
          api: "modern-compiler",
          additionalData: `
            @use "@/styles/variables.scss" as *;
          `,
        },
      },
    },
    server: {
      // 主机地址
      host: "0.0.0.0",
      // 端口号
      port: +env.VITE_APP_PORT,
      // 是否自动在浏览器中打开(关掉可少一次浏览器冷启动开销，需要时手动点终端里的地址)
      open: false,
      proxy: {
        // 以下规则必须放在 [VITE_APP_BASE_API] 之前: 代理按 key 的声明顺序匹配
        // 指令管理
        "/dev-api/api/commands": toNewApi(),
        // 日志管理(流采日志 / 过滤 / 监测 / 审计)
        "/dev-api/api/logs": toNewApi(),
        // 日志管理-活跃资源访问量统计(域名 / IP / URL 聚合分页)
        "/dev-api/api/active-resource": toNewApi(),
        // 日志管理-取证评估
        // 注: 18080 当前尚未实现 /evidenceCompleteness、/evalReport、/reportTemplate,
        //     后端补齐前这两个页面会收到 404; 需要临时回到 48100 时把这三行改成
        //     { ...toNewApi(), target: "http://backend.example.com:48100" }
        "/dev-api/evidenceCompleteness": toNewApi(),
        // 日志管理-识别准确率评估
        "/dev-api/evalReport": toNewApi(),
        "/dev-api/reportTemplate": toNewApi(),
        // 运维管理平台-策略查询(策略列表 / 统计 / 元数据 / 系统信息)
        "/dev-api/api/policy": {
          changeOrigin: true,
          target: POLICY_API_TARGET,
          rewrite: (path: string) => path.replace(/^\/dev-api/, ""),
        },
        "/dev-api/api/system": {
          changeOrigin: true,
          target: POLICY_API_TARGET,
          rewrite: (path: string) => path.replace(/^\/dev-api/, ""),
        },
        // 其余请求走平台后端
        [env.VITE_APP_BASE_API]: {
          changeOrigin: true,
          // 代理目标真实接口地址：https://backend.example.com
          // target: env.VITE_APP_API_URL,
          // target: "http://127.0.0.1:4523/m1/1479318-2370433-default",
          // target: "http://backend.example.com:38000",
          target: "http://backend.example.com:48100",
          // target: "http://backend.example.com:48010",

          // target: "http://backend.example.com:48100",
          // target: "http://backend.example.com:38001",
          // target: "http://backend.example.com:38000",
          // target: "http://backend.example.com:38000",
          // target: "http://backend.example.com:28000",
          // target: "http://backend.example.com:28000",
          // target: "http://backend.example.com:18000",
          // target: "http://backend.example.com:28002",

          rewrite: (path) =>
            path.replace(new RegExp("^" + env.VITE_APP_BASE_API), ""),
          bypass(req: any, res: any, options: any) {
            const proxyURL = options.target + options.rewrite(req.url);
            console.log("代理后的URL:", proxyURL); // 在控制台打印代理后的URL
            // 你也可以将代理后的URL添加到响应头中
            // res.setHeader("X-Proxied-URL", proxyURL);
          },
        },

        // 代理 Grafana 面板: 页面用 iframe 内嵌同源的 /grafana/login,
        // 避免跨源嵌套被 X-Frame-Options/CSP 或浏览器跨站 Cookie 策略拦截
        "/grafana/": {
          changeOrigin: true,
          // target 不能带 /grafana 路径, 否则会与请求路径拼接成 /grafana/grafana/login
          target: GRAFANA_TARGET,
          ws: true,
          configure: (proxy) => {
            // Grafana 的 [live] allowed_origins 只白名单了直连源,
            // 不改写 Origin 会导致 WebSocket(/grafana/api/live/ws) 与
            // 仪表盘加载返回 403 "origin not allowed"
            const rewriteOrigin = (proxyReq: any) => {
              proxyReq.setHeader("origin", GRAFANA_TARGET);
            };
            proxy.on("proxyReq", rewriteOrigin);
            proxy.on("proxyReqWs", rewriteOrigin);
          },
        },
      },
    },
    plugins: [
      vue(),
      UnoCSS({
        hmrTopLevelAwait: false,
      }),
      /**
       * 自动导入配置
       *
       * @see https://github.com/sxzz/element-plus-best-practices/blob/main/vite.config.ts1
       */
      AutoImport({
        // 自动导入 Vue 相关函数，如：ref, reactive, toRef 等
        imports: ["vue", "@vueuse/core", "pinia", "vue-router", "vue-i18n"],
        resolvers: [
          // 自动导入 Element Plus 相关函数，如：ElMessage, ElMessageBox... (带样式)
          ElementPlusResolver(),
        ],
        eslintrc: {
          // 是否自动生成 eslint 规则，建议生成之后设置 false
          enabled: false,
          // 指定自动导入函数 eslint 规则的文件
          filepath: "./.eslintrc-auto-import.json",
          globalsPropValue: true,
        },
        // 是否在 vue 模板中自动导入
        vueTemplate: true,
        // 指定自动导入函数TS类型声明文件路径 (false:关闭自动生成)
        dts: false,
        // dts: "src/types/auto-imports.d.ts",
      }),
      Components({
        resolvers: [
          // 自动导入 Element Plus 组件
          ElementPlusResolver(),
        ],
        // 指定自定义组件位置(默认:src/components)
        dirs: ["src/components", "src/**/components"],
        // 指定自动导入组件TS类型声明文件路径 (false:关闭自动生成)
        dts: false,
        // dts: "src/types/components.d.ts",
      }),
      createSvgIconsPlugin({
        // 指定需要缓存的图标文件夹
        iconDirs: [resolve(pathSrc, "assets/icons")],
        symbolId: "icon-[name]",
      }),
    ],
    // 预加载项目必需的组件
    optimizeDeps: {
      // dev 下依赖预构建产物不需要 sourcemap：去掉后 .vite/deps 体积约减半，预构建更快
      esbuildOptions: {
        sourcemap: false,
      },
      include: [
        "vue",
        "vue-router",
        "pinia",
        "axios",
        "@vueuse/core",
        "sortablejs",
        "exceljs",
        "path-to-regexp",
        "echarts",
        "@wangeditor/editor",
        "@wangeditor/editor-for-vue",
        "vue-i18n",
        "path-browserify",
        "element-plus/es/components/form/style/css",
        "element-plus/es/components/form-item/style/css",
        "element-plus/es/components/button/style/css",
        "element-plus/es/components/input/style/css",
        "element-plus/es/components/input-number/style/css",
        "element-plus/es/components/switch/style/css",
        "element-plus/es/components/upload/style/css",
        "element-plus/es/components/menu/style/css",
        "element-plus/es/components/col/style/css",
        "element-plus/es/components/icon/style/css",
        "element-plus/es/components/row/style/css",
        "element-plus/es/components/tag/style/css",
        "element-plus/es/components/dialog/style/css",
        "element-plus/es/components/loading/style/css",
        "element-plus/es/components/radio/style/css",
        "element-plus/es/components/radio-group/style/css",
        "element-plus/es/components/popover/style/css",
        "element-plus/es/components/scrollbar/style/css",
        "element-plus/es/components/tooltip/style/css",
        "element-plus/es/components/dropdown/style/css",
        "element-plus/es/components/dropdown-menu/style/css",
        "element-plus/es/components/dropdown-item/style/css",
        "element-plus/es/components/sub-menu/style/css",
        "element-plus/es/components/menu-item/style/css",
        "element-plus/es/components/divider/style/css",
        "element-plus/es/components/card/style/css",
        "element-plus/es/components/link/style/css",
        "element-plus/es/components/breadcrumb/style/css",
        "element-plus/es/components/breadcrumb-item/style/css",
        "element-plus/es/components/table/style/css",
        "element-plus/es/components/tree-select/style/css",
        "element-plus/es/components/table-column/style/css",
        "element-plus/es/components/select/style/css",
        "element-plus/es/components/option/style/css",
        "element-plus/es/components/pagination/style/css",
        "element-plus/es/components/tree/style/css",
        "element-plus/es/components/alert/style/css",
        "element-plus/es/components/radio-button/style/css",
        "element-plus/es/components/checkbox-group/style/css",
        "element-plus/es/components/checkbox/style/css",
        "element-plus/es/components/tabs/style/css",
        "element-plus/es/components/tab-pane/style/css",
        "element-plus/es/components/rate/style/css",
        "element-plus/es/components/date-picker/style/css",
        "element-plus/es/components/notification/style/css",
        "element-plus/es/components/image/style/css",
        "element-plus/es/components/statistic/style/css",
        "element-plus/es/components/watermark/style/css",
        "element-plus/es/components/config-provider/style/css",
        "element-plus/es/components/text/style/css",
        "element-plus/es/components/drawer/style/css",
        "element-plus/es/components/color-picker/style/css",
        "element-plus/es/components/backtop/style/css",
        "element-plus/es/components/message-box/style/css",
        "element-plus/es/components/skeleton/style/css",
        "element-plus/es/components/skeleton/style/css",
        "element-plus/es/components/skeleton-item/style/css",
        "element-plus/es/components/badge/style/css",
        "element-plus/es/components/steps/style/css",
        "element-plus/es/components/step/style/css",
        "element-plus/es/components/avatar/style/css",
        "element-plus/es/components/descriptions/style/css",
        "element-plus/es/components/descriptions-item/style/css",
        "element-plus/es/components/checkbox-group/style/css",
        "element-plus/es/components/progress/style/css",
        "element-plus/es/components/image-viewer/style/css",
        "element-plus/es/components/empty/style/css",
      ],
    },
    // 构建配置
    build: {
      chunkSizeWarningLimit: 2000, // 消除打包大小超过500kb警告
      minify: "terser", // Vite 2.6.x 以上需要配置 minify: "terser", terserOptions 才能生效
      terserOptions: {
        compress: {
          keep_infinity: true, // 防止 Infinity 被压缩成 1/0，这可能会导致 Chrome 上的性能问题
          drop_console: true, // 生产环境去除 console
          drop_debugger: true, // 生产环境去除 debugger
        },
        format: {
          comments: false, // 删除注释
        },
      },
      rollupOptions: {
        output: {
          // manualChunks: {
          //   "vue-i18n": ["vue-i18n"],
          // },
          // 用于从入口点创建的块的打包输出格式[name]表示文件名,[hash]表示该文件内容hash值
          entryFileNames: "js/[name].[hash].js",
          // 用于命名代码拆分时创建的共享块的输出命名
          chunkFileNames: "js/[name].[hash].js",
          // 用于输出静态资源的命名，[ext]表示文件扩展名
          assetFileNames: (assetInfo: any) => {
            const info = assetInfo.name.split(".");
            let extType = info[info.length - 1];
            // console.log('文件信息', assetInfo.name)
            if (
              /\.(mp4|webm|ogg|mp3|wav|flac|aac)(\?.*)?$/i.test(assetInfo.name)
            ) {
              extType = "media";
            } else if (/\.(png|jpe?g|gif|svg)(\?.*)?$/.test(assetInfo.name)) {
              extType = "img";
            } else if (/\.(woff2?|eot|ttf|otf)(\?.*)?$/i.test(assetInfo.name)) {
              extType = "fonts";
            }
            return `${extType}/[name].[hash].[ext]`;
          },
        },
      },
    },
    define: {
      __APP_INFO__: JSON.stringify(__APP_INFO__),
    },
  };
});
