// 横竖屏切换开关（右上角按钮）
// 策略：优先 原生全屏 + screen.orientation.lock('landscape')（Android Chrome/X5 支持）；
// 方向锁不可用的移动端（如 iOS Safari）回退为 CSS 整页旋转 90°；桌面端仅做布局提示，不旋转。
(function () {
  const btn = document.getElementById('orientToggle');
  if (!btn) return;

  let landscape = false;
  let usedNativeLock = false;
  const isCoarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;

  function render() {
    btn.textContent = landscape ? '📱 竖屏' : '⛶ 横屏';
    btn.classList.toggle('active', landscape);
    btn.setAttribute('aria-pressed', String(landscape));
  }

  function relayout() {
    window.dispatchEvent(new Event('resize'));
    window.dispatchEvent(new Event('orientationchange'));
    if (typeof window.renderAll === 'function') window.renderAll();
  }

  async function enter() {
    // 1. 尝试进入全屏（横屏锁的前置条件，同时提升沉浸感）
    try {
      if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
    } catch (e) { /* 全屏被拒时仍继续尝试方向锁 */ }

    // 2. 尝试原生方向锁
    try {
      if (screen.orientation && screen.orientation.lock) {
        await screen.orientation.lock('landscape');
        usedNativeLock = true;
      }
    } catch (e) {
      usedNativeLock = false;
    }

    // 3. 无方向锁时的兜底：移动端 CSS 旋转整页；桌面端不旋转
    if (!usedNativeLock) {
      if (!isCoarse) {
        landscape = false;
        render();
        return;
      }
      document.body.classList.add('force-landscape');
    }

    landscape = true;
    render();
    setTimeout(relayout, 80);
  }

  async function exit() {
    try {
      if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock();
    } catch (e) { /* 忽略 */ }
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
    } catch (e) { /* 忽略 */ }
    document.body.classList.remove('force-landscape');
    usedNativeLock = false;
    landscape = false;
    render();
    setTimeout(relayout, 80);
  }

  btn.addEventListener('click', () => (landscape ? exit() : enter()));

  // 原生横屏下用户手动退出全屏（如按返回键）时，同步回竖屏状态
  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement && landscape && usedNativeLock) {
      usedNativeLock = false;
      landscape = false;
      render();
      relayout();
    }
  });

  render();
})();
