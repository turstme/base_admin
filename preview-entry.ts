import { createApp } from "vue";
import * as ElementPlusIconsVue from "@element-plus/icons-vue";
import "element-plus/dist/index.css";
import PlayerPreview from "./src/views/deep-fake-monitoring/audio/result/component/PlayerPreview.vue";

const app = createApp(PlayerPreview);

for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component);
}

app.mount("#app");
