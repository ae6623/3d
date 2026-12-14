# Delta for sunlight-simulation

## ADDED Requirements

### Requirement: 发版缓存可见性

系统 SHALL 通过缓存控制头保证发版后所有客户端能立即加载到最新页面与资源。

#### Scenario: HTML 每次协商校验
- **WHEN** 浏览器请求页面 HTML
- **THEN** 响应携带 `Cache-Control: no-cache`，发版后重新打开即加载新 HTML

#### Scenario: 版本化资源长缓存
- **WHEN** 浏览器请求带版本号查询参数的静态资源
- **THEN** 响应携带 `Cache-Control: public, max-age=31536000, immutable`
- **AND** 资源内容变更时通过递增版本号失效
