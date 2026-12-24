const DEFAULT_BOTTOM_OFFSET = 72;
// 表格最小高度（表格位于页面下方时，计算高度可能过小，用此值兜底）
const DEFAULT_MIN_HEIGHT = 750;

// ===== 全局共享：所有表格元素共用 1 个 resize 监听 + 1 个 rAF =====
interface Entry {
  el: any;
  binding: any;
  /** VxeTable 组件实例（mounted 时解析并缓存，dev/prod 均有效） */
  vxeInst: any;
}
const registry: Entry[] = [];
let globalRaf = 0;
/** setTimeout 兜底定时器（rAF 被暂停时保证调度仍执行） */
let globalTimer = 0;

/** 判断组件类型是否为 VxeTable（terser 不重命名属性名，生产构建下仍有效） */
function isVxeTableType(type: any) {
  return !!type && (type.name === "VxeTable" || type.__name === "VxeTable");
}

/**
 * 在 vnode 树中深度优先查找 VxeTable 组件，返回其组件实例。
 */
function findVxeTableVNode(vnode: any): any {
  if (!vnode) return null;
  const type = vnode.type;
  if (typeof type === "object" && type !== null && isVxeTableType(type)) {
    return vnode.component || null;
  }
  // 组件 vnode：进入其渲染子树继续查找
  if (vnode.component && vnode.component.subTree) {
    const found = findVxeTableVNode(vnode.component.subTree);
    if (found) return found;
  }
  // 元素 / Fragment：遍历 children（数组 或 slots 对象）
  if (vnode.children && typeof vnode.children === "object") {
    const children = Array.isArray(vnode.children)
      ? vnode.children
      : Object.values(vnode.children);
    for (const child of children) {
      if (child && typeof child === "object" && child.type) {
        const found = findVxeTableVNode(child);
        if (found) return found;
      }
    }
  }
  return null;
}

/**
 * 解析 VxeTable 组件实例。
 *
 * 关键：el.__vueParentComponent 是 Vue 的 dev-only 属性（runtime-core 中仅当
 * NODE_ENV !== "production" 或 __VUE_PROD_DEVTOOLS__ 时才设置），生产构建中
 * 不存在！因此：
 *  - dev：DOM 向上遍历组件链（快速路径）；
 *  - 生产：binding.instance（组件 proxy，生产可用）-> proxy.$（内部实例）
 *    -> subTree 深度遍历找到 VxeTable vnode 的 component。
 *
 * vxe-table 的高度（customHeight）、滚动条显隐（overflowX/overflowY）都由组件内部
 * 响应式状态驱动，直接修改 DOM 高度不会同步到内部。要让它正确重算，必须修改
 * 实例的 height prop：vxe 内部 watch 到 props.height 变化后会触发 recalculate，
 * 重新计算 customHeight、body 高度以及滚动条状态。
 */
function getVxeTableInstance(el: any, binding: any) {
  // 方式一：dev 环境，DOM 向上遍历组件链
  let inst = el.__vueParentComponent;
  while (inst) {
    if (isVxeTableType(inst.type)) return inst;
    inst = inst.parent;
  }
  // 方式二：生产环境，从指令所在组件实例的渲染树中查找 VxeTable 组件
  const internal = binding?.instance?.$;
  if (internal && internal.subTree) {
    const found = findVxeTableVNode(internal.subTree);
    if (found) return found;
  }
  return null;
}

