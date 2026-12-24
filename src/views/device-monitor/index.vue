<template>
  <section class="view show dev">
    <div ref="panelEl" class="panel" :class="{ 'is-full': full }">
      <div class="panel-head">
        <div class="bar" />
        <span class="gf-title">{{ panelTitle }}</span>
        <div class="gf-tools">
          <div v-if="!full" class="gf-zoom">
            <el-tooltip content="缩小" placement="top">
              <button
                type="button"
                class="gf-zoom-btn"
                aria-label="缩小"
                :disabled="zoom <= ZOOM_MIN"
                @click="zoomBy(-ZOOM_STEP)"
              >
                −
              </button>
            </el-tooltip>
            <span class="gf-zoom-val">{{ zoomPct }}%</span>
            <el-tooltip content="放大" placement="top">
              <button
                type="button"
                class="gf-zoom-btn"
                aria-label="放大"
                :disabled="zoom >= ZOOM_MAX"
                @click="zoomBy(ZOOM_STEP)"
              >
                ＋
              </button>
            </el-tooltip>
          </div>
          <el-tooltip
            :content="full ? '退出全屏(Esc)' : '全屏预览'"
            placement="top"
          >
            <button
              type="button"
              class="gf-full-btn"
              :aria-label="full ? '退出全屏(Esc)' : '全屏预览'"
              @click="toggleFull"
            >
              <svg v-if="full" viewBox="0 0 24 24">
                <path d="M9 3v6H3" />
                <path d="M15 21v-6h6" />
              </svg>
              <svg v-else viewBox="0 0 24 24">
                <path d="M3 9V3h6" />
                <path d="M21 15v6h-6" />
              </svg>
              {{ full ? "退出全屏" : "全屏" }}
            </button>
          </el-tooltip>
          <el-tooltip content="在新窗口打开" placement="top">
            <button
              type="button"
              class="gf-full-btn"
              aria-label="在新窗口打开"
              :disabled="!savedUrl"
              @click="openGrafana"
            >
              <svg viewBox="0 0 24 24">
                <path d="M14 3h7v7" />
                <path d="M10 14 21 3" />
                <path d="M21 14v7H3V3h7" />
              </svg>
              新窗口打开
            </button>
          </el-tooltip>
        </div>
      </div>

      <div class="gf-frame-wrap" :style="frameStyle">
        <iframe
          v-if="savedUrl"
          :key="frameKey"
          :src="savedUrl"
          class="gf-frame"
          title="Grafana 监控面板"
          allowfullscreen
          frameborder="0"
          scrolling="auto"
          @load="onFrameLoad"
        />
        <div v-if="maskVisible" class="gf-mask">
          <i v-if="!maskActionsVisible" class="gf-spinner" />
          <p>{{ maskText }}</p>
          <div v-if="maskActionsVisible" class="gf-mask-actions">
            <button
              type="button"
              class="gf-btn gf-btn--sm"
              @click="reloadFrame"
            >
              重新加载
            </button>
            <button
              type="button"
              class="gf-btn gf-btn--ghost gf-btn--sm"
              @click="openGrafana"
            >
              新窗口打开
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
/**
 * Grafana 地址一律取后端 GET /api/system/info 的 grafanaUrl, 前端不写死:
 * 生产环境里 localhost:3000 指向的是「浏览器所在的那台机器」(客户端), 写死必然打不开 Grafana;
 * 后端没配 / 配成回环地址时退回同源 /grafana/ 反代(见 @/api/system)。
 */
import { getGrafanaEntry } from "@/api/system";

/** 后端下发的 Grafana 面板名, 展示前去掉「大盘 / 大屏」这类叫法 */
const grafanaName = ref("");
const addrLoading = ref(true);

