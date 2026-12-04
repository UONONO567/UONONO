export interface RepoBasic {
  name: string;
  fullName: string;
  description: string | null;
  owner: {
    login: string;
    avatarUrl: string;
    profile: string;
  };
  stars: number;
  forks: number;
  watchers: number;
  openIssues: number;
  defaultBranch: string;
  createdAt: string;
  updatedAt: string;
  pushedAt: string;
  license: string | null;
  homepage: string | null;
  topics: string[];
  language: string | null;
  hasReadme: boolean;
  hasCI: boolean;
}

export interface LanguageStat {
  name: string;
  bytes: number;
  percent: number;
}

export interface Contributor {
  login: string;
  avatarUrl: string;
  profile: string;
  contributions: number;
}

export interface ActivityWeek {
  week: number;
  days: number[];
  total: number;
}

export interface IssueStats {
  sampled: number;
  open: number;
  closed: number;
  closeRate: number;
  avgCloseDays: number | null;
}

export interface HealthScore {
  total: number;
  grade: "S" | "A" | "B" | "C" | "D";
  dimensions: {
    activity: number;
    maintenance: number;
    documentation: number;
    community: number;
  };
  highlights: string[];
  suggestions: string[];
}

export interface AnalysisReport {
  repo: RepoBasic;
  languages: LanguageStat[];
  contributors: Contributor[];
  activity: ActivityWeek[];
  issues: IssueStats;
  health: HealthScore;
  generatedAt: string;
}

export interface RepoInput {
  owner: string;
  repo: string;
}

export class GithubError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "GithubError";
  }
}
