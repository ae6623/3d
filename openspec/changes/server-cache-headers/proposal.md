# Change: 静态服务器缓存控制头

## Why

静态托管无 Cache-Control 头，浏览器启发式缓存旧 HTML，导致带版本号的新资源引用到不了客户端，用户"看不到任何变化"。

## What Changes

- 新增 `china-sun/server.js` 零依赖 Node 静态服务器。
- HTML 响应 `Cache-Control: no-cache`；其余资源 `public, max-age=31536000, immutable`（版本号失效策略）。
- 路径穿越防护、正确 MIME、Content-Length。
- 部署语言从 static 切换为 node，入口 server.js。

## Impact

- Affected specs: `sunlight-simulation`
- Affected code: `china-sun/server.js`（新）
