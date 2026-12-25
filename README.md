# Python 学习站

原生 JavaScript 写的 Python 教程站点，部署于 **Cloudflare Workers & Pages**（Pages Advanced Mode，`_worker.js` 即边缘 Worker）。

- 12 章课程：从第一个 `print` 到命令行记账本项目
- 每章包含要点讲解、可复制代码、易错提示、自测题
- 学习进度保存在浏览器 localStorage；登录态由签名 HttpOnly Cookie 管理
- **账号强制双因素验证**：注册后绑定 TOTP 验证器，登录需密码 + 6 位动态码
- 零框架、零运行时依赖；二维码由本地打包的 `qrcode.min.js` 生成，不向第三方发送密钥

## 目录结构

```
src/
  index.html          页面骨架（含登录 / 2FA 模态框）
  style.css           全站样式（响应式、深浅主题、按钮文字防溢出）
  app.js              路由 / 渲染 / 高亮 / 测验 / 进度 / 搜索
  auth.js             登录、注册、2FA 绑定与验证交互
  qrcode.min.js       本地二维码库（构建时复制到 dist）
  _worker.js          Pages Advanced Mode Worker：/api/* 与 /api/auth/*
  favicon.svg / robots.txt
  content/            课程内容（part1~3.mjs）
scripts/build.mjs     把 src/ 组装成 dist/
wrangler.toml         Pages 项目配置
.github/workflows/deploy.yml  推送 main 自动部署并配置后端
```

## 本地开发

```bash
npm install
npm run build
npx wrangler pages dev dist      # http://localhost:8788
```

本地 dev 时未配置 `AUTH_SECRET` / KV 变量，Worker 自动使用「加密 Cookie」模式：账号保存在当前浏览器，功能完整但不跨设备。

## 登录与 2FA

流程：注册账号 → 获取 TOTP 密钥与二维码 → 用验证器扫码 → 输入 6 位动态码完成绑定 → 之后登录需要密码 + 动态码。

服务端实现（均在 `_worker.js`）：

| 能力 | 说明 |
| --- | --- |
| 密码 | PBKDF2-SHA256，10 万轮 + 每账号随机盐 |
| 动态码 | RFC 6238 TOTP，SHA-1 / 6 位 / 30 秒，允许 ±1 窗口并记录计数器防重放 |
| 会话 | HMAC-SHA256 签名的 HttpOnly + Secure Cookie，7 天有效 |
| 存储 | 优先 Cloudflare KV（REST API，账号跨设备可用）；未配置时降级为 AES-GCM 加密 Cookie |

配置由部署工作流自动完成：创建 `learn-auth-python-learning-site` KV namespace，并把 `AUTH_SECRET`、`KV_NAMESPACE_ID`、`CF_ACCOUNT_ID`、`CF_API_TOKEN` 写入 Pages 项目生产环境变量（**不写入仓库文件**）。仓库 Actions Secret 需有 `CLOUDFLARE_API_TOKEN`。

## 边缘 API

| 接口 | 说明 |
| --- | --- |
| `POST /api/auth/register` | 注册，进入待绑定状态 |
| `POST /api/auth/2fa/setup` | 生成密钥与 otpauth 链接 |
| `POST /api/auth/2fa/verify` | 校验动态码并激活账号 |
| `POST /api/auth/login` | 密码 + 动态码登录 |
| `POST /api/auth/logout` / `GET /api/auth/me` | 退出 / 当前用户 |
| `GET /api/auth/config` | 存储模式与 2FA 要求 |
| `GET /api/health` | 边缘节点、地区、延迟 |
| `GET /api/course` `/api/chapters` `/api/chapter/:id` `/api/search?q=` | 课程数据 |

非 `/api/*` 请求走静态资源，未命中的 HTML 请求回退到 `index.html`。

## 改内容

只改 `src/content/*.mjs` 后执行 `npm run build`。章节对象包含 `id / part / tag / title / minutes / summary / goal / blocks`，`blocks` 支持 `p / h2 / h3 / list / code / note / table / quiz`。
