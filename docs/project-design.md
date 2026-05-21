# 项目设计说明

## 1. 项目定位

**Dify + n8n Growth Content Agent** 是一个用于展示多 Agent 内容生产链路的在线 Demo。它面向持续记录个人成长过程的人群，例如大学生、独立创作者、知识管理爱好者和个人 IP 初期建设者。

用户输入日记、读书笔记、学习记录或周复盘材料后，系统会输出：

- 核心复盘分析；
- 关键问题与状态变化；
- 可发布选题；
- 小红书文案；
- 视频口播稿。

## 2. 架构边界

当前仓库重点展示可部署、可演示、可公开提交的 Web Demo：

```text
Browser
  -> Next.js Page
  -> /api/generate
  -> Dify Service API
  -> Structured Agent Output
```

在完整生产流程中，n8n 可作为自动化编排层：

```text
Notion / Feishu / Markdown / Webhook
  -> n8n cleaning and routing
  -> Dify Workflow / Chatflow
  -> n8n review, archive, notification, distribution
  -> Content drafts / review queue
```

本 Demo 将 Dify API 调用放在服务端 API Route 中，避免在浏览器暴露 API Key。

## 3. 多 Agent 拆分

### Data Cleaning Agent

负责清洗原始记录，拆分事实、感受、行动和上下文。

### Reflection Agent

分析时间分配、状态变化、低效原因和关键复盘点。

### Topic Agent

从记录中提炼可发布选题，将私人经历转化为具备公共表达价值的主题。

### Writing Agent

生成小红书、公众号、视频口播稿等不同平台草稿。

### Review Agent

检查逻辑连贯性、表达重复、标题清晰度和平台适配度。

## 4. 为什么需要 Next.js API Route

前端不应直接调用 Dify API，因为 Dify API Key 属于服务端密钥。Next.js API Route 的作用是：

1. 接收前端输入；
2. 校验输入长度与格式；
3. 从服务端环境变量读取 Dify API Key；
4. 请求 Dify；
5. 将结构化结果返回给前端；
6. 在未配置 Dify 时启用 mock mode。

## 5. Mock Mode

当缺少 `DIFY_API_URL` 或 `DIFY_API_KEY` 时，`/api/generate` 会直接返回模拟 JSON。这样可以保证：

- Vercel Preview 无需密钥也能展示；
- GitHub 开源仓库不会泄露密钥；
- 评审可以直接体验页面交互；
- 后续接入真实 Dify 应用时，只需要配置环境变量。

## 6. 可扩展方向

- 接入 n8n Webhook，由 n8n 统一分发到 Dify、Notion、飞书或邮件；
- 支持批量上传一周或一月记录；
- 为不同平台建立独立审稿规则；
- 增加内容版本对比和人工修改记录；
- 增加 token 使用量、生成耗时和工作流步骤展示。
