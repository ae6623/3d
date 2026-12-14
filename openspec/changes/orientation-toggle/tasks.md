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

## 7. 第三版修复任务（移除旋转）

- [x] 7.1 删除 `body.orient-native` / `body.orient-landscape` 全部旋转规则
- [x] 7.2 `orient.js` 重写：全屏 + 触屏方向锁，不做任何页面旋转
- [x] 7.3 `body.orient-immersive`：`100dvh`、画布弹性铺满、隐藏对比条/图例，竖屏隐藏侧栏
- [x] 7.4 横屏媒体查询通用化：画布 + 右侧窄城市栏；手机横握（`max-height: 640px`）未点按钮也生效
- [x] 7.5 手机横握时时钟/直射点覆盖到画布左上角，高度让给画布；顶栏控件单行横向滚动
- [x] 7.6 窄侧栏排版：城市 tab 单行、隐藏时间注释
- [x] 7.7 锁不了方向时显示「请把手机横过来」提示（仅竖屏 + 触屏）
- [x] 7.8 844×390 / 1600×900 / 390×844 三视口实测：无旋转、画布铺满、退出还原、无报错
- [x] 7.9 版本号升 `?v=20261214h`

## 8. 第四版修复任务（竖屏受限旋转兜底）

- [x] 8.1 `syncRotation()`：仅「沉浸激活 + 触屏 + 竖屏」时加 `orient-rotated`，桌面/横屏永不旋转
- [x] 8.2 旋转容器 `100dvh × 100dvw` + `max-width:none`，修正此前被 `max-width:100%` 截成半屏黑的问题
- [x] 8.3 横屏/旋转态播放时间条改为画布底部浮层，画布最大化
- [x] 8.4 顶栏按钮单排置顶：`nowrap` + `flex-shrink:0`，超宽横向滚动
- [x] 8.5 手机转横屏后媒体查询切换、旋转类自动移除，切回竖屏自动恢复
- [x] 8.6 退出按钮不随旋转，始终可见可点
- [x] 8.7 实测：横屏画布 599×303、竖屏旋转态铺满 390×844（画布 293×807）、桌面无旋转
- [x] 8.8 版本号升 `?v=20261214k`


