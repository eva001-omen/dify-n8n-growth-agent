import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "个人成长内容生产与复盘 Agent",
  description: "基于 Dify + n8n 的多 Agent 工作流 Demo，将个人记录转化为复盘报告与多平台内容草稿。",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
