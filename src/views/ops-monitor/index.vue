<template>
  <div class="app-container grafana-page">
    <el-card shadow="never" class="grafana-page__card">
      <template #header>
        <div class="btns">
          <div class="preffixBtns">
            <TableTitle text="运维监控面板" />
          </div>
          <div class="suffixBtns">
            <el-button class="btn-primary" :icon="Refresh" @click="reload">
              刷 新
            </el-button>
            <el-button
              class="btn-success"
              :icon="TopRight"
              @click="openExternal"
            >
              新窗口打开
            </el-button>
          </div>
        </div>
      </template>

      <div class="grafana-page__body">
        <iframe
          v-if="grafanaUrl"
          :key="iframeKey"
          :src="grafanaUrl"
          class="grafana-page__iframe"
          title="Grafana 监控面板"
          allowfullscreen
          frameborder="0"
          @load="handleFrameLoad"
        />
        <div v-if="!frameReady" class="grafana-page__mask">
          <p class="grafana-page__mask-text">{{ maskText }}</p>
          <div class="grafana-page__mask-actions">
            <el-button class="btn-primary" :icon="Refresh" @click="reload">
              重新加载
            </el-button>
            <el-button
              class="btn-success"
              :icon="TopRight"
              @click="openExternal"
            >
              新窗口打开
            </el-button>
          </div>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
/**
 * 运维监控: 直接内嵌 Grafana 监控面板
 * 地址由后端 GET /api/system/info 的 grafanaUrl 下发, 前端不写死:
 * 生产环境里 localhost 指向的是浏览器所在机器(客户端), 写死会打开客户端的 3000 端口;
 * 后端没配 / 配成回环地址时退回同源 /grafana/ 反代。
 * 若浏览器里长期空白, 常见原因:
 * 1. 本机到该地址不通 (内网/VPN);
 * 2. 页面本身是 https, iframe 却是 http -> 浏览器按混合内容拦截;
 * 3. Grafana 的 cookie_samesite 未设为 none, 跨站 iframe 里登录态拿不到, 表现为空白或反复跳登录;
 * 4. 浏览器/企业策略禁止第三方 iframe。
 * 空白时可用「新窗口打开」快速判断是页面问题还是嵌入问题。
 */
import { Refresh, TopRight } from "@element-plus/icons-vue";
import TableTitle from "@/components/TableTitle/Index.vue";
import { getGrafanaEntry } from "@/api/system";

const LOAD_TIMEOUT = 10000;
const LOAD_FAIL_TIP =
  "面板未能加载, 请检查网络连通性 / https 混合内容 / Grafana 嵌入配置, 或直接新窗口打开";

/** 后端下发的 Grafana 地址, 解析完成前为空 */
const grafanaUrl = ref("");
const grafanaName = ref("");
const addrLoading = ref(true);

const iframeKey = ref(0);
const frameReady = ref(false);
const timeout = ref(false);

let timer: ReturnType<typeof setTimeout> | undefined;

const maskText = computed(() => {
  if (!grafanaUrl.value) {
    return addrLoading.value
      ? "正在获取 Grafana 地址..."
      : "后端未下发可用的 Grafana 地址, 请联系管理员补全 grafanaUrl";
  }
  return timeout.value ? LOAD_FAIL_TIP : "Grafana 面板加载中...";
});

const startTimer = () => {
  clearTimeout(timer);
  timeout.value = false;
  timer = setTimeout(() => {
    timeout.value = true;
  }, LOAD_TIMEOUT);
};

const handleFrameLoad = () => {
  clearTimeout(timer);
  frameReady.value = true;
};

const reload = () => {
  frameReady.value = false;
  if (!grafanaUrl.value) return;
  startTimer();
  iframeKey.value += 1;
};

const openExternal = () => {
  if (!grafanaUrl.value) return;
  window.open(grafanaUrl.value, "_blank", "noopener,noreferrer");
};

onMounted(async () => {
  try {
    const entry = await getGrafanaEntry();
    grafanaUrl.value = entry.url;
    grafanaName.value = entry.name;
  } catch {
    // 拿不到系统信息就不挂 iframe, 只留提示; 绝不退回 localhost
    grafanaUrl.value = "";
  } finally {
    addrLoading.value = false;
  }
  if (grafanaUrl.value) startTimer();
});
onBeforeUnmount(() => clearTimeout(timer));
</script>

<style scoped lang="scss">
.grafana-page {
  display: flex;
  flex-direction: column;
  height: 100%;

  &__card {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-height: 0;

    :deep(.el-card__body) {
      display: flex;
      flex: 1;
      flex-direction: column;
      min-height: 0;
      padding: 0;
    }
  }

  &__body {
    position: relative;
    flex: 1;
    min-height: 0;
    overflow: hidden;
  }

  &__mask {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    gap: 16px;
    align-items: center;
    justify-content: center;
    padding: 0 24px;
    color: var(--el-text-color-secondary);
    text-align: center;
    background: var(--el-bg-color);
  }

  &__mask-text {
    margin: 0;
    font-size: 14px;
    line-height: 1.6;
  }

  &__mask-actions {
    display: flex;
    gap: 10px;

    :deep(.el-button + .el-button) {
      margin-left: 0;
    }
  }

  &__iframe {
    display: block;
    width: 100%;
    height: 100%;
    border: 0;
  }
}

.btns {
  display: flex;
  align-items: center;
  justify-content: space-between;

  .preffixBtns {
    display: flex;
    gap: 10px;
    align-items: center;

    :deep(.el-button + .el-button) {
      margin-left: 0;
    }
  }

  .suffixBtns {
    display: flex;
    gap: 10px;
    align-items: center;

    :deep(.el-button + .el-button) {
      margin-left: 0;
    }
  }
}
</style>
