import type { Metadata } from "next";
import Link from "next/link";
import Script from "next/script";
import { ScanEye } from "lucide-react";
import "./globals.css";

export const metadata: Metadata = {
  title: "RepoLens — GitHub 仓库可视化分析",
  description:
    "输入任意 GitHub 仓库，一键生成语言构成、提交热力图、贡献者排行与健康评分报告。",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>
        <header className="site-header">
          <div className="header-inner">
            <Link href="/" className="brand">
              <span className="brand-mark"><ScanEye size={20} strokeWidth={2} /></span>
              <span className="brand-name">RepoLens</span>
              <span className="brand-tag">BETA</span>
            </Link>
            <a
              className="header-link"
              href="https://github.com/topics/github-api"
              target="_blank"
              rel="noreferrer"
            >
              关于项目
            </a>
          </div>
        </header>

        <main className="site-main">{children}</main>

        <footer className="site-footer">
          <span>RepoLens · 用数据看懂一个开源项目</span>
          <span>Built with Next.js & GitHub API</span>
        </footer>
        <Script
          src="https://cdn.jsdelivr.net/npm/@tencent-ai/workbuddy-analytics@latest/lib/analytics.global.js"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
