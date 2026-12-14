# Delta for sunlight-simulation

## ADDED Requirements

### Requirement: 横竖屏模式开关

系统 SHALL 在页面头部右上角提供沉浸式横屏切换按钮，通过重排布局最大化画布，不得使用整页 CSS 旋转模拟横屏。

#### Scenario: 进入沉浸模式
- **GIVEN** 页面处于普通布局
- **WHEN** 用户点击「⛶ 沉浸横屏」
- **THEN** 页面移除侧栏、对比条与图例，画布占满剩余高度
- **AND** 顶部栏压缩为单行工具条

#### Scenario: 原生方向锁可用
- **GIVEN** 设备支持 `screen.orientation.lock`（如 Android Chrome）
- **WHEN** 用户点击「⛶ 沉浸横屏」
- **THEN** 页面进入全屏并锁定为横屏
- **AND** 按钮显示「📱 退出横屏」激活态

#### Scenario: 方向锁不可用
- **GIVEN** 设备不支持方向锁（如 iOS Safari）
- **WHEN** 用户点击「⛶ 沉浸横屏」
- **THEN** 页面保持当前方向但进入沉浸布局，画布最大化
- **AND** 界面完整可用，内容不被裁切
- **AND** 按钮显示「📱 退出沉浸」激活态

#### Scenario: 退出沉浸
- **GIVEN** 处于沉浸模式
- **WHEN** 用户点击退出按钮
- **THEN** 解除方向锁与全屏，恢复完整布局（侧栏、对比条、图例重新显示）

#### Scenario: 用户手动退出全屏
- **GIVEN** 处于沉浸模式
- **WHEN** 用户按系统返回键退出全屏
- **THEN** 自动移除沉浸布局并复位按钮状态

#### Scenario: 禁止使用 CSS 旋转
- **GIVEN** 任意设备与任意视口
- **WHEN** 进入沉浸模式
- **THEN** 页面不得对 `.app-shell` 施加 `rotate` 变换
- **AND** 布局尺寸与视口方向保持一致，不出现宽高颠倒

#### Scenario: 画布随容器弹性伸缩
- **GIVEN** 处于沉浸模式且视口高度受限
- **WHEN** 浏览器重绘
- **THEN** 画布按容器剩余高度渲染，无溢出或裁切
