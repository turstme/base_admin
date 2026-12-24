<template>
  <div class="screen-root">
    <div class="bg-layer">
      <!-- 流畅模式下直接不渲染：WebGL 的 requestAnimationFrame 循环连同粒子/连线一起停掉 -->
      <ThreeBackground v-if="!branding.reduceMotion" />
      <div class="bg-scan" />
      <div class="bg-vignette" />
    </div>

    <aside>
      <div
        class="brand"
        :class="{ 'no-logo': !branding.logoVisible }"
        :data-layout="branding.layout"
        :style="brandStyle"
      >
        <img v-if="branding.logoVisible" :src="branding.logo" alt="logo" />
        <div class="bt">
          <b>{{ branding.title }}</b>
          <span>{{ branding.subtitle }}</span>
        </div>
      </div>

      <nav>
        <div
          v-for="m in MENUS"
          :key="m.key"
          class="nav-item"
          :class="{ active: activeKey === m.key }"
          @click="go(m.key)"
        >
          <svg viewBox="0 0 24 24">
            <path v-for="(d, i) in m.icon" :key="i" :d="d" />
          </svg>
          {{ m.label }}
        </div>
      </nav>

      <div class="foot">
        <b>示例科技有限公司</b>
        <br />
        通用运维管理 · 监控与策略
      </div>
    </aside>

    <main>
      <header>
        <h1>{{ pageTitle }}</h1>
        <div class="crumb">
          {{ branding.title }} /
          <b>{{ pageCrumb }}</b>
        </div>
        <div class="hspacer" />
        <div class="clock">{{ clock }}</div>
        <el-tooltip content="外观设置" placement="bottom">
          <button
            class="hdr-btn"
            type="button"
            aria-label="外观设置"
            @click="settingOpen = true"
          >
            <svg viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="3.2" />
              <path
                d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1.03 1.56V21a2 2 0 1 1-4 0v-.09A1.7 1.7 0 0 0 9 19.32a1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.56-1.03H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.65 9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 4.64 1.7 1.7 0 0 0 10.03 3.1V3a2 2 0 1 1 4 0v.09A1.7 1.7 0 0 0 15.06 4.7a1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.36 9c.24.6.82 1.02 1.47 1.03H21a2 2 0 1 1 0 4h-.09c-.65.01-1.23.43-1.47 1.03z"
              />
            </svg>
          </button>
        </el-tooltip>
      </header>

      <div class="content">
        <router-view />
      </div>
    </main>

    <BrandingSettings v-model="settingOpen" />
  </div>
</template>

<script setup lang="ts">
import BrandingSettings from "./BrandingSettings.vue";
import ThreeBackground from "@/components/ThreeBackground/index.vue";
import { useScreenBranding } from "@/hooks/useScreenBranding";

type MenuKey = "query" | "monitor";

interface MenuItem {
  key: MenuKey;
  label: string;
  title: string;
  path: string;
  crumb: string;
  icon: string[];
}

const MENUS: MenuItem[] = [
  {
    key: "query",
    label: "策略查询",
    title: "策略查询",
    path: "/screen/strategy-query",
    crumb: "策略查询",
    icon: [
      "M10.5 10.5m-6.5 0a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0-13 0",
      "M15.5 15.5 L21 21",
    ],
  },
  {
    key: "monitor",
    label: "设备监控",
    title: "设备监控",
    path: "/screen/device-monitor",
    crumb: "设备监控（Grafana）",
    icon: ["M3 12h4l3-8 4 16 3-8h4"],
  },
];

const route = useRoute();
const router = useRouter();

const activeKey = computed<MenuKey | null>(() => {
  if (route.path.includes("device-monitor")) return "monitor";
  if (route.path.includes("strategy-query")) return "query";
  return null;
});
const current = computed<MenuItem | null>(
  () => MENUS.find((m) => m.key === activeKey.value) ?? null
);
// 非菜单页（如 404）没有对应菜单项，顶栏回退到通用文案
const pageTitle = computed(() => current.value?.title ?? "页面不存在");
const pageCrumb = computed(() => current.value?.crumb ?? "404 Not Found");

function go(key: MenuKey) {
  const target = MENUS.find((m) => m.key === key);
  if (target && target.path !== route.path) router.push(target.path);
}

const clock = ref("--");
const settingOpen = ref(false);

const { branding } = useScreenBranding();

const brandStyle = computed(() => ({
  "--brand-logo-h": `${branding.logoSize}px`,
  "--brand-title-fs": `${branding.titleSize}px`,
}));

watchEffect(() => {
  document.title = branding.title;
});
let timer: ReturnType<typeof setInterval> | null = null;

function pad(n: number) {
  return n < 10 ? `0${n}` : `${n}`;
}

function tick() {
  const d = new Date();
  clock.value = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

onMounted(() => {
  tick();
  timer = setInterval(tick, 1000);
  document.body.classList.add("screen-mode");
});

onBeforeUnmount(() => {
  if (timer) clearInterval(timer);
  document.body.classList.remove("screen-mode");
});
</script>

<style lang="scss">
@use "../../styles/screen";
</style>
