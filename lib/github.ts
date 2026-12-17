import { GithubError } from "./types";
import type {
  ActivityWeek,
  Contributor,
  IssueStats,
  LanguageStat,
  RepoBasic,
  RepoInput,
} from "./types";

const API_BASE = "https://api.github.com";
const CACHE_SECONDS = 3600;

const memoryCache = new Map<string, { expires: number; value: unknown }>();

function readCache<T>(key: string): T | undefined {
  const hit = memoryCache.get(key);
  if (!hit) return undefined;
  if (hit.expires < Date.now()) {
    memoryCache.delete(key);
    return undefined;
  }
  return hit.value as T;
}

function writeCache(key: string, value: unknown, seconds: number): void {
  if (seconds > 0) memoryCache.set(key, { expires: Date.now() + seconds * 1000, value });
}

function toFriendlyError(status: number, message: string): GithubError {
  if (status === 404) return new GithubError(status, "仓库不存在或为私有仓库");
  if (status === 403 || status === 429) {
    return new GithubError(status, "GitHub API 匿名调用次数已达上限（60 次/小时），请稍后再试");
  }
  return new GithubError(status, message);
}

interface GithubRepo {
  name: string;
  full_name: string;
  description: string | null;
  owner: { login: string; avatar_url: string; html_url: string };
  stargazers_count: number;
  forks_count: number;
  subscribers_count?: number;
  open_issues_count: number;
  default_branch: string;
  created_at: string;
  updated_at: string;
  pushed_at: string;
  license: { spdx_id: string } | null;
  homepage: string | null;
  topics?: string[];
  language: string | null;
}

interface GithubContributor {
  login: string;
  avatar_url: string;
  html_url: string;
  contributions: number;
}

interface GithubIssue {
  state: "open" | "closed";
  created_at: string;
  closed_at: string | null;
  pull_request?: unknown;
}

interface GithubActivityWeek {
  days: number[];
  total: number;
  week: number;
}

