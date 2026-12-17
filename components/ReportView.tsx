"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Check,
  Copy,
  GitFork,
  PieChart as PieIcon,
  Star,
  Users,
} from "lucide-react";
import HealthScoreCard from "./HealthScoreCard";
import LanguageChart from "./LanguageChart";
import ContributionHeatmap from "./ContributionHeatmap";
import ContributorList from "./ContributorList";
import type { AnalysisReport } from "@/lib/types";

function formatNumber(value: number): string {
  if (value >= 10000) return `${(value / 1000).toFixed(1)}k`;
  return value.toLocaleString();
}

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString("zh-CN");
}

export default function ReportView({ report }: { report: AnalysisReport }) {
  const [copied, setCopied] = useState(false);
  const { repo, languages, contributors, activity, issues, health } = report;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  const stats = [
    { label: "Stars", value: formatNumber(repo.stars), icon: Star },
    { label: "Forks", value: formatNumber(repo.forks), icon: GitFork },
    { label: "贡献者", value: String(contributors.length), icon: Users },
    {
      label: "Issue 关闭率",
      value: issues.sampled ? `${Math.round(issues.closeRate * 100)}%` : "—",
      icon: PieIcon,
    },
  ];

  return (
    <>
      <div className="report-top">
        <div>
          <Link className="back-link" href="/">← 返回首页</Link>
          <div className="repo-heading">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="repo-avatar"
              src={repo.owner.avatarUrl}
              alt={repo.owner.login}
              onError={(event) => {
                event.currentTarget.style.visibility = "hidden";
              }}
            />
            <div>
              <h1>
                <a className="repo-owner" href={repo.owner.profile} target="_blank" rel="noreferrer">
                  {repo.owner.login}
                </a>
                {" / "}
                {repo.name}
              </h1>
            </div>
          </div>
          {repo.description && <p className="repo-description">{repo.description}</p>}
          <div className="repo-meta">
            <span className="meta-chip">默认分支 {repo.defaultBranch}</span>
            {repo.license && <span className="meta-chip">{repo.license} 协议</span>}
            <span className="meta-chip">创建于 {formatDate(repo.createdAt)}</span>
            <span className="meta-chip">更新于 {formatDate(repo.pushedAt)}</span>
            {repo.topics.slice(0, 4).map((topic) => (
              <span className="meta-chip" key={topic}>#{topic}</span>
            ))}
          </div>
        </div>
        <button className="share-button" onClick={copyLink}>
          {copied ? <Check size={15} /> : <Copy size={15} />}
          {copied ? "链接已复制" : "复制报告链接"}
        </button>
      </div>

      <div className="stats-row">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div className="stat-card" key={stat.label}>
              <div className="stat-label"><Icon size={14} /> {stat.label}</div>
              <div className="stat-value">{stat.value}</div>
            </div>
          );
        })}
      </div>

      <div className="report-grid">
        <div>
          <HealthScoreCard health={health} />
        </div>

        <div>
          <div className="card">
            <h2 className="card-title"><PieIcon size={17} /> 语言构成</h2>
            <p className="card-subtitle">按代码字节数统计的主要编程语言</p>
            <LanguageChart languages={languages} />
          </div>

          <div className="card">
            <h2 className="card-title">提交热力图</h2>
            <p className="card-subtitle">每周提交次数分布，颜色越深代表提交越频繁</p>
            <ContributionHeatmap activity={activity} />
          </div>

          <div className="card">
            <h2 className="card-title"><Users size={17} /> 核心贡献者</h2>
            <p className="card-subtitle">
              {issues.sampled > 0
                ? `采样 ${issues.sampled} 个 Issue，平均关闭耗时 ${issues.avgCloseDays ?? "—"} 天`
                : "按提交数排序的前 10 位贡献者"}
            </p>
            <ContributorList contributors={contributors} />
          </div>
        </div>
      </div>
    </>
  );
}
