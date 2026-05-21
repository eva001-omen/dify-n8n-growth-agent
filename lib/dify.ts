import type { AgentOutput, DifyAppType, DifyConfig } from "./types";

const DEFAULT_TIMEOUT_MS = 90_000;

export class DifyRequestError extends Error {
  constructor(
    message: string,
    public status?: number,
  ) {
    super(message);
    this.name = "DifyRequestError";
  }
}

export function getDifyConfig(): DifyConfig | null {
  const apiUrl = process.env.DIFY_API_URL?.trim();
  const apiKey = process.env.DIFY_API_KEY?.trim();

  if (!apiUrl || !apiKey) {
    return null;
  }

  return {
    apiUrl,
    apiKey,
    userId: process.env.DIFY_USER_ID?.trim() || "demo-user",
    appType: normalizeAppType(process.env.DIFY_APP_TYPE),
    inputVariable: process.env.DIFY_INPUT_VARIABLE?.trim() || "input",
  };
}

function normalizeAppType(value: string | undefined): DifyAppType {
  if (value === "chatflow" || value === "completion" || value === "workflow") {
    return value;
  }

  return "workflow";
}

function resolveDifyEndpoint(config: DifyConfig): string {
  const url = config.apiUrl.replace(/\/$/, "");

  // If DIFY_API_URL is already a concrete endpoint, use it directly.
  // Examples:
  // - https://api.dify.ai/v1/workflows/run
  // - https://api.dify.ai/v1/chat-messages
  // - https://api.dify.ai/v1/completion-messages
  if (
    /\/workflows\/run$/.test(url) ||
    /\/chat-messages$/.test(url) ||
    /\/completion-messages$/.test(url)
  ) {
    return url;
  }

  const endpointByType: Record<DifyAppType, string> = {
    workflow: "/workflows/run",
    chatflow: "/chat-messages",
    completion: "/completion-messages",
  };

  return `${url}${endpointByType[config.appType]}`;
}

function buildDifyPayload(input: string, config: DifyConfig) {
  // Dify apps can have different input variable names.
  // For Workflow / Completion apps, change DIFY_INPUT_VARIABLE in .env.local
  // to the variable name you configured in Dify, for example: query, content, raw_text.
  if (config.appType === "workflow") {
    return {
      inputs: {
        [config.inputVariable]: input,
      },
      response_mode: "blocking",
      user: config.userId,
    };
  }

  if (config.appType === "completion") {
    return {
      inputs: {
        [config.inputVariable]: input,
      },
      response_mode: "blocking",
      user: config.userId,
    };
  }

  // Chatflow / Chat app format.
  // If your Dify app needs extra variables, add them to inputs here.
  return {
    inputs: {},
    query: input,
    response_mode: "blocking",
    conversation_id: "",
    user: config.userId,
  };
}

export async function callDifyAgent(input: string, config: DifyConfig): Promise<AgentOutput> {
  const endpoint = resolveDifyEndpoint(config);
  const payload = buildDifyPayload(input, config);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT_MS);

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
      cache: "no-store",
    });

    const rawText = await response.text();
    const json = safeJsonParse(rawText);

    if (!response.ok) {
      const message = extractErrorMessage(json) || rawText || "Dify API request failed.";
      throw new DifyRequestError(message, response.status);
    }

    return normalizeDifyResponse(json);
  } catch (error) {
    if (error instanceof DifyRequestError) {
      throw error;
    }

    if (error instanceof Error && error.name === "AbortError") {
      throw new DifyRequestError("Dify API request timed out.", 504);
    }

    throw new DifyRequestError(error instanceof Error ? error.message : "Unknown Dify error.");
  } finally {
    clearTimeout(timeout);
  }
}