function requestHeaders(): HeadersInit {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  // GITHUB_TOKEN is server-only; browsers must never send Authorization here.
  const token = typeof process !== "undefined" ? process.env.GITHUB_TOKEN : undefined;
  if (token && typeof window === "undefined") {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function gh<T>(path: string, revalidate = CACHE_SECONDS): Promise<T> {
  const isBrowser = typeof window !== "undefined";
  if (isBrowser) {
    const cached = readCache<T>(path);
    if (cached !== undefined) return cached;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    headers: requestHeaders(),
    ...(isBrowser ? { cache: "no-store" as const } : { next: { revalidate } }),
  });

  if (!response.ok) {
    let message = `GitHub API request failed (HTTP ${response.status})`;
    const text = await response.text().catch(() => "");
    try {
      const body = JSON.parse(text) as { message?: string };
      if (body.message) message = `HTTP ${response.status}: ${body.message}`;
    } catch {
      if (text) message = `HTTP ${response.status}: ${text.slice(0, 120)}`;
    }
    const rateLimited =
      (response.status === 403 || response.status === 429) &&
      (response.headers.get("x-ratelimit-remaining") === "0" ||
        message.toLowerCase().includes("rate limit"));
    throw rateLimited
      ? toFriendlyError(429, message)
      : toFriendlyError(response.status, message);
  }

  const data = (await response.json()) as T;
  if (isBrowser) writeCache(path, data, revalidate);
  return data;
}

/** GitHub stats endpoints return 202 while computing; retry a few times. */
async function ghStats<T>(path: string): Promise<T | null> {
  const cached = readCache<T>(path);
  if (cached !== undefined) return cached;

  for (let attempt = 0; attempt < 3; attempt++) {
    const response = await fetch(`${API_BASE}${path}`, {
      headers: requestHeaders(),
      cache: "no-store",
    });

    if (response.status === 202) {
      await new Promise((resolve) => setTimeout(resolve, 600));
      continue;
    }
    if (!response.ok) return null;
    const data = (await response.json()) as T;
    writeCache(path, data, CACHE_SECONDS);
    return data;
  }
  return null;
}

function toRepoBasic(data: GithubRepo, hasReadme: boolean, hasCI: boolean): RepoBasic {
  return {
    name: data.name,
    fullName: data.full_name,
    description: data.description,
    owner: {
      login: data.owner.login,
      avatarUrl: data.owner.avatar_url,
      profile: data.owner.html_url,
    },
    stars: data.stargazers_count,
    forks: data.forks_count,
    watchers: data.subscribers_count ?? 0,
    openIssues: data.open_issues_count,
    defaultBranch: data.default_branch,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
    pushedAt: data.pushed_at,
    license: data.license?.spdx_id && data.license.spdx_id !== "NOASSERTION"
      ? data.license.spdx_id
      : null,
    homepage: data.homepage || null,
    topics: data.topics ?? [],
    language: data.language,
    hasReadme,
    hasCI,
  };
}

function toLanguages(raw: Record<string, number>): LanguageStat[] {
  const total = Object.values(raw).reduce((sum, bytes) => sum + bytes, 0);
  if (!total) return [];
  return Object.entries(raw)
    .map(([name, bytes]) => ({
      name,
      bytes,
      percent: Math.round((bytes / total) * 1000) / 10,
    }))
    .sort((a, b) => b.bytes - a.bytes);
}

function toContributors(raw: GithubContributor[]): Contributor[] {
  return raw
    .filter((item) => item.login && !item.login.endsWith("[bot]"))
    .slice(0, 10)
    .map((item) => ({
      login: item.login,
      avatarUrl: item.avatar_url,
      profile: item.html_url,
      contributions: item.contributions,
    }));
}

function toIssueStats(raw: GithubIssue[]): IssueStats {
  const issues = raw.filter((item) => !item.pull_request);
  const closed = issues.filter(
    (item) => item.state === "closed" && item.closed_at !== null,
  );
  const totalCloseDays = closed.reduce((sum, item) => {
    const duration =
      Date.parse(item.closed_at as string) - Date.parse(item.created_at);
    return sum + Math.max(0, duration / 86_400_000);
  }, 0);

  return {
    sampled: issues.length,
    open: issues.filter((item) => item.state === "open").length,
    closed: closed.length,
    closeRate: issues.length ? closed.length / issues.length : 0,
    avgCloseDays: closed.length
      ? Math.round((totalCloseDays / closed.length) * 10) / 10
      : null,
  };
}

/** Fetch all raw pieces in parallel; optional pieces degrade gracefully. */
export async function fetchRepository(input: RepoInput): Promise<{
  repo: RepoBasic;
  languages: LanguageStat[];
  contributors: Contributor[];
  activity: ActivityWeek[];
  issues: IssueStats;
}> {
  const path = `/repos/${encodeURIComponent(input.owner)}/${encodeURIComponent(input.repo)}`;

  const [repoResult, languagesResult, contributorsResult, issuesResult, readmeResult, ciResult] =
    await Promise.allSettled([
      gh<GithubRepo>(path),
      gh<Record<string, number>>(`${path}/languages`),
      gh<GithubContributor[]>(`${path}/contributors?per_page=10`),
      gh<GithubIssue[]>(`${path}/issues?state=all&per_page=100&sort=updated&direction=desc`),
      gh(`${path}/readme`, 86_400).then(() => true).catch(() => false),
      gh(`${path}/contents/.github/workflows`, 86_400).then(() => true).catch(() => false),
    ]);

  if (repoResult.status === "rejected") throw repoResult.reason;

  const activityRaw = await ghStats<GithubActivityWeek[]>(`${path}/stats/commit_activity`);
  const activity: ActivityWeek[] = (activityRaw ?? []).map((week) => ({
    week: week.week,
    days: week.days,
    total: week.total,
  }));

  return {
    repo: toRepoBasic(
      repoResult.value,
      readmeResult.status === "fulfilled" ? readmeResult.value : false,
      ciResult.status === "fulfilled" ? ciResult.value : false,
    ),
    languages: languagesResult.status === "fulfilled"
      ? toLanguages(languagesResult.value)
      : [],
    contributors: contributorsResult.status === "fulfilled"
      ? toContributors(contributorsResult.value)
      : [],
    activity,
    issues: issuesResult.status === "fulfilled"
      ? toIssueStats(issuesResult.value)
      : { sampled: 0, open: 0, closed: 0, closeRate: 0, avgCloseDays: null },
  };
}
