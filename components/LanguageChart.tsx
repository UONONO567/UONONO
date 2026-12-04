import type { LanguageStat } from "@/lib/types";

const COLORS = [
  "#4d9fff", "#a371f7", "#3fb950", "#d29922",
  "#f85149", "#39c5cf", "#ec6cb9", "#8b9bb4",
];

export default function LanguageChart({ languages }: { languages: LanguageStat[] }) {
  if (languages.length === 0) {
    return <p className="empty-note">该仓库暂未统计到语言数据</p>;
  }

  const radius = 70;
  const stroke = 24;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  const segments = languages.slice(0, 8).map((item, index) => {
    const length = (item.percent / 100) * circumference;
    const segment = (
      <circle
        key={item.name}
        cx="100"
        cy="100"
        r={radius}
        fill="none"
        stroke={COLORS[index % COLORS.length]}
        strokeWidth={stroke}
        strokeDasharray={`${Math.max(0, length - 1.5)} ${circumference}`}
        strokeDashoffset={-offset}
      />
    );
    offset += length;
    return segment;
  });

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 24, flexWrap: "wrap" }}>
      <svg width="200" height="200" viewBox="0 0 200 200" style={{ flexShrink: 0 }}>
        <circle cx="100" cy="100" r={radius} fill="none" stroke="var(--surface-3)" strokeWidth={stroke} />
        <g transform="rotate(-90 100 100)">{segments}</g>
        <text x="100" y="95" textAnchor="middle" fill="var(--text)" fontSize="22" fontWeight="700">
          {languages.length}
        </text>
        <text x="100" y="115" textAnchor="middle" fill="var(--muted)" fontSize="11">
          种语言
        </text>
      </svg>
      <div className="legend-list" style={{ flex: 1, minWidth: 160 }}>
        {languages.slice(0, 8).map((item, index) => (
          <div className="legend-item" key={item.name}>
            <span
              className="legend-dot"
              style={{ background: COLORS[index % COLORS.length] }}
            />
            <span className="legend-name">{item.name}</span>
            <span className="legend-percent">{item.percent}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
