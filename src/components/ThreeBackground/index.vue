<template>
  <canvas ref="canvasRef" class="bg-canvas" />
</template>

<script setup lang="ts">
import * as THREE from "three";

/**
 * 大屏背景特效：漂浮散点 + 邻近点自动连线（星座式线段集合）
 * 无网格、无叠加混合、慢速漂移，只做氛围底噪，避免整屏发亮晃眼；
 * 仅视觉层，不参与业务交互。
 */
const canvasRef = ref<HTMLCanvasElement | null>(null);

const POINT_COUNT = 220;
const BOUND_X = 21;
const BOUND_Y = 12;
const Z_NEAR = -5;
const Z_FAR = -30;
const LINK_DISTANCE = 4.8;
const MAX_LINK_PER_POINT = 4;
const MAX_SEGMENTS = POINT_COUNT * MAX_LINK_PER_POINT;
// 基准尺寸：1920×1080 下粒子直径（CSS px），其它分辨率按视口等比缩放
const BASE_POINT_SIZE = 1.6;
const BASE_MIN_SIDE = 1080;

const POINT_PALETTE = ["#9aa7b8", "#8fa3c0", "#9cbbb4", "#c2c8d2"];
const LINE_COLOR = new THREE.Color("#9fb0c4");

let renderer: THREE.WebGLRenderer | null = null;
let scene: THREE.Scene | null = null;
let camera: THREE.PerspectiveCamera | null = null;
let frameId = 0;
let resizeObserver: ResizeObserver | null = null;
let clock: THREE.Clock | null = null;

let nodes: THREE.Points | null = null;
let links: THREE.LineSegments | null = null;

const disposables: { dispose: () => void }[] = [];
const pointer = { x: 0, y: 0 };
const cameraTarget = { x: 0, y: 0 };

const nodePositions = new Float32Array(POINT_COUNT * 3);
const nodeSpeeds = new Float32Array(POINT_COUNT);
const nodeDepths = new Float32Array(POINT_COUNT);
const linkPositions = new Float32Array(MAX_SEGMENTS * 2 * 3);
const linkColors = new Float32Array(MAX_SEGMENTS * 2 * 3);
const linkDegrees = new Uint8Array(POINT_COUNT);

function track<T extends { dispose: () => void }>(item: T): T {
  disposables.push(item);
  return item;
}

function createNodes() {
  const colors = new Float32Array(POINT_COUNT * 3);
  const palette = POINT_PALETTE.map((hex) => new THREE.Color(hex));

  for (let i = 0; i < POINT_COUNT; i++) {
    nodePositions[i * 3] = (Math.random() - 0.5) * 2 * BOUND_X;
    nodePositions[i * 3 + 1] = (Math.random() - 0.5) * 2 * BOUND_Y;
    nodePositions[i * 3 + 2] = Z_FAR + Math.random() * (Z_NEAR - Z_FAR);
    nodeSpeeds[i] = 0.16 + Math.random() * 0.22;
    // 越远的点越暗，避免整屏均匀发亮
    nodeDepths[i] =
      0.3 + (1 - Math.abs(nodePositions[i * 3 + 2]) / Math.abs(Z_FAR)) * 0.55;

    const color = palette[Math.floor(Math.random() * palette.length)];
    colors[i * 3] = color.r * nodeDepths[i];
    colors[i * 3 + 1] = color.g * nodeDepths[i];
    colors[i * 3 + 2] = color.b * nodeDepths[i];
  }

  const geometry = track(new THREE.BufferGeometry());
  geometry.setAttribute(
    "position",
    new THREE.BufferAttribute(nodePositions, 3).setUsage(THREE.DynamicDrawUsage)
  );
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  const material = track(
    new THREE.PointsMaterial({
      // 关闭透视缩放，让飘到近处的点也保持同样大小，避免忽大忽亮
      size: BASE_POINT_SIZE,
      sizeAttenuation: false,
      vertexColors: true,
      transparent: true,
      opacity: 0.7,
      depthWrite: false,
    })
  );

  return new THREE.Points(geometry, material);
}

function createLinks() {
  const geometry = track(new THREE.BufferGeometry());
  geometry.setAttribute(
    "position",
    new THREE.BufferAttribute(linkPositions, 3).setUsage(THREE.DynamicDrawUsage)
  );
  geometry.setAttribute(
    "color",
    new THREE.BufferAttribute(linkColors, 3).setUsage(THREE.DynamicDrawUsage)
  );
  geometry.setDrawRange(0, 0);

  const material = track(
    new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    })
  );

  return new THREE.LineSegments(geometry, material);
}

function driftNodes(delta: number) {
  for (let i = 0; i < POINT_COUNT; i++) {
    const i3 = i * 3;
    const speed = nodeSpeeds[i];
    nodePositions[i3] += delta * speed * 0.9;
    nodePositions[i3 + 1] += delta * speed * 0.32;

    if (nodePositions[i3] > BOUND_X) nodePositions[i3] = -BOUND_X;
    if (nodePositions[i3 + 1] > BOUND_Y) nodePositions[i3 + 1] = -BOUND_Y;
  }
}

