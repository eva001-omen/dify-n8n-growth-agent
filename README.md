# Dify + n8n Growth Content Agent

中文名：**个人成长内容生产与复盘 Agent**

这是一个可以部署到 Vercel 的产品 Demo，用于展示基于 **Dify + n8n** 的多 Agent 内容生产工作流。用户可以输入日记、读书笔记、学习记录或周复盘材料，系统会自动生成结构化复盘报告、内容选题、小红书文案和视频口播稿。

项目默认支持 **Mock Mode**：即使没有配置 Dify API Key，也可以返回模拟结果，方便在线演示和公开提交 GitHub 仓库。

## 核心痛点

个人成长记录和内容生产之间经常存在断层：

- 个人记录分散在日记、笔记软件、学习打卡和聊天记录中；
- 周复盘、月复盘需要反复翻阅材料，耗时较高；
- 读书笔记常常停留在摘抄层，难以转化为可发布内容；
- 小红书、公众号、视频口播稿需要针对不同平台重复改写；
- 创作者缺少稳定的内容生产流程，输出容易依赖短期状态。

## 功能列表

- 产品 Demo 首页；
- Agent 工作流展示；
- 大文本输入框；
- 读书笔记、周复盘、学习记录三个示例输入；
- 服务端 `/api/generate` 接口；
- Dify API 服务端调用；
- 未配置 Dify 时自动返回 Mock 数据；
- 结构化输出展示：
  - 核心复盘分析；
  - 关键问题与状态变化；
  - 可发布选题；
  - 小红书文案；
  - 视频口播稿；
- Token 消耗说明区；
- 移动端适配。

## Agent 工作流说明

| Agent | 职责 |
| --- | --- |
| Data Cleaning Agent | 清洗和结构化原始记录，将流水账拆分成事实、感受、行动和线索。 |
| Reflection Agent | 分析时间分配、状态波动和关键问题。 |
| Topic Agent | 从记录和笔记中提炼可发布选题。 |
| Writing Agent | 生成小红书、公众号、视频口播稿等多平台草稿。 |
| Review Agent | 检查逻辑连贯性、表达重复和平台适配度。 |

## 技术架构

```text
Browser
  -> Next.js App Router Page
  -> /api/generate
  -> Dify API, server side only
  -> Structured JSON output
```

完整工作流中，n8n 可以作为自动化编排层：

```text
Notion / Feishu / Markdown / Webhook
  -> n8n
  -> Dify Workflow / Chatflow
  -> n8n archive and distribution
  -> Multi-platform content drafts
```

本仓库重点保证 Web Demo 可运行、可部署、可公开展示。Dify API Key 只存在于服务端环境变量中，不会暴露到前端。

## 技术栈

- Next.js App Router；
- TypeScript；
- Tailwind CSS；
- Vercel 部署；
- Dify Service API；
- Mock Mode，无需数据库。

## 项目结构

```text
dify-n8n-growth-agent/
├── app/
│   ├── api/
│   │   └── generate/
│   │       └── route.ts
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── AgentCard.tsx
│   ├── DemoForm.tsx
│   ├── ResultCard.tsx
│   └── SectionTitle.tsx
├── lib/
│   ├── dify.ts
│   ├── mock.ts
│   └── types.ts
├── docs/
│   ├── project-design.md
│   ├── token-usage.md
│   └── roadmap.md
├── demo/
│   ├── input-example.md
│   └── output-example.md
├── .env.example
├── README.md
├── package.json
├── postcss.config.js
├── tailwind.config.ts
├── tsconfig.json
└── next.config.js
```

## 本地运行

```bash
npm install
npm run dev
```

打开：

```text
http://localhost:3000
```

不配置 Dify 环境变量时，页面会自动使用 Mock Mode。

## 环境变量说明

复制环境变量示例：

```bash
cp .env.example .env.local
```

`.env.local` 示例：

```env
DIFY_API_URL=https://api.dify.ai/v1
DIFY_API_KEY=your-dify-api-key
DIFY_USER_ID=demo-user
DIFY_APP_TYPE=workflow
DIFY_INPUT_VARIABLE=input
```

### 变量说明

