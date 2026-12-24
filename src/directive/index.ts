import { hasPerm } from "./permission";
import adaptiveHeight from "./adaptiveHeight";

// 全局注册 directive
export function setupDirective(app: any) {
  // 使 v-hasPerm 在所有组件中都可用
  app.directive("hasPerm", hasPerm);
  // 使 v-adaptive-height 在所有组件中都可用（表格自适应高度）
  app.directive("adaptiveHeight", adaptiveHeight);
}