function rebuildLinks() {
  const limit = LINK_DISTANCE * LINK_DISTANCE;
  let slot = 0;
  linkDegrees.fill(0);

  for (let a = 0; a < POINT_COUNT && slot < MAX_SEGMENTS; a++) {
    const a3 = a * 3;
    const ax = nodePositions[a3];
    const ay = nodePositions[a3 + 1];
    const az = nodePositions[a3 + 2];

    for (let b = a + 1; b < POINT_COUNT && slot < MAX_SEGMENTS; b++) {
      if (linkDegrees[a] >= MAX_LINK_PER_POINT) break;
      if (linkDegrees[b] >= MAX_LINK_PER_POINT) continue;

      const b3 = b * 3;
      const dx = ax - nodePositions[b3];
      const dy = ay - nodePositions[b3 + 1];
      const dz = az - nodePositions[b3 + 2];
      const dist = dx * dx + dy * dy + dz * dz;
      if (dist > limit) continue;

      const strength = 1 - Math.sqrt(dist) / LINK_DISTANCE;
      const alpha =
        (0.25 + 0.55 * strength) * Math.min(nodeDepths[a], nodeDepths[b]);

      const offset = slot * 6;
      linkPositions[offset] = ax;
      linkPositions[offset + 1] = ay;
      linkPositions[offset + 2] = az;
      linkPositions[offset + 3] = nodePositions[b3];
      linkPositions[offset + 4] = nodePositions[b3 + 1];
      linkPositions[offset + 5] = nodePositions[b3 + 2];

      for (let v = 0; v < 2; v++) {
        const c = offset + v * 3;
        linkColors[c] = LINE_COLOR.r * alpha;
        linkColors[c + 1] = LINE_COLOR.g * alpha;
        linkColors[c + 2] = LINE_COLOR.b * alpha;
      }

      linkDegrees[a]++;
      linkDegrees[b]++;
      slot++;
    }
  }

  const geometry = links?.geometry;
  if (!geometry) return;
  geometry.setDrawRange(0, slot * 2);
  (geometry.getAttribute("position") as THREE.BufferAttribute).needsUpdate =
    true;
  (geometry.getAttribute("color") as THREE.BufferAttribute).needsUpdate = true;
}

function handlePointerMove(event: PointerEvent) {
  pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
  pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
}

function handleVisibility() {
  if (!clock) return;
  if (document.hidden) {
    cancelAnimationFrame(frameId);
    frameId = 0;
  } else if (!frameId) {
    clock.getDelta();
    frameId = requestAnimationFrame(animate);
  }
}

function animate() {
  frameId = requestAnimationFrame(animate);
  if (!renderer || !scene || !camera || !clock) return;

  const delta = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  // 轻微视差（幅度 < 0.5 个单位），不产生明显位移感
  cameraTarget.x += (pointer.x * 0.5 - cameraTarget.x) * 0.03;
  cameraTarget.y += (-pointer.y * 0.32 - cameraTarget.y) * 0.03;
  camera.position.x = cameraTarget.x;
  camera.position.y = cameraTarget.y + 0.2;
  camera.lookAt(0, 0, -8);

  driftNodes(delta);
  rebuildLinks();

  if (nodes) {
    (
      nodes.geometry.getAttribute("position") as THREE.BufferAttribute
    ).needsUpdate = true;
    nodes.rotation.z = Math.sin(elapsed * 0.03) * 0.03;
  }

  renderer.render(scene, camera);
}

function applyPointSize(width: number, height: number) {
  const material = nodes?.material as THREE.PointsMaterial | undefined;
  if (!material) return;
  const scale = Math.min(
    1.15,
    Math.max(0.58, Math.min(width, height) / BASE_MIN_SIDE)
  );
  const cssSize = BASE_POINT_SIZE * scale;
  // sizeAttenuation 关闭时 size 按设备像素计，需要乘上 DPR 才能得到一致的视觉大小
  const next = Math.round(cssSize * (window.devicePixelRatio || 1) * 100) / 100;
  if (material.size === next) return;
  material.size = next;
  material.needsUpdate = true;
}

function resize() {
  const canvas = canvasRef.value;
  if (!canvas || !renderer || !camera) return;
  const width = canvas.clientWidth || window.innerWidth;
  const height = canvas.clientHeight || window.innerHeight;
  renderer.setSize(width, height, false);
  camera.aspect = width / Math.max(1, height);
  camera.updateProjectionMatrix();
  applyPointSize(width, height);
}

onMounted(() => {
  const canvas = canvasRef.value;
  if (!canvas) return;

  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
  } catch {
    // 不支持 WebGL 时退化为纯 CSS 背景，不影响业务页面
    return;
  }

  // 用满设备像素比，避免 CSS 尺寸放大导致的线条发虚
  renderer.setPixelRatio(window.devicePixelRatio || 1);
  renderer.setClearColor(0x000000, 0);

  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(58, 1, 0.1, 120);
  camera.position.set(0, 0.2, 9);

  nodes = createNodes();
  links = createLinks();
  scene.add(nodes, links);

  clock = new THREE.Clock();
  resize();
  frameId = requestAnimationFrame(animate);

  resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", handlePointerMove, { passive: true });
  document.addEventListener("visibilitychange", handleVisibility);
});

onBeforeUnmount(() => {
  cancelAnimationFrame(frameId);
  frameId = 0;
  resizeObserver?.disconnect();
  resizeObserver = null;
  window.removeEventListener("resize", resize);
  window.removeEventListener("pointermove", handlePointerMove);
  document.removeEventListener("visibilitychange", handleVisibility);
  disposables.forEach((item) => item.dispose());
  disposables.length = 0;
  renderer?.dispose();
  renderer = null;
  scene = null;
  camera = null;
  clock = null;
  nodes = null;
  links = null;
});
</script>
