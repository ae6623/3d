// 沉浸式横屏开关
// 两条路，按设备能力自动选择：
//   1) 原生路（真·横屏自适应）：requestFullscreen + screen.orientation.lock('landscape')
//      成功 → 浏览器原生旋转，视口真变横屏，媒体查询按长边跑，文字直立，最理想。
//   2) CSS 兜底路（仅 iOS / 微信等锁不了方向时）：把 .app-shell 旋转 90°。
//      无法让媒体查询按横屏重跑，是次优方案，但能获得横屏视野。
//
// 退出按钮：独立挂在 body 顶层，固定右上角，不随旋转，任何状态都可见可点。
(function () {
  const toggle = document.getElementById('orientToggle');
  if (!toggle) return;

  let active = false;

  // 固定的退出按钮（body 顶层，不进 app-shell，避免跟着被旋转/丢出可见区）
  let exitBtn = document.getElementById('orientExit');
  if (!exitBtn) {
    exitBtn = document.createElement('button');
    exitBtn.id = 'orientExit';
    exitBtn.textContent = '✕ 退出横屏';
    exitBtn.setAttribute('aria-label', '退出横屏');
    document.body.appendChild(exitBtn);
  }

  function setActive(on) {
    active = on;
    toggle.setAttribute('aria-pressed', String(on));
    exitBtn.classList.toggle('hidden', !on);
  }

  function relayout() {
    window.dispatchEvent(new Event('resize'));
    if (typeof window.renderAll === 'function') window.renderAll();
  }

  // 原生路：尝试全屏 + 锁横屏。返回是否成功锁定。
  async function tryNativeLandscape() {
    try {
      const el = document.documentElement;
      if (el.requestFullscreen) await el.requestFullscreen();
      else if (el.webkitRequestFullscreen) await el.webkitRequestFullscreen();
    } catch (e) { /* 全屏可能被拒，继续尝试方向锁 */ }
    try {
      const so = screen.orientation;
      if (so && typeof so.lock === 'function') {
        await so.lock('landscape');
        return true;
      }
    } catch (e) { /* 锁失败，走 CSS 兜底 */ }
    return false;
  }

  async function enter() {
    const native = await tryNativeLandscape();
    if (native) {
      document.body.classList.add('orient-native');
    } else {
      document.body.classList.add('orient-landscape');
    }
    setActive(true);
    if (typeof window.renderAll === 'function') window.renderAll();
    setTimeout(relayout, 120);
    setTimeout(relayout, 400);
  }

  async function exit() {
    try { const so = screen.orientation; if (so && typeof so.unlock === 'function') so.unlock(); } catch (e) {}
    try { if (document.fullscreenElement) await document.exitFullscreen(); } catch (e) {}
    document.body.classList.remove('orient-native', 'orient-landscape');
    setActive(false);
    setTimeout(relayout, 120);
    setTimeout(relayout, 400);
  }

  toggle.addEventListener('click', () => (active ? exit() : enter()));
  exitBtn.addEventListener('click', exit);

  // 用户按返回键退出全屏：自动复位
  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement && active) {
      document.body.classList.remove('orient-native', 'orient-landscape');
      setActive(false);
      relayout();
    }
  });

  setActive(false);
})();
