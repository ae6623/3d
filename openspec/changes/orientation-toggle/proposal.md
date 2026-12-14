# Change: 右上角横竖屏模式开关

## Why

移动端竖屏看 3D 画布视野窄，太阳系螺旋等场景需要宽视野。需要一键横竖屏切换。

## What Changes

- 头部控制区最右侧新增「⛶ 横屏 / 📱 竖屏」切换按钮。
- 三级降级策略：原生方向锁 → CSS 整页旋转兜底（移动端）→ 仅全屏（桌面端）。
- 新建 `orient.js` 承载开关逻辑，含全屏退出自动复位。
- 前置改造：`renderAll` / `drawComparisonChart` 画布尺寸测量由 `getBoundingClientRect` 改为 `offsetWidth/offsetHeight`，保证 CSS 旋转下渲染不变形。
- 静态资源版本号升 `?v=20261214b`。

## Impact

- Affected specs: `sunlight-simulation`
- Affected code: `china-sun/index.html`、`china-sun/orient.js`（新）、`china-sun/style.css`、`china-sun/app.js`（2 行测量方式）
