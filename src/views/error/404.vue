<script setup lang="ts">
import { useRouter } from "vue-router";

defineOptions({
  name: "Page404",
});

const router = useRouter();

function goHome() {
  router.replace("/screen/strategy-query");
}

function goBack() {
  if (window.history.state?.back) {
    router.back();
  } else {
    goHome();
  }
}
</script>

<template>
  <div class="nf">
    <section class="panel nf-panel">
      <div class="nf-code">
        <span class="d">4</span>
        <span class="ring">
          <i />
        </span>
        <span class="d">4</span>
      </div>

      <h2 class="nf-title">页面不存在</h2>
      <p class="nf-desc">
        你访问的页面已被移除、地址输入有误，或暂时无法访问。
      </p>

      <div class="nf-tip">
        <span class="dot" />
        请求路径未匹配到任何菜单，请从左侧导航重新进入
      </div>

      <div class="nf-actions">
        <el-button type="primary" class="nf-btn" @click="goHome">
          返回策略查询
        </el-button>
        <el-button class="nf-btn" @click="goBack">返回上一页</el-button>
      </div>

      <div class="nf-meta">
        <span>HTTP 404 NOT FOUND</span>
        <span class="sep" />
        <span>运维管理平台 · 运维管理平台</span>
      </div>
    </section>
  </div>
</template>

<style lang="scss" scoped>
.nf {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100%;
  animation: nf-fade-up 0.36s ease both;
}

.nf-panel {
  width: 100%;
  max-width: 660px;
  padding: 42px 40px 28px;
  margin-bottom: 0;
  text-align: center;

  /* 淡格栅底纹，和其余面板的 HUD 质感保持一致 */
  &::after {
    background: linear-gradient(
        180deg,
        transparent 0%,
        rgb(77 227 198 / 5%) 100%
      ),
      repeating-linear-gradient(
        90deg,
        rgb(255 255 255 / 3%) 0 1px,
        transparent 1px 44px
      ),
      repeating-linear-gradient(
        0deg,
        rgb(255 255 255 / 3%) 0 1px,
        transparent 1px 44px
      );
    mask: radial-gradient(circle at 50% 30%, #000, transparent 78%);
  }
}

.nf-code {
  display: flex;
  gap: 14px;
  align-items: center;
  justify-content: center;
  margin-bottom: 4px;
}

.d {
  font-size: 116px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  line-height: 1;
  color: #f4f8ff;
  text-shadow:
    0 0 26px rgb(77 227 198 / 34%),
    0 0 68px rgb(77 227 198 / 16%);
}

.ring {
  position: relative;
  display: block;
  width: 76px;
  height: 76px;
  border: 12px solid rgb(244 248 255 / 88%);
  border-radius: 50%;
  box-shadow:
    0 0 26px rgb(77 227 198 / 40%),
    inset 0 0 20px rgb(77 227 198 / 22%);

  /* 旋转的缺口，表现"加载中断" */
  &::before {
    position: absolute;
    inset: -12px;
    content: "";
    border: 12px solid transparent;
    border-top-color: var(--cyan);
    border-radius: 50%;
    animation: nf-spin 2.6s linear infinite;
  }

  i {
    position: absolute;
    top: 50%;
    left: 50%;
    width: 10px;
    height: 10px;
    margin: -5px 0 0 -5px;
    background: var(--cyan);
    border-radius: 50%;
    box-shadow: 0 0 14px var(--cyan);
    animation: nf-pulse 2s ease-in-out infinite;
  }
}

.nf-title {
  margin: 22px 0 10px;
  font-size: 22px;
  font-weight: 600;
  color: #f4f8ff;
  letter-spacing: 1px;
}

.nf-desc {
  margin: 0 0 18px;
  font-size: 13px;
  line-height: 22px;
  color: var(--txt2);
}

.nf-tip {
  display: inline-flex;
  gap: 8px;
  align-items: center;
  padding: 7px 14px;
  margin-bottom: 26px;
  font-size: 12px;
  color: var(--txt3);
  background: rgb(255 255 255 / 4%);
  border: 1px solid var(--line);
  border-radius: 999px;

  .dot {
    width: 6px;
    height: 6px;
    background: var(--yellow);
    border-radius: 50%;
    box-shadow: 0 0 8px rgb(255 199 107 / 75%);
  }
}

.nf-actions {
  display: flex;
  gap: 12px;
  justify-content: center;

  .nf-btn.el-button {
    height: 34px;
    padding: 0 22px;
    margin-left: 0;
    font-size: 13px;
    font-weight: 600;
    border-radius: 9px;
    transition:
      color 0.2s ease,
      background 0.2s ease,
      border-color 0.2s ease,
      box-shadow 0.2s ease,
      transform 0.2s ease;
  }

  .nf-btn.el-button--primary {
    color: #06201c;
    text-shadow: 0 1px 0 rgb(255 255 255 / 55%);
    background:
      linear-gradient(180deg, rgb(255 255 255 / 62%), rgb(255 255 255 / 0%) 58%)
        no-repeat,
      linear-gradient(160deg, #f6fffd 0%, #d8f4ed 48%, #b7e8dd 100%);
    border: 1px solid rgb(255 255 255 / 60%);
    box-shadow:
      inset 0 1px 0 rgb(255 255 255 / 92%),
      0 10px 24px -14px rgb(120 226 205 / 85%);

    &:hover,
    &:focus {
      color: #06201c;
      background:
        linear-gradient(
            180deg,
            rgb(255 255 255 / 75%),
            rgb(255 255 255 / 0%) 58%
          )
          no-repeat,
        linear-gradient(160deg, #fff 0%, #e4faf5 48%, #c4f0e7 100%);
      border-color: rgb(255 255 255 / 78%);
      transform: translateY(-1px);
    }
  }

  .nf-btn.el-button:not(.el-button--primary) {
    color: var(--txt2);
    background: linear-gradient(
      180deg,
      rgb(255 255 255 / 9%),
      rgb(255 255 255 / 4%)
    );
    border: 1px solid rgb(255 255 255 / 14%);
    box-shadow: inset 0 1px 0 rgb(255 255 255 / 22%);

    &:hover,
    &:focus {
      color: #fff;
      background: rgb(255 255 255 / 12%);
      border-color: rgb(255 255 255 / 26%);
      transform: translateY(-1px);
    }
  }
}

.nf-meta {
  display: flex;
  gap: 10px;
  align-items: center;
  justify-content: center;
  padding-top: 22px;
  margin-top: 26px;
  font-size: 11px;
  color: var(--txt3);
  letter-spacing: 0.6px;
  border-top: 1px solid var(--line);

  .sep {
    width: 1px;
    height: 10px;
    background: var(--line2);
  }
}

@keyframes nf-spin {
  to {
    transform: rotate(360deg);
  }
}

@keyframes nf-pulse {
  0%,
  100% {
    opacity: 1;
    transform: scale(1);
  }

  50% {
    opacity: 0.5;
    transform: scale(0.7);
  }
}

@keyframes nf-fade-up {
  from {
    opacity: 0;
    transform: translateY(12px);
  }

  to {
    opacity: 1;
    transform: none;
  }
}

@media (width <= 768px) {
  .nf-panel {
    padding: 30px 20px 22px;
  }

  .d {
    font-size: 78px;
  }

  .ring {
    width: 52px;
    height: 52px;
    border-width: 9px;

    &::before {
      inset: -9px;
      border-width: 9px;
    }
  }

  .nf-actions {
    flex-direction: column;

    .nf-btn.el-button {
      width: 100%;
    }
  }
}
</style>
