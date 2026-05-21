import { NextResponse } from "next/server";
import { callDifyAgent, DifyRequestError, getDifyConfig } from "@/lib/dify";
import { createMockOutput } from "@/lib/mock";
import type { GenerateRequest, GenerateResponse } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: GenerateRequest;

  try {
    body = (await request.json()) as GenerateRequest;
  } catch {
    return NextResponse.json(
      { error: "请求体不是合法 JSON。请传入 { input: string }。" },
      { status: 400 },
    );
  }

  const input = typeof body.input === "string" ? body.input.trim() : "";

  if (!input) {
    return NextResponse.json({ error: "请输入日记、笔记、学习记录或复盘材料。" }, { status: 400 });
  }

  if (input.length > 30_000) {
    return NextResponse.json(
      { error: "当前 Demo 限制单次输入不超过 30000 字符。请拆分后再试。" },
      { status: 413 },
    );
  }

  const config = getDifyConfig();

  // Mock mode: when DIFY_API_KEY or DIFY_API_URL is missing, the demo still works.
  // This is useful for Vercel previews, public GitHub repos, and token application demos.
  if (!config) {
    const response: GenerateResponse = {
      ...createMockOutput(input),
      mode: "mock",
    };

    return NextResponse.json(response);
  }

  try {
    const output = await callDifyAgent(input, config);
    const response: GenerateResponse = {
      ...output,
      mode: "dify",
    };

    return NextResponse.json(response);
  } catch (error) {
    const message =
      error instanceof DifyRequestError
        ? error.message
        : "生成失败。请稍后重试，或检查服务端 Dify 配置。";

    return NextResponse.json(
      {
        error: "Dify API 调用失败。请检查 DIFY_API_URL、DIFY_API_KEY、DIFY_APP_TYPE 与 Dify 输入变量配置。",
        detail: message,
      },
      { status: error instanceof DifyRequestError ? error.status || 502 : 500 },
    );
  }
}
