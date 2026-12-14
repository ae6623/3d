// 沉浸横屏开关
// 原则：绝不旋转页面内容（rotate 90° 会让文字侧躺、手机上出现半屏黑屏），
// 横屏的观感交给「真正的横屏视口」+ 横屏媒体查询布局来实现：
//   1) 点按钮：requestFullscreen 让页面占满屏幕，body 加 .orient-immersive（画布优先铺满）；
//   2) 触屏设备再尝试 screen.orientation.lock('landscape')，成功即真·横屏；
//   3) 锁不了方向（iOS/微信）：保持竖屏可读，提示用户手动把手机横过来，
//      横过来后 CSS 的 orientation: landscape 布局自动接管；
//   4) 桌面端屏幕本来就是横的，只做全屏 + 画布优先，不做方向锁。
(function () {
  const toggle = document.getElementById('orientToggle');
  if (!toggle) return;

  let active = false;

  // 固定的退出按钮（body 顶层，任何状态都可见可点）
  const exitBtn = document.createElement('button');
  exitBtn.id = 'orientExit';
  exitBtn.textContent = '✕ 退出横屏';
  exitBtn.setAttribute('aria-label', '退出横屏');
  document.body.appendChild(exitBtn);

  // 无法锁定方向时的提示（仅在竖屏且触屏时显示，见 CSS）
  const tip = document.createElement('div');
  tip.id = 'orientTip';
  tip.textContent = '↻ 请把手机横过来，画布会自动铺满横屏';
  document.body.appendChild(tip);

  const isTouch = window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;

  function setActive(on) {
    active = on;
    toggle.setAttribute('aria-pressed', String(on));
    toggle.classList.toggle('active', on);
    exitBtn.classList.toggle('hidden', !on);
    document.body.classList.toggle('orient-tip', on && isTouch);
  }

  function relayout() {
    window.dispatchEvent(new Event('resize'));
    if (typeof window.renderAll === 'function') window.renderAll();
  }

  async function requestFullscreen() {
    const el = document.documentElement;
    try {
      if (el.requestFullscreen) await el.requestFullscreen();
      else if (el.webkitRequestFullscreen) await el.webkitRequestFullscreen();
    } catch (e) { /* 全屏被拒：沉浸布局仍然生效 */ }
  }

  async function lockLandscape() {
    try {
      const so = screen.orientation;
      if (so && typeof so.lock === 'function') await so.lock('landscape');
    } catch (e) { /* 锁不了方向：由用户手动横屏 + 媒体查询兜底 */ }
  }

  async function enter() {
    await requestFullscreen();
    if (isTouch) await lockLandscape();
    document.body.classList.add('orient-immersive');
    setActive(true);
    relayout();
    setTimeout(relayout, 120);
    setTimeout(relayout, 400);
  }

  async function exit() {
    try { const so = screen.orientation; if (so && typeof so.unlock === 'function') so.unlock(); } catch (e) {}
    try { if (document.fullscreenElement) await document.exitFullscreen(); } catch (e) {}
    document.body.classList.remove('orient-immersive', 'orient-tip');
    setActive(false);
    setTimeout(relayout, 0);
    setTimeout(relayout, 200);
  }

  toggle.addEventListener('click', () => (active ? exit() : enter()));
  exitBtn.addEventListener('click', exit);

  // 用户按返回键/Esc 退出全屏：自动复位
  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement && active) {
      document.body.classList.remove('orient-immersive', 'orient-tip');
      setActive(false);
      relayout();
    }
  });

  // 设备旋转后重新测量画布
  window.addEventListener('orientationchange', () => setTimeout(relayout, 150));

  setActive(false);
})();
