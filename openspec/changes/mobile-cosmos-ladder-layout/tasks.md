# Tasks: 小屏宇宙尺度导航改为底部横排

## 1. 现状确认

- [x] 1.1 定位 `.cosmos-ladder` 样式来源：`style.css` 第 765 行起
- [x] 1.2 确认由 `cosmos.js` 动态创建并 `appendChild` 到 `#canvasWrap`
- [x] 1.3 确认显隐由 `window.renderAll` 包装函数控制（`display: flex / none`）
- [x] 1.4 确认 `.cosmos-scale` 位于 `bottom: 10px`，需为横排条预留纵向空间

## 2. 样式覆盖

- [x] 2.1 追加 `@media (max-width: 1080px)` 块
- [x] 2.2 `.cosmos-ladder` 改为 `left/right: 8px`、`bottom: 58px`、`top: auto`、`transform: none`
- [x] 2.3 `flex-direction: row` + `overflow-x: auto` + `scrollbar-width: none`
- [x] 2.4 隐藏 `::-webkit-scrollbar`，兼容 iOS Safari
- [x] 2.5 `.cosmos-ladder-title` 设为 `display: none`
- [x] 2.6 button 加 `flex: 0 0 auto` 与 `white-space: nowrap`
- [x] 2.7 `.cosmos-scale` 上移压缩，限制 `max-width`

## 3. 验证

- [x] 3.1 412px 视口：横排单行、画布中心无遮挡
- [x] 3.2 768px 视口：横排正常
- [x] 3.3 ≥1081px：左侧竖排维持原样
- [x] 3.4 螺旋 3D 层级点击、补间动画、双击重置不受影响
- [x] 3.5 确认未修改任何 `.js` 与 `index.html`

## 4. 交付

- [x] 4.1 需求文档归档至 `docs/requirements/`
- [x] 4.2 OpenSpec 变更通过 `openspec validate --strict`
