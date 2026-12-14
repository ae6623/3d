# Change: 横竖屏开关改为沉浸式自适应

## Why

第一版用 CSS 整页 `rotate(90deg)` 模拟横屏，方案错误：

- 媒体查询依据视口尺寸，与元素 `transform` 无关，旋转后内部仍是竖屏单列布局；
- 容器宽高取反（`100vh × 100vw`）导致内容远超可用高度，被 `overflow: hidden` 裁切；
- 用户实际看到顶部栏与画布被裁成窄条、下方大片空白。

第二版加入「原生锁定 + CSS 旋转兜底」，但兜底旋转无条件触发：桌面已经横屏也被转 90°，文字全部侧躺；移动端 vh/vw 与视口不一致时旋转定位溢出，出现"左半屏内容、右半屏全黑"。

**结论：旋转只能作为受限兜底 —— 仅竖屏 + 触屏 + 用户主动进入沉浸时才旋转；桌面和已横屏视口永不旋转。**

## What Changes

- `orient.js` 重写：全屏 + 触屏方向锁；`syncRotation()` 仅在竖屏触屏时加 `orient-rotated`，横屏后自动移除。
- **新增** `body.orient-immersive` 沉浸布局：全屏、画布弹性吃满、收起对比条/图例。
- **新增** `body.orient-rotated` 竖屏兜底：`100dvh × 100dvw` + `max-width:none` 旋转铺满整屏（修正半屏黑的根因）。
- 横屏布局通用化：`orientation: landscape` 下画布 + 右侧窄城市栏；手机横握（`max-height: 640px`）未点按钮也生效。
- 画布最大化：横屏/旋转态下播放时间条浮于画布底部，时钟/直射点覆盖画布左上角。
- 操作按钮单排置顶，超宽横向滚动，不再折成竖排。
- 保留 `offsetWidth/offsetHeight` 画布测量（与 CSS 变换解耦）。

## Impact

- Affected specs: `sunlight-simulation`
- Affected code: `china-sun/orient.js`、`china-sun/style.css`、`china-sun/index.html`


