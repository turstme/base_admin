/**
 * 把一段同步工作切出当前任务，让浏览器先把上一帧画出来。
 *
 * 列表页 `fetchPage` 里拿到响应之后的代码（赋值 total、`.map()`、赋 rows、
 * Vue 调度刷新、vxe-table 挂载）全部跑在响应回调那一个任务里。任务不结束
 * 浏览器就不能出帧，于是出现「点了查询，loading 圈不动、整块列表卡住」的现象。
 *
 * 在拿到响应之后先 `await nextPaint()`，相当于把这条链在「取到数据」和
 * 「渲染数据」之间切开：当前帧先提交一次（loading 蒙板可见），后续的映射
 * 与表格挂载从下一帧开始，不再和响应回调合成长任务。
 */

/**
 * 等到下一帧绘制完成。
 *
 * 实现要点：`requestAnimationFrame` 回调在绘制**之前**执行，所以只在里面
 * resolve 仍然和绘制同属一帧，起不到让出作用；必须再套一个宏任务，
 * 以保证 resolve 时这一帧已经提交。
 */
export function nextPaint(): Promise<void> {
  // 支持 scheduler.yield 的浏览器：让出后按优先级立即恢复，
  // 不用等满一个 rAF 周期，对快接口更友好。
  const scheduler = (
    globalThis as {
      scheduler?: { yield?: () => Promise<unknown> };
    }
  ).scheduler;
  if (typeof scheduler?.yield === "function") {
    return scheduler.yield().then(() => undefined);
  }

  return new Promise<void>((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      resolve();
    };
    requestAnimationFrame(() => setTimeout(finish, 0));
    // 后台标签页里 rAF 不触发，兜底避免 Promise 永远 pending
    setTimeout(finish, 120);
  });
}
