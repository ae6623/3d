# Change: 小屏螺旋 3D 宇宙尺度导航改为底部横排

## Why

螺旋 3D 模式下「宇宙尺度」阶梯在移动端窄屏占据画布左半幅并纵向溢出，遮挡海王星、木星、土星等主视觉天体。用户无法在手机上观察画布主体，功能可用性受损。

## What Changes

- 新增 `@media (max-width: 1080px)` 样式覆盖，把 `.cosmos-ladder` 从左侧竖排改为底部横排胶囊条。
- 横排胶囊条支持横向滑动，隐藏标题以压缩高度，隐藏滚动条。
- `bottom: 58px` 与底部 `.cosmos-scale` 标签（`bottom: 10px`）分层，互不遮挡。
- 桌面端（>1080px）布局完全不变。
- **不修改** 任何 JavaScript 文件与 HTML 结构。

## Impact

- Affected specs: `sunlight-simulation`（新增「响应式导航」要求）
- Affected code: `china-sun/style.css`（仅追加 media query 覆盖块）
