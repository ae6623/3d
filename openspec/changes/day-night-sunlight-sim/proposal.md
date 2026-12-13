# Change: 昼夜光影 · 太阳光照模拟

## Why

「同一时刻不同经纬度的昼夜差异」是一个抽象地理概念，纯文字与静态图难以传达。需要一个可交互的 3D 地球-太阳光照模拟网页，让用户拖动时间轴即可看见晨昏线移动、三地昼夜状态与日落时刻的差异。

## What Changes

- 新增静态站 `china-sun/`：原生 HTML + CSS + JavaScript，零依赖、零构建。
- 新增 `geo.js`：太阳赤纬、太阳直射点、日出日落时角等天文计算纯函数。
- 新增 `app.js`：3D 正交投影地球渲染、2D 晨昏线投影、播放循环、城市卡片、对比条。
- 新增日期/节气控制、倍速播放、快捷跳转日落。
- 不引入后端、不引入数据库、不引入第三方 3D 库。

## Impact

- Affected specs: `sunlight-simulation`（新建）
- Affected code: `china-sun/index.html`、`china-sun/style.css`、`china-sun/geo.js`、`china-sun/app.js`
