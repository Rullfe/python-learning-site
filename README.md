# Python 学习站

零基础到进阶的 Python 交互式学习站点：12 章课程、核心知识点、可复制示例代码、随堂测验，学习进度保存在浏览器 localStorage。

纯静态前端（HTML + CSS + 原生 JS），无构建步骤，可直接部署到 **Cloudflare Workers & Pages**。

## 目录结构

```
public/            # 静态站点（Pages 部署目录）
  index.html       # 页面骨架
  style.css        # 主题样式（浅色/深色）
  data.js          # 课程内容数据
  app.js           # 交互逻辑（筛选、测验、进度、代码高亮）
src/index.js       # 可选 Worker 入口：/api/health + 静态资源
wrangler.jsonc     # Pages 项目配置
wrangler.worker.jsonc # Worker + Static Assets 配置
.github/workflows/deploy.yml  # 推送 main 自动部署到 Cloudflare
```

## 本地预览

```bash
npx wrangler pages dev public
# 或
python3 -m http.server 8000 --directory public
```

## 部署

推送到 `main` 会由 GitHub Actions 自动执行 `wrangler pages deploy`。
需要在仓库 Actions Secrets 中配置 `CLOUDFLARE_API_TOKEN`（具备 Workers/Pages 编辑权限）。

手动部署：

```bash
npm install
npm run deploy          # 部署 Pages 项目 python-learning-site
npm run deploy:worker   # 可选：部署为 Worker + Static Assets
```

Worker 方式额外提供 `GET /api/health` 返回站点状态。
