import { CheckCircle2, Lightbulb } from "lucide-react";
import type { HealthScore } from "@/lib/types";

const GRADE_COLOR: Record<HealthScore["grade"], string> = {
  S: "#46d675",
  A: "#4d9fff",
  B: "#a371f7",
  C: "#d29922",
  D: "#f85149",
};

const DIMENSIONS: { key: keyof HealthScore["dimensions"]; label: string; max: number }[] = [
  { key: "activity", label: "活跃度", max: 30 },
  { key: "maintenance", label: "维护度", max: 25 },
  { key: "documentation", label: "文档完整度", max: 20 },
  { key: "community", label: "社区影响力", max: 25 },
];

const GRADE_NOTE: Record<HealthScore["grade"], string> = {
  S: "非常健康，值得关注",
  A: "状态良好，活跃度高",
  B: "整体健康，仍有提升空间",
  C: "存在明显短板",
  D: "维护状况堪忧",
};

export default function HealthScoreCard({ health }: { health: HealthScore }) {
  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  const dash = (health.total / 100) * circumference;
  const color = GRADE_COLOR[health.grade];

  return (
    <div className="card">
      <h2 className="card-title">仓库健康评分</h2>
      <p className="card-subtitle">基于四个维度的综合评估结果</p>

      <div className="score-wrap">
        <div className="score-ring">
          <svg width="108" height="108" viewBox="0 0 108 108">
            <circle cx="54" cy="54" r={radius} fill="none" stroke="var(--surface-3)" strokeWidth="9" />
            <circle
              cx="54"
              cy="54"
              r={radius}
              fill="none"
              stroke={color}
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray={`${dash} ${circumference - dash}`}
            />
          </svg>
          <div className="score-number">
            <strong>{health.total}</strong>
            <span>总分 / 100</span>
          </div>
        </div>
        <div>
          <div className="score-grade" style={{ color }}>{health.grade}</div>
          <div className="score-grade-note">{GRADE_NOTE[health.grade]}</div>
        </div>
      </div>

      {DIMENSIONS.map((dimension) => {
        const value = health.dimensions[dimension.key];
        return (
          <div className="dimension" key={dimension.key}>
            <div className="dimension-head">
              <span>{dimension.label}</span>
              <span>{value} / {dimension.max}</span>
            </div>
            <div className="bar-track">
              <div
                className="bar-fill"
                style={{ width: `${(value / dimension.max) * 100}%`, background: color }}
              />
            </div>
          </div>
        );
      })}

      {health.highlights.length > 0 && (
        <div style={{ marginTop: 24 }}>
          <div className="dimension-head" style={{ marginBottom: 10 }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <CheckCircle2 size={14} color="var(--success)" /> 项目亮点
            </span>
          </div>
          <div className="tag-list">
            {health.highlights.map((item) => (
              <span className="tag good" key={item}>{item}</span>
            ))}
          </div>
        </div>
      )}

      {health.suggestions.length > 0 && (
        <div style={{ marginTop: 20 }}>
          <div className="dimension-head" style={{ marginBottom: 10 }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <Lightbulb size={14} color="var(--warning)" /> 改进建议
            </span>
          </div>
          <div className="tag-list">
            {health.suggestions.map((item) => (
              <span className="tag warn" key={item}>{item}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
