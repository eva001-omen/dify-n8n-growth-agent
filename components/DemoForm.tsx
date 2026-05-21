"use client";

import { FormEvent, useMemo, useState } from "react";
import { ResultCard } from "./ResultCard";
import type { GenerateResponse } from "@/lib/types";

const examples = {
  reading: `今天读完《认知觉醒》里关于元认知的一章。最触动我的是：很多低效不是因为不努力，而是没有及时观察自己的状态。\n\n我发现自己最近也有类似问题：明明计划晚上学习两个小时，但经常先刷手机，真正进入状态时已经很晚。读书笔记里提到可以用「觉察-拉回-记录」的方法降低内耗。\n\n可发布观点：成长不是一直加任务，而是提高对注意力流向的观察能力。`,
  weekly: `本周复盘：\n1. 学习：完成了 Next.js App Router 的基础学习，做了一个小 Demo，但 TypeScript 类型处理还不够熟。\n2. 内容：写了 2 篇小红书笔记，阅读量一般，感觉标题不够具体。\n3. 状态：周三和周四效率低，主要原因是睡得晚，白天注意力不稳定。\n4. 下周计划：继续完善 AI Agent 项目，把 Dify 工作流、n8n 自动化和前端 Demo 串起来。`,
  study: `学习记录：今天主要学习 Dify 工作流和 n8n Webhook。\n\n已完成：\n- 理解 Dify Workflow 的输入变量和 blocking 返回模式；\n- 了解 n8n 可以通过 Webhook 接收外部请求；\n- 设计了一个内容生产流程：清洗记录 -> 复盘分析 -> 选题生成 -> 多平台改写 -> 审稿。\n\n卡点：不知道应该把 API Key 放在哪里，担心部署到前端后泄露。\n\n下一步：用 Next.js API Route 做一层服务端代理。`,
};

export function DemoForm() {
  const [input, setInput] = useState("");
  const [result, setResult] = useState<GenerateResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const inputLength = useMemo(() => input.trim().length, [input]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setResult(null);

    if (!input.trim()) {
      setError("请先输入一段日记、读书笔记、学习记录或周复盘材料。");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ input }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.detail || data?.error || "生成失败，请稍后重试。");
      }

      setResult(data as GenerateResponse);
    } catch (err) {
      setError(err instanceof Error ? err.message : "生成失败，请检查网络或服务端配置。");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl">
      <form onSubmit={handleSubmit} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-soft md:p-7">
        <div className="mb-4 flex flex-wrap gap-3">
          <ExampleButton label="读书笔记示例" onClick={() => setInput(examples.reading)} />
          <ExampleButton label="周复盘示例" onClick={() => setInput(examples.weekly)} />
          <ExampleButton label="学习记录示例" onClick={() => setInput(examples.study)} />
        </div>

        <label htmlFor="growth-input" className="sr-only">
          输入日记、读书笔记、学习记录或周复盘材料
        </label>
        <textarea
          id="growth-input"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="请粘贴你的日记、读书笔记、学习记录或周复盘材料……"
          className="min-h-[260px] w-full resize-y rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 text-sm leading-7 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-slate-400 focus:bg-white focus:ring-4 focus:ring-slate-100"
        />

        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-500">当前输入约 {inputLength} 字符，Demo 限制 30000 字符以内。</p>
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex items-center justify-center rounded-full bg-slate-950 px-6 py-3 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            {isLoading ? "生成中，请稍候..." : "生成复盘与内容方案"}
          </button>
        </div>

        {error ? (
          <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700">
            {error}
          </div>
        ) : null}
      </form>

      {result ? (
        <section className="mt-10" aria-live="polite">
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-medium uppercase tracking-[0.2em] text-slate-500">Agent Output</p>
              <h3 className="mt-2 text-2xl font-semibold text-slate-950">结构化生成结果</h3>
            </div>
            <span className="inline-flex w-fit rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600">
              {result.mode === "mock" ? "Mock Mode：未配置 Dify API" : "Dify Mode：服务端调用"}
            </span>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <ResultCard title="核心复盘分析" content={result.reflection} />
            <ResultCard title="关键问题与状态变化" content={result.problems} />
            <ResultCard title="可发布选题" content={result.topics} />
            <ResultCard title="小红书文案" content={result.xiaohongshu} />
            <div className="lg:col-span-2">
              <ResultCard title="视频口播稿" content={result.script} />
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}

type ExampleButtonProps = {
  label: string;
  onClick: () => void;
};

function ExampleButton({ label, onClick }: ExampleButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
    >
      {label}
    </button>
  );
}
