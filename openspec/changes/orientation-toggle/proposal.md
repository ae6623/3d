# Change: 横竖屏开关改为沉浸式自适应

## Why

第一版用 CSS 整页 `rotate(90deg)` 模拟横屏，方案错误：

- 媒体查询依据视口尺寸，与元素 `transform` 无关，旋转后内部仍是竖屏单列布局；
- 容器宽高取反（`100vh × 100vw`）导致内容远超可用高度，被 `overflow: hidden` 裁切；
- 用户实际看到顶部栏与画布被裁成窄条、下方大片空白。

## What Changes

- **删除** 全部 `body.force-landscape` 旋转规则。
- **新增** `body.immersive` 沉浸布局：画布吃满剩余高度，收起侧栏/对比条/图例，顶部栏压成单行。
- `orient.js` 重写：不再旋转，改为「沉浸布局 + 可选原生方向锁」。
- 原生方向锁成功 → 真横屏宽屏布局；失败（iOS/微信）→ 保持方向但画布最大化，界面完整可用。
- 保留 `offsetWidth/offsetHeight` 画布测量（与 CSS 变换解耦）。

## Impact

- Affected specs: `sunlight-simulation`
- Affected code: `china-sun/orient.js`、`china-sun/style.css`、`china-sun/index.html`
