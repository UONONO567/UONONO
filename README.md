# RepoLens

> 输入任意 GitHub 仓库，30 秒生成一份可分享的可视化分析报告。

**[▶ 在线体验（GitHub Pages 免费静态托管，无需登录）：https://uonono567.github.io/UONONO/](https://uonono567.github.io/UONONO/)**

![RepoLens 分析报告](docs/report-full.png)

RepoLens 是一个基于 Next.js 的开源工具，把 GitHub 仓库的原始数据转化为直观的图表与可量化的健康评分。无需登录、无需申请密钥，粘贴链接即可使用。

## 功能特性

- **语言构成**：环形图展示代码语言占比，按字节数排序
- **提交热力图**：还原过去 52 周的提交节奏，直观反映维护活跃度
- **核心贡献者**：展示提交数排名前 10 的贡献者及其头像
- **健康评分**：从活跃度（30）、维护度（25）、文档完整度（20）、社区影响力（25）四个维度综合打分，并给出改进建议
- **一键分享**：报告链接可复制，任何人打开都能看到同一份分析结果
- **缓存与限流处理**：浏览器端同一仓库 1 小时内自动复用缓存结果，stats 端点自动重试，触发 GitHub 匿名调用限额时给出明确提示

## 技术栈

| 层次 | 技术 |
| --- | --- |
| 框架 | Next.js 15（App Router）、React 19、TypeScript |
| 数据 | GitHub REST API（仓库、语言、贡献者、提交、Issue、README、CI） |
| 可视化 | 原生 SVG 自研环形图、热力图、评分仪表盘（零图表库依赖） |
| 样式 | CSS Variables + 响应式布局 |
| 部署 | GitHub Pages 静态托管（0 成本） / Vercel / 任意 Node.js 平台 |

## 快速开始

```bash
git clone https://github.com/UONONO567/UONONO.git
cd UONONO
npm install
npm run dev
```

打开 <http://localhost:3000>，输入 `owner/repo` 或完整的 GitHub 链接即可。

### 可选：配置 Token 提升速率限制

匿名访问 GitHub API 限额为 60 次/小时。若需要高频使用，可创建 Fine-grained Token（仅需公开仓库只读权限）：

```bash
cp .env.example .env.local
# 编辑 .env.local，填入 GITHUB_TOKEN=ghp_xxx
```

## 部署

分析逻辑全部运行在浏览器里，GitHub REST API 支持跨域调用，所以本项目不需要任何后端，可托管在任意静态站点。

### 免费方案：GitHub Pages（本项目采用）

```bash
npm install
NEXT_PUBLIC_BASE_PATH=/UONONO npm run build:static   # Windows PowerShell: $env:NEXT_PUBLIC_BASE_PATH='/UONONO'; npm run build:static
```

产物在 `out/` 目录，推送到 `gh-pages` 分支即可访问 `https://<username>.github.io/<repo>/`。
`build:static` 会在构建期间临时移出 `app/api`（静态导出不支持 Route Handler），构建完成后自动恢复。

### 其他方案

- **Vercel**：导入仓库，框架选择 Next.js，无需配置即可部署；如需高频访问可在环境变量补充 `GITHUB_TOKEN`。
- **任意 Node 托管**：`npm run build && npm start`，服务端路由 `/api/analyze` 同时可用。

## 项目结构

```
repolens/
├── app/
│   ├── api/analyze/route.ts   # 数据聚合 API（含缓存与错误处理）
│   ├── report/page.tsx        # 报告页
│   ├── page.tsx               # 首页
│   └── globals.css            # 主题与响应式样式
├── components/                # 搜索、评分卡、图表、贡献者列表等
├── lib/
│   ├── github.ts              # GitHub API 封装与数据归一化
│   ├── analyze.ts             # 健康评分算法
│   └── types.ts               # 类型定义
└── .github/workflows/ci.yml   # 类型检查与构建流水线
└── scripts/build-static.mjs   # 一键生成可托管到 Pages 的静态产物
```

## API

`GET /api/analyze?owner=xxxx&repo=yyyy`

返回结构包含 `repo`（仓库信息）、`languages`、`contributors`、`activity`（52 周提交）、`issues`、`health`（评分结果）与 `generatedAt`。异常时返回 `{ "error": "..." }` 及对应 HTTP 状态码。

## 简历描述参考

- 独立设计并开发 GitHub 仓库可视化分析平台 RepoLens，基于 Next.js 15 + TypeScript 实现数据采集、分析与报告渲染
- 集成 GitHub REST API，聚合仓库基础信息、语言字节分布、52 周提交活动、贡献者与 Issue 等多维数据，并设计四维健康评分算法
- 基于原生 SVG 自研环形图、提交热力图与评分仪表盘，零图表库依赖，首屏资源体积轻量
- 设计浏览器端缓存、stats 接口重试与 API 限流降级策略，提升匿名调用限额下的可用性
- 通过 Next.js 静态导出部署至 GitHub Pages 实现零成本在线访问，并配置 GitHub Actions 持续集成（类型检查 + 构建）

## 架构说明

```text
浏览器（GitHub Pages 静态站点）
  └─ lib/browser.ts        analyzeInBrowser()
       ├─ lib/github.ts    并发请求 GitHub REST API（内存缓存 + 429 友好提示）
       ├─ lib/analyze.ts   四维健康评分与亮点/建议生成
       └─ components/*     纯 SVG 图表与评分卡渲染
服务端（Node.js / Vercel，可选）
  └─ app/api/analyze     复用了同一套 lib，带 1 小时响应缓存头
```

## License

MIT
