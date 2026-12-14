# Change: 横竖屏开关改为沉浸式自适应

## Why

第一版用 CSS 整页 `rotate(90deg)` 模拟横屏，方案错误：

- 媒体查询依据视口尺寸，与元素 `transform` 无关，旋转后内部仍是竖屏单列布局；
- 容器宽高取反（`100vh × 100vw`）导致内容远超可用高度，被 `overflow: hidden` 裁切；
- 用户实际看到顶部栏与画布被裁成窄条、下方大片空白。

第二版加入「原生锁定 + CSS 旋转兜底」，但兜底旋转同样不可接受：在已经横着的屏幕上把整页转 90°，文字全部侧躺；移动端 vh/vw 与视口不一致时旋转定位溢出，出现"左半屏内容、右半屏全黑"。

**最终结论：任何页面级旋转都是错误方向，彻底移除。**

## What Changes

- **删除** 全部旋转规则（`body.force-landscape` / `body.orient-landscape` / `body.orient-native`）。
- **新增** `body.orient-immersive` 沉浸布局：全屏、画布弹性吃满、收起对比条/图例，竖屏隐藏侧栏。
- `orient.js` 重写：全屏 + 触屏方向锁；锁不了时保持直立并提示手动横屏。
- 横屏布局通用化：`orientation: landscape` 下画布 + 右侧窄城市栏；手机横握（`max-height: 640px`）未点按钮也生效，时钟/直射点覆盖到画布左上角，高度全部让给画布。
- 保留 `offsetWidth/offsetHeight` 画布测量（与 CSS 变换解耦）。

## Impact

- Affected specs: `sunlight-simulation`
- Affected code: `china-sun/orient.js`、`china-sun/style.css`、`china-sun/index.html`

