# Tasks: 静态服务器缓存控制头

## 1. 实现

- [x] 1.1 server.js：http + fs 零依赖静态服务，监听 $PORT / 0.0.0.0
- [x] 1.2 HTML `no-cache`，其余资源一年 immutable
- [x] 1.3 MIME 表、Content-Length、Last-Modified
- [x] 1.4 路径穿越防护（normalize + 前缀校验）

## 2. 验证

- [x] 2.1 node --check 语法通过
- [x] 2.2 本地起服：HTML 返回 no-cache；/style.css?v=... 返回 immutable
- [x] 2.3 目录外路径访问防护正常

## 3. 交付

- [x] 3.1 文档与 OpenSpec 归档
- [x] 3.2 提交推送并以 node 语言重新部署