function applyHeight(entry: Entry) {
  const { el, binding, vxeInst } = entry;
  const { value } = binding;
  const bottomOffset = value?.bottomOffset || DEFAULT_BOTTOM_OFFSET;

  const winH = window.innerHeight;
  const elTop = el.getBoundingClientRect().top;

  // 测量表头高度（供非 vxe-table 分支计算 body 高度）
  const headerWrapper =
    el.querySelector(".vxe-table--header-wrapper") ||
    el.querySelector(".el-table__header-wrapper");
  const headerHeight = headerWrapper
    ? Math.round(headerWrapper.getBoundingClientRect().height)
    : 0;

  // 页面计算高度
  let height = winH - elTop - bottomOffset;

  // 统一兜底最小高度，保证表格不会过矮
  height = Math.max(height, DEFAULT_MIN_HEIGHT);

  height = Math.round(height);

  // 高度没变就跳过
  const cacheKey = `${height}`;
  if (el._adaptiveCacheKey === cacheKey) return;
  el._adaptiveCacheKey = cacheKey;

  el.style.height = height + "px";

  if (vxeInst) {
    // vxe-table：把计算出的高度同步到实例的 height prop。
    // vxe 内部 watch 到 props.height 变化后会触发 recalculate，重算
    // customHeight、body 高度和滚动条状态（calcScrollbar -> overflowX/overflowY）。
    // 这同时修复两个问题：
    //  1) 横向滚动条不出现 —— 高度变化触发 vxe 重算滚动条，而不是只改 DOM；
    //  2) 修改每页显示数量后出现大量空白 —— customHeight 保持正确，
    //     scroll-y-virtual 不再被撑到内容高度而溢出滚动容器。
    // 若模板已显式绑定 height，则尊重模板值，不覆盖。
    const props = vxeInst.props;
    if (props.height == null) {
      props.height = height;
    }
    // 注意：body-wrapper / body-inner-wrapper 的高度交由 vxe 的 updateStyle 统一
    // 计算，这里不再手动修改，避免与 vxe 内部布局冲突产生空白。
  } else {
    // 非 vxe-table（如 el-table）：维持原有 DOM 方式
    const vxeBodyWrapper = el.querySelector(".vxe-table--body-wrapper");
    if (vxeBodyWrapper) {
      const bodyHeight = height - headerHeight;
      vxeBodyWrapper.style.height = bodyHeight + "px";
      vxeBodyWrapper.style.maxHeight = bodyHeight + "px";
    }
  }
}

function flushBatch() {
  globalRaf = 0;
  if (globalTimer) {
    clearTimeout(globalTimer);
    globalTimer = 0;
  }
  nextTick(() => {
    for (let i = 0; i < registry.length; i++) {
      applyHeight(registry[i]);
    }
  });
}

function scheduleBatch() {
  if (globalRaf || globalTimer) return;
  globalRaf = requestAnimationFrame(flushBatch);
  // 兜底：页面在后台/窗口失焦时 rAF 会被浏览器暂停，globalRaf 永远非 0，
  // 后续调度全部被短路，高度永远不计算（表格塌缩）。用 setTimeout 兜底保证执行。
  // @ts-ignore
  globalTimer = setTimeout(flushBatch, 500);
}

// 全局只注册一次（模块级单例）
window.addEventListener("resize", scheduleBatch, { passive: true });

export default {
  mounted(el: any, binding: any) {
    if (
      binding.value?.propHeight &&
      !["auto", "100%"].includes(binding.value?.propHeight)
    )
      return;

    // 解析 vxe-table 实例（dev 用 __vueParentComponent，生产用 vnode 树查找）
    const vxeInst = getVxeTableInstance(el, binding);

    // vxe-table 若模板已显式绑定 height，则不接管（避免覆盖模板值、产生冲突）
    if (vxeInst && vxeInst.props.height != null) return;

    const entry: Entry = { el, binding, vxeInst };
    el._adaptiveEntry = entry;
    registry.push(entry);

    // 初始设置
    scheduleBatch();

    // 延迟检测：覆盖异步数据加载（数据从无到有后需重新计算高度）
    el._adaptiveTimers = [200, 600, 1200].map((delay) =>
      setTimeout(scheduleBatch, delay)
    );
  },

  // 去掉 updated 钩子 —— 这是性能杀手之一，组件每次更新都触发
  // 数据加载后的高度更新由上面的延迟检测覆盖

  unmounted(el: any) {
    const idx = registry.indexOf(el._adaptiveEntry);
    if (idx !== -1) registry.splice(idx, 1);
    if (el._adaptiveTimers) {
      el._adaptiveTimers.forEach(clearTimeout);
    }
    delete el._adaptiveEntry;
    delete el._adaptiveCacheKey;
    delete el._adaptiveTimers;
  },
};
