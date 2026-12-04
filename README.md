# RepoLens

> 输入任意 GitHub 仓库，30 秒生成一份可分享的可视化分析报告。

**[▶ 在线体验](https://repolens.app.workbuddy.host/?sharecode=ZA7O47APAW)**

![RepoLens 分析报告](docs/report-full.png)

RepoLens 是一个基于 Next.js 的开源工具，把 GitHub 仓库的原始数据转化为直观的图表与可量化的健康评分。无需登录、无需申请密钥，粘贴链接即可使用。

## 功能特性

- **语言构成**：环形图展示代码语言占比，按字节数排序
- **提交热力图**：还原过去 52 周的提交节奏，直观反映维护活跃度
- **核心贡献者**：展示提交数排名前 10 的贡献者及其头像
- **健康评分**：从活跃度（30）、维护度（25）、文档完整度（20）、社区影响力（25）四个维度综合打分，并给出改进建议
- **一键分享**：报告链接可复制，任何人打开都能看到同一份分析结果
- **缓存与限流处理**：API 响应缓存 1 小时，stats 端点自动重试，兼容 GitHub 匿名调用限额

## 技术栈

| 层次 | 技术 |
| --- | --- |
| 框架 | Next.js 15（App Router）、React 19、TypeScript |
| 数据 | GitHub REST API（仓库、语言、贡献者、提交、Issue、README、CI） |
| 可视化 | 原生 SVG 自研环形图、热力图、评分仪表盘（零图表库依赖） |
| 样式 | CSS Variables + 响应式布局 |
| 部署 | Vercel / 任意 Node.js 托管平台 |

## 快速开始

```bash
git clone https://github.com/<your-username>/repolens.git
cd repolens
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

在 [Vercel](https://vercel.com) 导入本仓库，框架选择 Next.js，无需额外配置即可部署。如需稳定高频访问，在环境变量中补充 `GITHUB_TOKEN`。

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
```

## API

`GET /api/analyze?owner=xxxx&repo=yyyy`

返回结构包含 `repo`（仓库信息）、`languages`、`contributors`、`activity`（52 周提交）、`issues`、`health`（评分结果）与 `generatedAt`。异常时返回 `{ "error": "..." }` 及对应 HTTP 状态码。

## 简历描述参考

- 开发 GitHub 仓库可视化分析平台，集成 GitHub REST API 实现多维度数据采集与聚合
- 基于 SVG 自研环形图、提交热力图与健康评分仪表盘，实现零图表库依赖的轻量化可视化
- 设计四维度仓库健康评分算法，结合缓存与重试策略优化 API 限流下的稳定性
- 基于 Next.js 实现全栈应用并部署至 Vercel，支持生成可分享的交互式分析报告

## License

MIT
