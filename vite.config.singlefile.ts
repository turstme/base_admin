import { defineConfig, type ConfigEnv, type UserConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";
import baseConfig from "./vite.config";

/**
 * 单文件构建配置
 * 用于生成可双击打开( file:// 协议 )的自包含 index.html:
 * - 所有 JS 合并内联进 <script type="module">
 * - 所有 CSS 内联进 <style>
 * - 图片/字体等资源内联为 base64
 * - 关闭代码分割(合并所有动态 import)
 */
export default defineConfig((env: ConfigEnv): UserConfig => {
  const config = baseConfig(env) as UserConfig;

  // 1. 添加单文件内联插件
  // useRecommendedBuildConfig: false — 手动接管构建配置,
  // 否则插件会把 assetsInlineLimit 强制设为 100000000(字体全内联 -> HTML 170MB+)
  config.plugins.push(viteSingleFile({ useRecommendedBuildConfig: false }));

  // 2. 覆盖构建配置: 全部内联 + 合并动态导入
  config.build = {
    ...config.build,
    cssCodeSplit: false,
    // 512KB 阈值: 小资源(图标/图片)内联为 base64;
    // 大字体文件(阿里普惠体/苹方等 3 种格式共 110MB+)外置到 dist/fonts/,
    // 双击 index.html 时浏览器通过相对路径加载本地字体(file:// 下无 CORS 限制)
    assetsInlineLimit: 512 * 1024,
    chunkSizeWarningLimit: 100000000,
    rollupOptions: {
      ...config.build?.rollupOptions,
      output: {
        ...(config.build?.rollupOptions?.output as any),
        inlineDynamicImports: true,
        manualChunks: undefined,
      },
    },
  };

  return config;
});