/** 超过该时长仍无 load 事件, 认为面板没起来; 这之前只显示"加载中", 不暴露失败原因和操作按钮 */
const LOAD_TIMEOUT = 10000;
/** 切换菜单/重新加载时遮罩稍晚出现, 面板正常加载很快, 避免失败提示闪一下像挂了 */
const MASK_DELAY = 400;
const LOADING_TIP = "Grafana 面板加载中…";
/** 预览缩放: 默认 100% 按实际尺寸显示; 缩小后按视口排版可视范围更大, 超出容器时出现滚动条 */
const ZOOM_KEY = "screen:device-monitor:grafana-zoom:v3";
const ZOOM_DEFAULT = 100;
const ZOOM_MIN = 20;
const ZOOM_MAX = 100;
const ZOOM_STEP = 10;

const savedUrl = ref("");
const zoom = ref(ZOOM_DEFAULT);
/** 全屏预览: 面板铺满整个浏览器视口, 按 1:1 显示, 便于演示时看清细节 */
const full = ref(false);
const panelEl = ref<HTMLElement | null>(null);

const frameKey = ref(0);
const frameReady = ref(false);
const loadTimeout = ref(false);
/** 过了 MASK_DELAY 才允许遮罩出现 */
const maskDelayPassed = ref(false);
/** null 表示还在探测 */
const reachable = ref<boolean | null>(null);

let timer: ReturnType<typeof setTimeout> | undefined;
let maskTimer: ReturnType<typeof setTimeout> | undefined;
let probeToken = 0;

/** 面板标题: 后端名称去掉「大盘 / 大屏」字样 */
const panelTitle = computed(() => {
  const name = grafanaName.value
    .replace(/大盘|大屏/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return name || "EU 设备监控平台（Grafana）";
});

/** 展示/提示用的绝对地址: 同源路径补上当前 origin, 便于看清实际访问的是谁 */
const displayUrl = computed(() => {
  const url = savedUrl.value;
  if (!url) return "—";
  if (!url.startsWith("/")) return url;
  return `${window.location.origin}${url}`;
});

const loadFailTip = computed(
  () => `无法连接 ${displayUrl.value}，请确认 Grafana 已启动、地址可达`
);
/** 地址探测可达但 iframe 始终没有 load 事件: 说明是内嵌被客户端拦截, 而不是服务不可达 */
const embedBlockTip = computed(
  () =>
    `${displayUrl.value} 可访问，但内嵌被浏览器或 X-Frame-Options 拦截，请点「新窗口打开」查看，或让 Grafana 开启 allow_embedding = true`
);

const maskVisible = computed(
  () => !savedUrl.value || (!frameReady.value && maskDelayPassed.value)
);
/** 宽限期内(10s)只提示加载中, 到期才给出结论与「重新加载 / 新窗口打开」 */
const maskActionsVisible = computed(
  () => loadTimeout.value && !!savedUrl.value
);
const maskText = computed(() => {
  if (!savedUrl.value) {
    return addrLoading.value
      ? "正在获取 Grafana 地址…"
      : "未获取到可用的 Grafana 地址，请联系管理员在系统信息里配置 grafanaUrl";
  }
  if (!loadTimeout.value) return LOADING_TIP;
  if (reachable.value === false) return loadFailTip.value;
  return embedBlockTip.value;
});
const zoomPct = computed(() => Math.round(zoom.value));

/** 全屏时不缩放(1:1 铺满视口), 常规模式按用户设定的比例缩小以看到完整面板 */
const frameStyle = computed(() =>
  full.value
    ? "--gf-zoom:1;--gf-inv:1"
    : `--gf-zoom:${zoom.value / 100};--gf-inv:${100 / zoom.value}`
);

async function toggleFull() {
  if (full.value) {
    full.value = false;
    if (document.fullscreenElement) void document.exitFullscreen();
    return;
  }
  const el = panelEl.value;
  if (!el) return;
  // 先切布局再请求全屏: 浏览器禁用全屏时也退化成页内铺满, 不会白按
  full.value = true;
  el.requestFullscreen().catch(() => {});
}

/** Esc/系统操作退出全屏时同步按钮状态 */
function onFullscreenChange() {
  if (document.fullscreenElement !== panelEl.value) full.value = false;
}

function onKeydown(event: KeyboardEvent) {
  if (event.key !== "Escape" || !full.value) return;
  full.value = false;
  if (document.fullscreenElement) void document.exitFullscreen();
}

function zoomBy(delta: number) {
  const next = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, zoom.value + delta));
  if (next === zoom.value) return;
  zoom.value = next;
  localStorage.setItem(ZOOM_KEY, String(next));
}

