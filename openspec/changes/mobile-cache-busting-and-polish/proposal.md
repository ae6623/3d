# Change: 静态资源缓存击穿与小屏样式二次优化

## Why

部署已生效（线上 CSS 与本地逐字节一致），但 `index.html` 无版本号引用 `style.css`，手机浏览器命中缓存旧文件，用户端"看不到任何变化"。同时小屏底部三层元素（图例 / 尺度标签 / 导航条）存在重叠隐患，顶部提示与缩放控件拥挤。

## What Changes

- `index.html` 全部静态资源引用追加 `?v=20261214a`，击穿缓存；后续改动递增版本号。
- 小屏（≤1080px）：
  - 导航条贴底 `bottom: 10px`，尺度标签抬至 `bottom: 52px`。
  - 顶部提示限宽缩小，避让右上角缩放控件。
  - 561–1080px 图例抬至 `bottom: 52px` 右侧，避免与导航条重叠。
- ≤560px：隐藏画布图例（与对比条图例语义重复）。

## Impact

- Affected specs: `sunlight-simulation`
- Affected code: `china-sun/index.html`（仅资源引用行）、`china-sun/style.css`（仅小屏媒体查询块）
- JS 逻辑文件零改动
