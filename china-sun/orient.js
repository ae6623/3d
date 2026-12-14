// 沉浸式横屏开关（右上角按钮）
// 不再使用 CSS 旋转：旋转后媒体查询仍按设备短边判定，内部仍是竖屏单列布局，
// 且容器高度只等于短边，内容会被裁切（这就是上一版出现的问题）。
//
// 现策略：
//   1. 进入沉浸模式（body.immersive）：画布吃掉全部剩余高度，收起侧栏/对比条/图例
//   2. 尝试 requestFullscreen + screen.orientation.lock('landscape')
//      · 成功 → 真横屏，媒体查询按长边判定，走宽屏布局
//      · 失败 → 保持当前方向，但画布已最大化，布局依然完整可用
(function () {
  const btn = document.getElementById('orientToggle');
  if (!btn) return;

  let immersive = false;
  let locked = false;

  function render() {
    if (!immersive) {
      btn.textContent = '⛶ 沉浸横屏';
      btn.classList.remove('active');
    } else {
      btn.textContent = locked ? '📱 退出横屏' : '📱 退出沉浸';
      btn.classList.add('active');
    }
    btn.setAttribute('aria-pressed', String(immersive));
  }

  function relayout() {
    window.dispatchEvent(new Event('resize'));
    if (typeof window.renderAll === 'function') window.renderAll();
  }

  async function enter() {
    immersive = true;
    document.body.classList.add('immersive');
    render();
    relayout();

    // 全屏：横屏锁的前置条件，也提升沉浸感（可能被微信/浏览器拒绝）
    try {
      const el = document.documentElement;
      if (el.requestFullscreen) await el.requestFullscreen();
      else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
    } catch (e) { /* 忽略，沉浸布局已生效 */ }

    // 原生方向锁（Android 有效，iOS Safari 不支持）
    try {
      const so = screen.orientation;
      if (so && typeof so.lock === 'function') {
        await so.lock('landscape');
        locked = true;
      }
    } catch (e) {
      locked = false;
    }
    render();

    setTimeout(relayout, 120);
    setTimeout(relayout, 450);
  }

  async function exit() {
    try {
      if (screen.orientation && typeof screen.orientation.unlock === 'function') {
        screen.orientation.unlock();
      }
    } catch (e) { /* 忽略 */ }
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
    } catch (e) { /* 忽略 */ }

    locked = false;
    immersive = false;
    document.body.classList.remove('immersive');
    render();
    setTimeout(relayout, 120);
  }

  btn.addEventListener('click', () => (immersive ? exit() : enter()));

  // 用户按系统返回键退出全屏时同步复位
  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement && immersive) {
      locked = false;
      immersive = false;
      document.body.classList.remove('immersive');
      render();
      relayout();
    }
  });

  // 设备旋转后重新测量画布
  window.addEventListener('orientationchange', () => setTimeout(relayout, 200));

  render();
})();
