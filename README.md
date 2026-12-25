# Python 学习站

一个用**原生 JavaScript** 写的 Python 教程站点，结构直接可部署到 Cloudflare Pages（带 `_worker.js` 边缘 API）。

- 12 章课程：从第一个 `print` 到命令行记账本项目
- 每章包含：要点讲解、可复制代码、易错点提示、自测题
- 学习进度存在浏览器 localStorage，不涉及任何账号与后端数据库
- 零框架、零运行时依赖：`index.html` + `style.css` + `app.js` + `content/course.json`

## 目录结构

```
.
├── src/
│   ├── index.html          页面骨架
│   ├── style.css           全部样式（含深色主题、移动端抽屉）
│   ├── app.js              路由 / 渲染 / 高亮 / 测验 / 进度 / 搜索
│   ├── _worker.js          Pages Advanced Mode Worker（/api/*）
│   ├── favicon.svg
│   └── content/            课程内容（分三个模块文件）
│       ├── part1.mjs       第 1-4 章
│       ├── part2.mjs       第 5-8 章
│       └── part3.mjs       第 9-12 章
├── scripts/build.mjs       把 src/ 组装成 dist/
├── wrangler.toml
└── package.json
```

## 本地开发

```bash
npm run build          # 生成 dist/
npx wrangler pages dev dist    # 本地起 Pages + Worker（http://localhost:8788）
```

## 部署到 Cloudflare Pages

```bash
export CLOUDFLARE_API_TOKEN=你的令牌
export CLOUDFLARE_ACCOUNT_ID=你的账户ID
npm run deploy
```

也可以在 Cloudflare 控制台连接本仓库：构建命令填 `node scripts/build.mjs`，输出目录填 `dist`。

## 边缘 API（`_worker.js`）

| 接口 | 说明 |
| --- | --- |
| `GET /api/health` | 边缘节点、地区、当前时间、延迟 |
| `GET /api/course` | 完整课程 JSON |
| `GET /api/chapters` | 章节目录（不含正文） |
| `GET /api/chapter/:id` | 单章内容 + 上/下一章 |
| `GET /api/search?q=` | 服务端全文搜索 |

非 `/api/*` 请求走静态资源；未命中的 HTML 请求回退到 `index.html`，供前端路由使用。

## 改内容的方式

只改 `src/content/*.mjs`，然后 `npm run build`。每个章节是一个对象：

```js
{
  id: 'variables', part: '入门基础', tag: '基础',
  title: '变量、数据类型与输入输出', minutes: 14,
  summary: '一句话概述', goal: '学完能做什么',
  blocks: [
    { type: 'p', text: '正文，支持 `代码` 与 **加粗**' },
    { type: 'code', lang: 'python', name: 'demo.py', code: `print("hi")` },
    { type: 'note', kind: 'tip', title: '提示', text: '说明' },
    { type: 'table', head: ['列1'], rows: [['值']] },
    { type: 'quiz', questions: [{ q: '题干', options: ['A', 'B'], answer: 0, explain: '解析' }] }
  ]
}
```

支持的 `type`：`p` / `h2` / `h3` / `list`（`ordered: true` 为有序）/ `code` / `note`（`tip` `warn` `danger`）/ `table` / `quiz`。

## 说明

仓库内**不包含任何令牌**。部署时通过环境变量传入，请勿把 API Token 提交到代码里。
