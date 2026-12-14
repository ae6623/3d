# Delta for sunlight-simulation

## ADDED Requirements

### Requirement: 横竖屏切换（真旋转）

系统 SHALL 在右上角提供沉浸式横屏切换，优先通过原生方向锁实现真横屏（媒体查询按长边判定），仅当方向锁不可用时使用 CSS 旋转兜底；横屏下顶部切换按钮不得被挤出或消失，并保持可见的退出入口。

#### Scenario: 原生方向锁可用
- **GIVEN** 设备支持 `screen.orientation.lock`
- **WHEN** 点击「沉浸横屏」
- **THEN** 进入全屏并锁定横屏，触发布局变为画布主体 + 右侧窄城市栏
- **AND** 顶部右上角出现固定的退出按钮

#### Scenario: 方向锁不可用
- **GIVEN** 设备不支持方向锁（iOS/微信）
- **WHEN** 点击「沉浸横屏」
- **THEN** `.app-shell` 旋转 90° 呈横屏视野
- **AND** 退出按钮保持可读可点，不随旋转

#### Scenario: 视图不因切换而改变
- **GIVEN** 当前处于 3D 地球视图
- **WHEN** 点击沉浸横屏按钮
- **THEN** 视图模式保持 globe，不发生切回 2D

#### Scenario: 返回竖屏
- **WHEN** 点击退出横屏按钮
- **THEN** 解锁并退出全屏，移除旋转/沉浸类，恢复竖屏完整布局

#### Scenario: 用户按返回键退出全屏
- **WHEN** 用户在横屏下按系统返回键
- **THEN** 自动移除沉浸/旋转类，按钮与视图复位
