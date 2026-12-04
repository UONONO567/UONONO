import type {
  ActivityWeek,
  Contributor,
  HealthScore,
  IssueStats,
  RepoBasic,
} from "./types";

interface AnalyzeInput {
  repo: RepoBasic;
  activity: ActivityWeek[];
  issues: IssueStats;
  contributors: Contributor[];
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Activity: how fresh and consistent the commit history is (0-30). */
function scoreActivity(repo: RepoBasic, activity: ActivityWeek[]): number {
  const daysSincePush = (Date.now() - Date.parse(repo.pushedAt)) / 86_400_000;
  const freshness =
    daysSincePush <= 7 ? 20 :
    daysSincePush <= 30 ? 16 :
    daysSincePush <= 90 ? 11 :
    daysSincePush <= 180 ? 6 : 2;

  const activeWeeks = activity.filter((week) => week.total > 0).length;
  const consistency = activity.length
    ? clamp((activeWeeks / activity.length) * 10, 0, 10)
    : 0;

  return clamp(Math.round(freshness + consistency), 0, 30);
}

/** Maintenance: issue handling and CI configuration (0-25). */
function scoreMaintenance(issues: IssueStats, hasCI: boolean): number {
  const closeRateScore = clamp(issues.closeRate * 12, 0, 12);
  const speedScore =
    issues.avgCloseDays === null ? 0 :
    issues.avgCloseDays <= 7 ? 8 :
    issues.avgCloseDays <= 30 ? 5 :
    issues.avgCloseDays <= 90 ? 3 : 1;
  const ciScore = hasCI ? 5 : 0;

  return clamp(Math.round(closeRateScore + speedScore + ciScore), 0, 25);
}

/** Documentation: README, description, license and topics (0-20). */
function scoreDocumentation(repo: RepoBasic): number {
  return (
    (repo.hasReadme ? 8 : 0) +
    (repo.description ? 5 : 0) +
    (repo.license ? 4 : 0) +
    (repo.topics.length > 0 ? 3 : 0)
  );
}

/** Community: stars, forks and distinct contributors (0-25). */
function scoreCommunity(repo: RepoBasic, contributors: Contributor[]): number {
  const starScore = repo.stars >= 10000 ? 10 : repo.stars >= 1000 ? 8 :
    repo.stars >= 100 ? 6 : repo.stars >= 10 ? 4 : repo.stars > 0 ? 2 : 0;
  const forkScore = repo.forks >= 1000 ? 8 : repo.forks >= 100 ? 6 :
    repo.forks >= 10 ? 4 : repo.forks > 0 ? 2 : 0;
  const contributorCount = contributors.length;
  const contributorScore = contributorCount >= 10 ? 7 : contributorCount >= 5 ? 5 :
    contributorCount >= 2 ? 3 : contributorCount >= 1 ? 1 : 0;

  return clamp(starScore + forkScore + contributorScore, 0, 25);
}

function gradeOf(total: number): HealthScore["grade"] {
  if (total >= 90) return "S";
  if (total >= 75) return "A";
  if (total >= 60) return "B";
  if (total >= 40) return "C";
  return "D";
}

function buildHighlights(input: AnalyzeInput): string[] {
  const { repo, activity, issues, contributors } = input;
  const result: string[] = [];
  const yearCommits = activity.reduce((sum, week) => sum + week.total, 0);

  if (yearCommits > 0) result.push(`近一年累计 ${yearCommits.toLocaleString()} 次提交`);
  if (repo.stars >= 100) result.push(`收获 ${repo.stars.toLocaleString()} 个 Star`);
  if (contributors.length >= 3) result.push(`${contributors.length} 位活跃贡献者`);
  if (issues.closeRate >= 0.6 && issues.sampled > 0) {
    result.push(`Issue 关闭率达 ${Math.round(issues.closeRate * 100)}%`);
  }
  if (repo.license) result.push(`采用 ${repo.license} 开源协议`);
  if (repo.topics.length > 0) result.push(`覆盖 ${repo.topics.length} 个技术标签`);

  return result.slice(0, 4);
}

function buildSuggestions(input: AnalyzeInput): string[] {
  const { repo, issues } = input;
  const result: string[] = [];
  const daysSincePush = (Date.now() - Date.parse(repo.pushedAt)) / 86_400_000;

  if (!repo.hasReadme) result.push("补充 README，让访客快速了解项目用途与使用方式");
  if (!repo.description) result.push("添加仓库描述，提升在搜索结果中的可发现性");
  if (!repo.license) result.push("选择合适的开源协议，降低协作与商用门槛");
  if (!repo.hasCI) result.push("接入 GitHub Actions 自动构建与测试");
  if (daysSincePush > 180) result.push("仓库已超过半年未更新，建议确认维护状态");
  if (issues.sampled > 0 && issues.closeRate < 0.4) {
    result.push("Issue 关闭率偏低，建议定期清理与回应社区反馈");
  }
  if (repo.topics.length === 0) result.push("添加 Topics 标签，提升分类曝光");

  return result.slice(0, 4);
}

export function analyzeRepository(input: AnalyzeInput): HealthScore {
  const dimensions = {
    activity: scoreActivity(input.repo, input.activity),
    maintenance: scoreMaintenance(input.issues, input.repo.hasCI),
    documentation: scoreDocumentation(input.repo),
    community: scoreCommunity(input.repo, input.contributors),
  };

  const total =
    dimensions.activity +
    dimensions.maintenance +
    dimensions.documentation +
    dimensions.community;

  return {
    total,
    grade: gradeOf(total),
    dimensions,
    highlights: buildHighlights(input),
    suggestions: buildSuggestions(input),
  };
}
