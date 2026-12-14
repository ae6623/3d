# Delta for sunlight-simulation

## ADDED Requirements

### Requirement: 横竖屏模式开关

系统 SHALL 在页面头部右上角提供横竖屏切换按钮，点击进入横屏模式，再次点击返回竖屏模式。

#### Scenario: 原生方向锁可用
- **GIVEN** 设备支持 `screen.orientation.lock`（如 Android Chrome）
- **WHEN** 用户点击「横屏」
- **THEN** 页面进入全屏并锁定横屏，按钮变为「📱 竖屏」激活态

#### Scenario: 方向锁不可用的移动端
- **GIVEN** 设备不支持方向锁（如 iOS Safari）且指针为粗类型
- **WHEN** 用户点击「横屏」
- **THEN** 页面整页旋转 90° 呈横屏布局，画布渲染不变形

#### Scenario: 返回竖屏
- **GIVEN** 当前处于横屏模式
- **WHEN** 用户点击「📱 竖屏」
- **THEN** 解除方向锁与全屏，移除旋转布局，恢复竖屏

#### Scenario: 用户手动退出全屏
- **GIVEN** 处于原生横屏模式
- **WHEN** 用户按系统返回键退出全屏
- **THEN** 按钮自动复位为「⛶ 横屏」，页面恢复竖屏布局

#### Scenario: 画布渲染不变形
- **GIVEN** 处于 CSS 旋转兜底的横屏模式
- **WHEN** 画布重绘
- **THEN** 画布按布局尺寸渲染，无宽高颠倒或拉伸
