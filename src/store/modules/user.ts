import { store } from "@/store";
import { usePermissionStoreHook } from "@/store/modules/permission";
import { useDictStoreHook } from "@/store/modules/dict";

import { clearToken } from "@/utils/auth";

/**
 * 用户信息
 *
 * 汇报演示版: 已剥离 system / auth 接口层, 不再持有后端用户与登录态,
 * 统一使用固定的演示用户, 仅供页面读取 username 等展示字段。
 */
export interface UserInfo {
  userId?: number | string;
  username?: string;
  nickname?: string;
  avatar?: string;
  roles?: string[];
  perms?: string[];
}

const DEMO_USER: UserInfo = {
  userId: 0,
  username: "演示用户",
  nickname: "演示用户",
  avatar: "",
  roles: ["ADMIN"],
  perms: ["*:*:*"],
};

export const useUserStore = defineStore("user", () => {
  const userInfo = useStorage<UserInfo>("userInfo", { ...DEMO_USER });
  const token = useStorage<string>("token", "");

  /**
   * 获取用户信息(演示版固定返回本地演示用户)
   */
  function getUserInfo() {
    return new Promise<UserInfo>((resolve) => {
      Object.assign(userInfo.value, DEMO_USER);
      resolve(userInfo.value);
    });
  }

  /**
   * 登出
   */
  function logout() {
    return new Promise<void>((resolve) => {
      clearUserSession();
      resolve();
    });
  }

  /**
   *  清理用户会话
   *
   * @returns
   */
  function clearUserSession() {
    return new Promise<void>((resolve) => {
      clearToken();
      usePermissionStoreHook().resetRouter();
      useDictStoreHook().clearDictionaryCache();
      resolve();
    });
  }

  return {
    userInfo,
    token,
    getUserInfo,
    logout,
    clearUserSession,
  };
});

/**
 * 用于在组件外部（如在Pinia Store 中）使用 Pinia 提供的 store 实例。
 * 官方文档解释了如何在组件外部使用 Pinia Store：
 * https://pinia.vuejs.org/core-concepts/outside-component-usage.html#using-a-store-outside-of-a-component
 */
export function useUserStoreHook() {
  return useUserStore(store);
}