function safeJsonParse(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function extractErrorMessage(value: unknown): string | null {
  if (!value || typeof value !== "object") return null;

  const record = value as Record<string, unknown>;
  const message = record.message || record.error || record.detail;

  return typeof message === "string" ? message : null;
}

function normalizeDifyResponse(value: unknown): AgentOutput {
  // Common Dify Workflow blocking response:
  // { data: { outputs: { result: "..." } } }
  const workflowOutputs = getNestedRecord(value, ["data", "outputs"]);
  if (workflowOutputs) {
    const direct = normalizePotentialAgentOutput(workflowOutputs);
    if (direct) return direct;

    const resultValue = pickFirstString(workflowOutputs, [
      "result",
      "output",
      "text",
      "answer",
      "content",
    ]);

    if (resultValue) {
      return normalizeTextResult(resultValue);
    }
  }

  // Common Dify Chatflow blocking response:
  // { answer: "..." }
  const rootRecord = isRecord(value) ? value : null;
  const answer = rootRecord ? pickFirstString(rootRecord, ["answer", "result", "text"]) : null;
  if (answer) {
    return normalizeTextResult(answer);
  }

  const direct = normalizePotentialAgentOutput(value);
  if (direct) return direct;

  throw new DifyRequestError(
    "Dify returned an unsupported response shape. Please adjust normalizeDifyResponse in lib/dify.ts for your app output.",
  );
}

function normalizeTextResult(text: string): AgentOutput {
  const parsed = parseJsonLikeText(text);
  const structured = normalizePotentialAgentOutput(parsed);
  if (structured) return structured;

  return {
    reflection: text,
    problems: ["Dify 返回了纯文本结果，尚未拆分为结构化字段。"],
    topics: ["请在 Dify 输出中返回 reflection / problems / topics / xiaohongshu / script 字段。"],
    xiaohongshu: text,
    script: text,
  };
}

function parseJsonLikeText(text: string): unknown {
  const trimmed = text.trim();
  const withoutFence = trimmed
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```$/i, "")
    .trim();

  return safeJsonParse(withoutFence);
}

function normalizePotentialAgentOutput(value: unknown): AgentOutput | null {
  const parsed = typeof value === "string" ? parseJsonLikeText(value) : value;
  if (!isRecord(parsed)) return null;

  const reflection = stringFrom(parsed.reflection) || stringFrom(parsed.summary) || stringFrom(parsed.analysis);
  const xiaohongshu = stringFrom(parsed.xiaohongshu) || stringFrom(parsed.xhs) || stringFrom(parsed.rednote);
  const script = stringFrom(parsed.script) || stringFrom(parsed.video_script) || stringFrom(parsed.videoScript);
  const problems = stringArrayFrom(parsed.problems) || stringArrayFrom(parsed.issues) || stringArrayFrom(parsed.keyProblems);
  const topics = stringArrayFrom(parsed.topics) || stringArrayFrom(parsed.content_topics) || stringArrayFrom(parsed.contentTopics);

  if (!reflection && !xiaohongshu && !script && !problems && !topics) {
    return null;
  }

  return {
    reflection: reflection || "Dify 输出中未提供 reflection 字段。",
    problems: problems?.length ? problems : ["Dify 输出中未提供 problems 字段。"],
    topics: topics?.length ? topics : ["Dify 输出中未提供 topics 字段。"],
    xiaohongshu: xiaohongshu || "Dify 输出中未提供 xiaohongshu 字段。",
    script: script || "Dify 输出中未提供 script 字段。",
  };
}

function getNestedRecord(value: unknown, path: string[]): Record<string, unknown> | null {
  let current: unknown = value;

  for (const key of path) {
    if (!isRecord(current)) return null;
    current = current[key];
  }

  return isRecord(current) ? current : null;
}

function pickFirstString(record: Record<string, unknown>, keys: string[]): string | null {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && value.trim()) return value;
  }

  return null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function stringFrom(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value : null;
}

function stringArrayFrom(value: unknown): string[] | null {
  if (Array.isArray(value)) {
    const arr = value.filter((item): item is string => typeof item === "string" && item.trim());
    return arr.length ? arr : null;
  }

  if (typeof value === "string" && value.trim()) {
    return value
      .split(/\n|；|;/)
      .map((item) => item.replace(/^[-*\d.、\s]+/, "").trim())
      .filter(Boolean);
  }

  return null;
}
