"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AlertCircle } from "lucide-react";
import ReportView from "@/components/ReportView";
import type { AnalysisReport } from "@/lib/types";

function LoadingState() {
  return (
    <div className="state-box">
      <div className="spinner" />
      <p>正在采集并分析仓库数据，通常需要几秒钟…</p>
    </div>
  );
}

function ReportContent() {
  const params = useSearchParams();
  const owner = params.get("owner");
  const repo = params.get("repo");

  const [data, setData] = useState<AnalysisReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!owner || !repo) {
      setError("缺少仓库地址，请从首页输入");
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);
    setData(null);

    fetch(
      `/api/analyze?owner=${encodeURIComponent(owner)}&repo=${encodeURIComponent(repo)}`,
    )
      .then(async (response) => {
        const body = await response.json();
        if (!response.ok) throw new Error(body.error ?? "分析失败");
        return body as AnalysisReport;
      })
      .then((result) => {
        if (!cancelled) setData(result);
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [owner, repo, reloadKey]);

  if (loading) return <LoadingState />;

  if (error) {
    return (
      <div className="state-box">
        <AlertCircle className="error-icon" size={36} />
        <p>{error}</p>
        <button className="retry-button" onClick={() => setReloadKey((key) => key + 1)}>
          重新尝试
        </button>
        <a className="back-link" href="/">← 返回首页</a>
      </div>
    );
  }

  return data ? <ReportView report={data} /> : null;
}

export default function ReportPage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <ReportContent />
    </Suspense>
  );
}
