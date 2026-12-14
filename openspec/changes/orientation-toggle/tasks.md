# Tasks: 横竖屏模式开关

## 1. 前置改造

- [x] 1.1 `renderAll` 画布尺寸改用 `offsetWidth/offsetHeight`
- [x] 1.2 `drawComparisonChart` 同步改造
- [x] 1.3 确认非旋转场景行为不变（布局尺寸与 rect 一致）

## 2. 开关实现

- [x] 2.1 新建 `orient.js`：点击切换横/竖态
- [x] 2.2 原生路径：`requestFullscreen` + `orientation.lock('landscape')`
- [x] 2.3 CSS 兜底路径：`body.force-landscape` 整页旋转 90°（仅粗指针设备）
- [x] 2.4 桌面端无方向锁时不旋转布局
- [x] 2.5 `fullscreenchange` 监听：用户退出全屏自动复位竖屏
- [x] 2.6 切换后派发 `resize` / `orientationchange` 并触发 `renderAll`

## 3. UI 接入

- [x] 3.1 头部最右侧新增 `#orientToggle` 按钮，复用 `view-btn` 视觉
- [x] 3.2 `style.css` 追加 `.orient-btn` 与 `force-landscape` 规则（括号配平校验通过）
- [x] 3.3 资源版本号升 `?v=20261214b`

## 4. 交付

- [x] 4.1 语法校验（node --check orient.js / CSS 配平）
- [x] 4.2 需求文档与 OpenSpec 变更归档
- [x] 4.3 提交推送并部署