/** 补全协议与结尾斜杠; 以 / 开头的同源路径原样保留; 非法地址返回空串 */
function normalizeUrl(raw: string) {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("/")) return trimmed.replace(/\/{2,}/g, "/");
  const withScheme = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `http://${trimmed}`;
  try {
    const url = new URL(withScheme);
    if (!url.host) return "";
    // 深链(如 /d/eu-overview)保持原样, 只在根路径补斜杠, 否则 Grafana 路由会 404
    return url.toString();
  } catch {
    return "";
  }
}

/**
 * iframe 连不上时浏览器也会触发 load 事件(落在错误页), 单靠 load 无法区分成功与失败,
 * 因此先用 no-cors 请求探一次可达性: 网络层失败会 reject, 成功则返回 opaque response。
 */
async function probeOnce(url: string) {
  const ctrl = new AbortController();
  const abortTimer = setTimeout(() => ctrl.abort(), 2500);
  try {
    await fetch(url, {
      mode: "no-cors",
      cache: "no-store",
      signal: ctrl.signal,
    });
    return true;
  } catch {
    return false;
  } finally {
    clearTimeout(abortTimer);
  }
}

/** 首次探测可能被页面切换/重载打断, 失败后重试一次再判定不可达; 整体控制在几秒内, 早于 10s 宽限期得出结果 */
async function probe() {
  if (!savedUrl.value) return;
  const token = ++probeToken;
  reachable.value = null;
  for (const [i, wait] of [0, 500].entries()) {
    if (wait) await new Promise((resolve) => setTimeout(resolve, wait));
    if (token !== probeToken) return;
    if (await probeOnce(savedUrl.value)) {
      if (token !== probeToken) return;
      reachable.value = true;
      return;
    }
    // 最后一次仍失败才判定不可达
    if (i === 1 && token === probeToken) {
      reachable.value = false;
      // 连不上时 iframe 的 load 来自浏览器错误页, 撤回"已加载"避免把错误页当面板
      frameReady.value = false;
    }
  }
}

function startTimer() {
  clearTimeout(timer);
  clearTimeout(maskTimer);
  loadTimeout.value = false;
  maskDelayPassed.value = false;
  maskTimer = setTimeout(() => {
    maskDelayPassed.value = true;
  }, MASK_DELAY);
  timer = setTimeout(() => {
    loadTimeout.value = true;
  }, LOAD_TIMEOUT);
}

function onFrameLoad() {
  // 探测明确失败时保持遮罩, 避免把错误页当成加载成功;
  // 这里也不清 10s 超时定时器: iframe 连不上时会先触发 load(错误页), 清掉就再也等不到失败提示
  if (reachable.value === false) return;
  frameReady.value = true;
}

function reloadFrame() {
  frameReady.value = false;
  startTimer();
  frameKey.value += 1;
  probe();
}

function openGrafana() {
  if (!savedUrl.value) return;
  window.open(savedUrl.value, "_blank", "noopener,noreferrer");
}

/** 地址就绪后才挂 iframe / 启动探测与计时, 避免用空地址去探测 */
function applyUrl(url: string) {
  savedUrl.value = url;
  probe();
  startTimer();
}

onMounted(async () => {
  const cachedZoom = Number(localStorage.getItem(ZOOM_KEY));
  if (Number.isFinite(cachedZoom) && cachedZoom) {
    zoom.value = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, cachedZoom));
  }
  window.addEventListener("keydown", onKeydown);
  document.addEventListener("fullscreenchange", onFullscreenChange);

  try {
    const entry = await getGrafanaEntry();
    grafanaName.value = entry.name;
    const url = normalizeUrl(entry.url);
    if (url) applyUrl(url);
  } catch {
    // 拿不到地址时由遮罩提示联系管理员, 页面本身不报错
  } finally {
    addrLoading.value = false;
  }
});

