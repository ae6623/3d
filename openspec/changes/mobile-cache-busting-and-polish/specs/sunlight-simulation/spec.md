# Delta for sunlight-simulation

## ADDED Requirements

### Requirement: 静态资源缓存失效控制

系统 SHALL 为全部静态资源引用携带版本号查询参数，保证发版后客户端加载到最新资源。

#### Scenario: 样式更新后客户端可见
- **GIVEN** `style.css` 已更新且版本号递增
- **WHEN** 用户在浏览器中重新打开页面
- **THEN** 浏览器请求带新版本号的资源 URL，不命中旧缓存

### Requirement: 小屏底部元素分层

系统 SHALL 在小屏下对画布内悬浮元素做垂直分层，互不重叠。

#### Scenario: 导航条与尺度标签分层
- **GIVEN** 视口 ≤1080px 且开启螺旋 3D 模式
- **WHEN** 画布渲染底部元素
- **THEN** 宇宙尺度导航条位于 `bottom: 10px`，尺度标签位于其上方 `bottom: 52px`

#### Scenario: 窄屏隐藏冗余图例
- **GIVEN** 视口 ≤560px
- **WHEN** 画布渲染
- **THEN** 画布图例不显示

#### Scenario: 顶部提示避让缩放控件
- **GIVEN** 视口 ≤1080px
- **WHEN** 画布渲染顶部提示与缩放控件
- **THEN** 提示限宽不与右上角缩放控件重叠
