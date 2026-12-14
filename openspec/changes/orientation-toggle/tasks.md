# Tasks: 横竖屏开关（沉浸式版）

## 1. 第一版错误方案回滚

- [x] 1.1 确认旋转方案失效原因（媒体查询按视口判定，容器宽高取反导致裁切）
- [x] 1.2 删除 `style.css` 全部 `body.force-landscape` 规则
- [x] 1.3 重写 `orient.js`，移除 `rotate` 相关逻辑与 `isCoarse` 分支

## 2. 沉浸布局

- [x] 2.1 `body.immersive` 锁滚动，`.app-shell` 高度 `100dvh`
- [x] 2.2 `.top-bar` 压缩为单行，隐藏副标题与太阳 logo，控件横向滑动
- [x] 2.3 `.main-grid` / `.stage-card` 加 `flex: 1` + `min-height: 0`
- [x] 2.4 `.canvas-wrap` 由固定 680px 改为 `flex: 1 1 auto` + `height: auto`
- [x] 2.5 `.timeline-panel`、`.playback-row` 压缩为单行可滑动
- [x] 2.6 `.cities-panel`、`.comparison-card`、`.legend-bar` 沉浸模式隐藏
- [x] 2.7 横屏矮视口（`orientation: landscape` + `max-height: 560px`）分支
- [x] 2.8 竖屏小屏（`orientation: portrait` + `max-width: 560px`）分支

## 3. 交互与状态

- [x] 3.1 「⛶ 沉浸横屏」进入：加 `immersive` 类并触发重绘
- [x] 3.2 尝试 `requestFullscreen` + `orientation.lock('landscape')`
- [x] 3.3 锁定成功显示「📱 退出横屏」，失败显示「📱 退出沉浸」
- [x] 3.4 退出：解除锁与全屏，移除 `immersive` 恢复正常布局
- [x] 3.5 `fullscreenchange` 自动复位
- [x] 3.6 `orientationchange` 延迟 200ms 重排

## 4. 校验

- [x] 4.1 `node --check orient.js` 通过
- [x] 4.2 CSS 括号配平校验通过（depth 0）
- [x] 4.3 确认 `force-landscape` 已从 CSS 与 JS 中彻底移除
- [x] 4.4 资源版本号升 `?v=20261214c`

## 5. 交付

- [x] 5.1 需求文档更新为纠错记录
- [x] 5.2 OpenSpec 变更同步（proposal / tasks / spec delta）
- [x] 5.3 提交推送并部署

## 6. 第二版修复任务

- [x] 6.1 去掉 `orientToggle` 的 `view-btn` 类，避免视图切换劫持
- [x] 6.2 原生路：`orient-native` 横屏自适应布局（画布主体 + 右侧城市栏）
- [x] 6.3 CSS 兜底路：`orient-landscape` 真旋转 90°（仅锁不了方向的系统）
- [x] 6.4 body 顶层新增固定 `#orientExit` 退出按钮，不随旋转，始终可见
- [x] 6.5 `fullscreenchange` 自动复位
- [x] 6.6 版本号升 `?v=20261214d`，语法校验通过