onBeforeUnmount(() => {
  clearTimeout(timer);
  clearTimeout(maskTimer);
  window.removeEventListener("keydown", onKeydown);
  document.removeEventListener("fullscreenchange", onFullscreenChange);
});
</script>

<style scoped lang="scss">
/* 与策略查询一致：整页撑满内容区，卡片自适应屏幕高度 */
.dev.view.show {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  padding-bottom: 0;

  .panel {
    display: flex;
    flex: 1 1 auto;
    flex-direction: column;
    min-height: 0;
    margin-bottom: 0;
  }

  .panel-head {
    flex: none;
  }
}

/* 全屏预览: 卡片交给浏览器全屏, 铺满视口 */
.panel.is-full {
  position: fixed;
  inset: 0;
  z-index: 40;
  margin: 0;
  background: #05080f;
  border-radius: 0;
}

.gf-title {
  flex: none;
}

/* 工具条固定在卡片头部右端 */
.gf-tools {
  display: flex;
  flex: none;
  gap: 10px;
  align-items: center;
  margin-left: auto;
}

.gf-full-btn {
  display: inline-flex;
  flex: none;
  gap: 5px;
  align-items: center;
  height: 20px;
  padding: 0 8px;
  font-family: inherit;
  font-size: 11px;
  line-height: 1;
  color: var(--txt2);
  cursor: pointer;
  background: rgb(255 255 255 / 6%);
  border: 1px solid var(--line2);
  border-radius: 4px;
  transition:
    color 0.2s,
    border-color 0.2s;

  svg {
    width: 11px;
    height: 11px;
    fill: none;
    stroke: currentcolor;
    stroke-linecap: round;
    stroke-linejoin: round;
    stroke-width: 2.2;
  }

  &:hover:not(:disabled) {
    color: #dce8f5;
    border-color: rgb(120 226 205 / 60%);
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.45;
  }
}

.gf-frame-wrap {
  position: relative;
  flex: 1 1 auto;
  min-height: 320px;
  margin: 12px 16px 16px;
  overflow: auto;
  background: #0a1626;
  border-radius: 8px;
}

.gf-frame {
  position: absolute;
  top: 0;
  left: 0;
  width: calc(100% * var(--gf-inv, 1));
  height: calc(100% * var(--gf-inv, 1));
  border: 0;
  transform: scale(var(--gf-zoom, 1));
  transform-origin: top left;
}

.gf-zoom {
  display: flex;
  flex: none;
  gap: 4px;
  align-items: center;
}

.gf-zoom-btn {
  width: 18px;
  height: 18px;
  padding: 0;
  font-family: inherit;
  font-size: 12px;
  line-height: 1;
  color: var(--txt2);
  cursor: pointer;
  background: rgb(255 255 255 / 6%);
  border: 1px solid var(--line2);
  border-radius: 4px;
  transition:
    color 0.2s,
    border-color 0.2s;

  &:hover:not(:disabled) {
    color: #dce8f5;
    border-color: rgb(120 226 205 / 60%);
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.4;
  }
}

.gf-zoom-val {
  min-width: 34px;
  font-family: Consolas, Menlo, monospace;
  font-size: 11px;
  color: var(--txt3);
  text-align: center;
}

.gf-mask {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  gap: 14px;
  align-items: center;
  justify-content: center;
  padding: 0 18px;
  text-align: center;
  background: rgb(8 12 20 / 84%);
  border-radius: 8px;

  p {
    margin: 0;
    font-size: 12px;
    line-height: 1.8;
    color: var(--txt2);
  }
}

.gf-mask-actions {
  display: flex;
  gap: 10px;
}

.gf-spinner {
  width: 18px;
  height: 18px;
  border: 2px solid rgb(90 200 165 / 22%);
  border-top-color: #5fd0a8;
  border-radius: 50%;
  animation: gf-spin 0.9s linear infinite;
}

@keyframes gf-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
