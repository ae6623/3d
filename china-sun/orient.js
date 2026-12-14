// 沉浸横屏开关
// 目标：一键得到横屏观感 + 画布最大化 + 操作按钮单排置顶。
// 路线：
//   1) 点按钮：requestFullscreen（占满屏幕）+ body.orient-immersive（画布优先铺满）；
//   2) 触屏设备尝试 screen.orientation.lock('landscape')：成功 → 视口真·横屏，走横屏媒体查询；
//   3) 锁不了方向（iOS/微信）且当前是竖屏 → body.orient-rotated 把整页旋转 90° 呈现横屏，
//      用户把手机横过来后视口变成横屏，旋转类自动移除，切换为直立横屏布局；
//   4) 桌面端屏幕本来就是横的，只做全屏 + 画布优先，绝不旋转。
(function () {
  const toggle = document.getElementById('orientToggle');
  if (!toggle) return;

  let active = false;

  // 固定的退出按钮（body 顶层，不随页面旋转，任何状态都可见可点）
  const exitBtn = document.createElement('button');
  exitBtn.id = 'orientExit';
  exitBtn.textContent = '✕ 退出横屏';
  exitBtn.setAttribute('aria-label', '退出横屏');
  document.body.appendChild(exitBtn);

  // 竖屏兜底旋转时的提示（不随旋转，保持直立可读）
  const tip = document.createElement('div');
  tip.id = 'orientTip';
  tip.textContent = '↻ 请把手机横过来';
  document.body.appendChild(tip);

  const isTouch = window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
  const mqPortrait = window.matchMedia('(orientation: portrait)');

  function setActive(on) {
    active = on;
    toggle.setAttribute('aria-pressed', String(on));
    toggle.classList.toggle('active', on);
    exitBtn.classList.toggle('hidden', !on);
    document.body.classList.toggle('orient-tip', on && isTouch);
  }

  // 只有「触摸设备 + 竖屏 + 沉浸激活」才补一个 90° 旋转，桌面和已横屏视口永不旋转
  function syncRotation() {
    const rotate = active && isTouch && mqPortrait.matches;
    document.body.classList.toggle('orient-rotated', rotate);
  }

  function relayout() {
    window.dispatchEvent(new Event('resize'));
    if (typeof window.renderAll === 'function') window.renderAll();
  }

  function relayoutSoon() {
    syncRotation();
    relayout();
    setTimeout(relayout, 120);
    setTimeout(relayout, 400);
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
    } catch (e) { /* 锁不了方向：交给竖屏旋转兜底 */ }
  }

  async function enter() {
    await requestFullscreen();
    if (isTouch) await lockLandscape();
    document.body.classList.add('orient-immersive');
    setActive(true);
    relayoutSoon();
  }

  async function exit() {
    try { const so = screen.orientation; if (so && typeof so.unlock === 'function') so.unlock(); } catch (e) {}
    try { if (document.fullscreenElement) await document.exitFullscreen(); } catch (e) {}
    setActive(false);
    syncRotation();
    setTimeout(relayout, 0);
    setTimeout(relayout, 200);
  }

  toggle.addEventListener('click', () => (active ? exit() : enter()));
  exitBtn.addEventListener('click', exit);

  // 用户按返回键/Esc 退出全屏：自动复位
  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement && active) {
      setActive(false);
      syncRotation();
      relayout();
    }
  });

  // 竖屏 ↔ 横屏切换：收起/恢复兜底旋转并重绘画布
  const onOrientationChange = () => relayoutSoon();
  if (mqPortrait.addEventListener) mqPortrait.addEventListener('change', onOrientationChange);
  else if (mqPortrait.addListener) mqPortrait.addListener(onOrientationChange);
  window.addEventListener('orientationchange', () => setTimeout(onOrientationChange, 150));

  setActive(false);
})();
