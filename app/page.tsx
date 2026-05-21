import { AgentCard } from "@/components/AgentCard";
import { DemoForm } from "@/components/DemoForm";
import { SectionTitle } from "@/components/SectionTitle";

const painPoints = [
  "个人记录分散，日记、读书笔记和学习记录难以统一整理。",
  "周复盘和月复盘耗时，常常需要重新翻阅大量材料。",
  "读书笔记难以转化成可发布内容，观点、案例和标题需要反复提炼。",
  "小红书、公众号、视频口播稿需要重复改写，平台适配成本高。",
  "创作者缺少稳定的内容生产流程，输出容易依赖短期状态。",
];

const agents = [
  {
    name: "Data Cleaning Agent",
    description: "清洗和结构化原始记录，将流水账拆分为事实、情绪、行动和待复盘线索。",
  },
  {
    name: "Reflection Agent",
    description: "分析时间分配、状态波动和关键问题，形成可执行的复盘结论。",
  },
  {
    name: "Topic Agent",
    description: "从记录和笔记中提炼可发布选题，保留真实经历与观点价值。",
  },
  {
    name: "Writing Agent",
    description: "生成小红书、公众号、视频口播稿等多平台内容草稿，降低重复改写成本。",
  },
  {
    name: "Review Agent",
    description: "检查逻辑连贯性、表达重复和平台适配度，给出可继续优化的修改方向。",
  },
];

const tokenReasons = [
  "每次输入可能包含大量长文本，例如一周日记、读书摘录和学习记录。",
  "工作流需要多轮清洗、分析、改写和审稿，而不是单次摘要。",
  "多 Agent 协作会在不同阶段保留上下文，提升结构化输出质量。",
  "同一份材料需要生成小红书、公众号、视频口播稿等多平台版本。",
  "后续计划支持批量处理周记录和月记录，单次任务的上下文窗口需求会继续增加。",
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <Hero />

      <section id="about" className="scroll-mt-24 px-5 py-20 md:px-8">
        <SectionTitle
          eyebrow="Problem"
          title="这个 Demo 解决什么问题"
          description="它面向持续记录、学习和内容输出的人群，把分散的个人材料转化为可复盘、可改写、可发布的结构化资产。"
        />
        <div className="mx-auto grid max-w-5xl gap-4 md:grid-cols-2">
          {painPoints.map((item) => (
            <div key={item} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-4 h-2 w-12 rounded-full bg-slate-900" />
              <p className="text-sm leading-7 text-slate-700">{item}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="px-5 py-20 md:px-8">
        <SectionTitle
          eyebrow="Workflow"
          title="Dify + n8n 多 Agent 工作流"
          description="Dify 负责 Agent 编排、提示词和模型调用；n8n 可负责 Webhook、定时任务、记录同步和后续分发。在线 Demo 通过服务端 API Route 安全调用 Dify。"
        />
        <div className="mx-auto grid max-w-6xl gap-5 md:grid-cols-2 lg:grid-cols-5">
          {agents.map((agent, index) => (
            <AgentCard key={agent.name} index={index + 1} name={agent.name} description={agent.description} />
          ))}
        </div>
      </section>

      <section id="demo" className="scroll-mt-24 px-5 py-20 md:px-8">
        <SectionTitle
          eyebrow="Demo"
          title="输入原始记录，生成复盘与内容方案"
          description="可以粘贴日记、读书笔记、学习记录或周复盘材料。未配置 Dify API Key 时，系统会自动返回 mock 输出，保证演示可用。"
        />
        <DemoForm />
      </section>

      <section className="px-5 py-20 md:px-8">
        <SectionTitle
          eyebrow="Token Usage"
          title="为什么这个项目需要较高 token 额度"
          description="它不是简单问答，而是对长文本进行多阶段处理，并生成多个平台版本的内容草稿。"
        />
        <div className="mx-auto max-w-5xl rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
          <div className="grid gap-4 md:grid-cols-2">
            {tokenReasons.map((item) => (
              <div key={item} className="rounded-2xl bg-slate-50 p-5">
                <p className="text-sm leading-7 text-slate-700">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden px-5 py-24 md:px-8 md:py-32">
      <div className="absolute inset-x-0 top-0 -z-10 h-[520px] bg-gradient-to-b from-white to-slate-50" />
      <div className="mx-auto max-w-5xl text-center">
        <div className="mx-auto mb-6 inline-flex rounded-full border border-slate-200 bg-white px-4 py-2 text-sm text-slate-600 shadow-sm">
          Dify + n8n Growth Content Agent
        </div>
        <h1 className="text-4xl font-semibold tracking-tight text-slate-950 md:text-6xl">
          个人成长内容生产与复盘 Agent
        </h1>
        <p className="mx-auto mt-6 max-w-3xl text-base leading-8 text-slate-600 md:text-lg">
          基于 Dify + n8n 的多 Agent 工作流，将日记、读书笔记和学习记录转化为复盘报告与多平台内容草稿。
        </p>
        <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
          <a
            href="#demo"
            className="inline-flex items-center justify-center rounded-full bg-slate-950 px-6 py-3 text-sm font-medium text-white transition hover:bg-slate-800"
          >
            体验 Demo
          </a>
          <a
            href="#about"
            className="inline-flex items-center justify-center rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            查看项目说明
          </a>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-slate-200 px-5 py-8 md:px-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 text-sm text-slate-500 md:flex-row md:items-center md:justify-between">
        <p>个人成长内容生产与复盘 Agent · Product Demo</p>
        <p>API Key 仅保存在服务端环境变量中，前端不会接触密钥。</p>
      </div>
    </footer>
  );
}
