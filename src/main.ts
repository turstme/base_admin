import { createApp } from "vue";
import App from "./App.vue";
import setupPlugins from "@/plugins";
// import IllegaResult from "./components/Dict/illegal/IllegaResult.vue";

// 本地SVG图标
import "virtual:svg-icons-register";

import { shortcuts, futureShortcuts } from "./config/config";
// 样式
import "element-plus/theme-chalk/dark/css-vars.css";
// v-loading 走指令自动导入，组件样式不会被注入，这里显式引入
import "element-plus/es/components/loading/style/css";
import "@/styles/index.scss";
import "uno.css";
import "animate.css";
// 流畅模式（减少动效）的全局覆盖，必须排在 animate.css / 业务样式之后
import "@/styles/motion.scss";
import { AVPlugin } from "vue-audio-visual";
// vxe
import VxeTable from "vxe-table";
import "vxe-table/lib/style.css";
import VxeUI from "vxe-pc-ui";
import "vxe-pc-ui/lib/style.css";
import "@/plugins/vxe-renderer";

const app = createApp(App);

app.config.globalProperties.$shortcuts = shortcuts;
app.config.globalProperties.$futureShortcuts = futureShortcuts;

// 注册插件
app.use(VxeTable);
app.use(VxeUI);
app.use(setupPlugins);
app.use(AVPlugin);
app.mount("#app");
