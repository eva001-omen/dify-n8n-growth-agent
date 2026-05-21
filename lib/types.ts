export type AgentOutput = {
  reflection: string;
  problems: string[];
  topics: string[];
  xiaohongshu: string;
  script: string;
};

export type GenerateRequest = {
  input: string;
};

export type GenerateResponse = AgentOutput & {
  mode: "mock" | "dify";
  usage?: {
    totalTokens?: number;
    latency?: number;
  };
};

export type DifyAppType = "workflow" | "chatflow" | "completion";

export type DifyConfig = {
  apiUrl: string;
  apiKey: string;
  userId: string;
  appType: DifyAppType;
  inputVariable: string;
};
