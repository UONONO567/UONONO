import type { Contributor } from "@/lib/types";

export default function ContributorList({ contributors }: { contributors: Contributor[] }) {
  if (contributors.length === 0) {
    return <p className="empty-note">暂无贡献者数据</p>;
  }

  return (
    <div className="contributor-grid">
      {contributors.map((contributor) => (
        <a
          className="contributor"
          href={contributor.profile}
          target="_blank"
          rel="noreferrer"
          key={contributor.login}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={contributor.avatarUrl} alt={contributor.login} width={32} height={32} />
          <div className="contributor-info">
            <div className="contributor-name">{contributor.login}</div>
            <div className="contributor-count">
              {contributor.contributions.toLocaleString()} 次提交
            </div>
          </div>
        </a>
      ))}
    </div>
  );
}