| 变量 | 必填 | 说明 |
| --- | --- | --- |
| `DIFY_API_URL` | 否 | Dify API base URL 或完整 endpoint。不填会进入 Mock Mode。 |
| `DIFY_API_KEY` | 否 | Dify Service API Key。不填会进入 Mock Mode。 |
| `DIFY_USER_ID` | 否 | Dify 请求中的 user 字段，默认 `demo-user`。 |
| `DIFY_APP_TYPE` | 否 | 支持 `workflow`、`chatflow`、`completion`，默认 `workflow`。 |
| `DIFY_INPUT_VARIABLE` | 否 | Workflow / Completion 的输入变量名，默认 `input`。 |

## Dify API 配置方式

1. 在 Dify 中创建一个 Workflow、Chatflow 或 Completion App。
2. 在 App 的 API Access 页面创建 Service API Key。
3. 如果使用 Workflow，建议让最终节点输出结构化 JSON：

```json
{
  "reflection": "核心复盘分析",
  "problems": ["问题 1", "问题 2"],
  "topics": ["选题 1", "选题 2", "选题 3"],
  "xiaohongshu": "小红书文案",
  "script": "视频口播稿"
}
```

4. 如果你的 Workflow 输入变量名不是 `input`，请修改：

```env
DIFY_INPUT_VARIABLE=query
```

5. 如果你的 Dify App 是 Chatflow，请修改：

```env
DIFY_APP_TYPE=chatflow
```

代码中的 Dify 调用封装在：

```text
lib/dify.ts
```

不同 Dify 应用的输入变量和输出字段可能不同，你可以在 `buildDifyPayload` 和 `normalizeDifyResponse` 中按自己的 App 调整。

## Vercel 部署方式

1. 将项目推送到 GitHub。
2. 登录 Vercel，选择 **Add New Project**。
3. 导入该 GitHub 仓库。
4. Framework Preset 选择 Next.js。
5. 如果只是展示 Demo，可以不配置 Dify 环境变量，系统会使用 Mock Mode。
6. 如果需要调用真实 Dify，在 Vercel Project Settings -> Environment Variables 中添加：

```env
DIFY_API_URL=https://api.dify.ai/v1
DIFY_API_KEY=your-dify-api-key
DIFY_USER_ID=demo-user
DIFY_APP_TYPE=workflow
DIFY_INPUT_VARIABLE=input
```

7. 点击 Deploy。

## 示例输入

```text
本周复盘：
1. 学习：完成了 Next.js App Router 的基础学习，做了一个小 Demo，但 TypeScript 类型处理还不够熟。
2. 内容：写了 2 篇小红书笔记，阅读量一般，感觉标题不够具体。
3. 状态：周三和周四效率低，主要原因是睡得晚，白天注意力不稳定。
4. 下周计划：继续完善 AI Agent 项目，把 Dify 工作流、n8n 自动化和前端 Demo 串起来。
```

## 示例输出

```json
{
  "reflection": "本周的核心进展集中在 AI Agent 项目搭建与个人内容输出...",
  "problems": [
    "学习目标清晰，但技术细节沉淀不足。",
    "内容输出数量已有积累，但标题和读者收益表达不够具体。",
    "睡眠影响周中效率，需要优先调整作息。"
  ],
  "topics": [
    "我如何用 Next.js 做一个 AI Agent Demo",
    "周复盘真正有用的不是总结，而是找到状态变量",
    "读书笔记如何转化成小红书选题"
  ],
  "xiaohongshu": "标题：我用 AI 做了一次周复盘...",
  "script": "大家好，今天分享我本周搭建 AI Agent Demo 的复盘..."
}
```

## Roadmap

- [x] 可部署的 Next.js Demo；
- [x] Mock Mode；
- [x] 服务端 Dify API 调用；
- [ ] Dify Workflow 严格 JSON Schema 输出；
- [ ] n8n Webhook 自动触发；
- [ ] 批量处理周记录和月记录；
- [ ] 内容版本管理；
- [ ] 导出 Markdown / PDF；
- [ ] 增加基础鉴权与限流。

## 安全注意事项

- 不要把 `DIFY_API_KEY` 写入前端代码；
- 不要使用 `NEXT_PUBLIC_DIFY_API_KEY`；
- 不要把 `.env.local` 提交到 GitHub；
- 生产环境建议添加鉴权、速率限制和输入长度限制；
- 日记、读书笔记和学习记录可能包含隐私信息，部署公开 Demo 时建议使用虚构示例数据；
- 当前仓库不存储用户输入，也不使用数据库。

## License

MIT
