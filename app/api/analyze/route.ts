import { NextRequest, NextResponse } from "next/server";
import { analyzeRepository } from "@/lib/analyze";
import { fetchRepository } from "@/lib/github";
import { GithubError } from "@/lib/types";

const VALID_NAME = /^[A-Za-z0-9._-]{1,100}$/;

export async function GET(request: NextRequest) {
  const owner = request.nextUrl.searchParams.get("owner")?.trim() ?? "";
  const repo = request.nextUrl.searchParams.get("repo")?.trim() ?? "";

  if (!VALID_NAME.test(owner) || !VALID_NAME.test(repo)) {
    return NextResponse.json(
      { error: "仓库地址不合法，请提供 owner 与 repo 名称" },
      { status: 400 },
    );
  }

  try {
    const raw = await fetchRepository({ owner, repo });
    const report = {
      ...raw,
      health: analyzeRepository(raw),
      generatedAt: new Date().toISOString(),
    };

    return NextResponse.json(report, {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    });
  } catch (error) {
    if (error instanceof GithubError) {
      if (error.status === 404) {
        return NextResponse.json({ error: "仓库不存在或为私有仓库" }, { status: 404 });
      }
      if (error.status === 403 || error.status === 429) {
        return NextResponse.json(
          { error: "GitHub API 访问频率已达上限，请稍后重试或配置 GITHUB_TOKEN" },
          { status: 429 },
        );
      }
    }
    console.error("Analyze failed:", error);
    const detail = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: `分析失败：${detail}` }, { status: 500 });
  }
}
