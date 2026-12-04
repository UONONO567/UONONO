import type { ActivityWeek } from "@/lib/types";

function levelOf(count: number): string {
  if (count === 0) return "";
  if (count <= 2) return "l1";
  if (count <= 5) return "l2";
  if (count <= 10) return "l3";
  return "l4";
}

export default function ContributionHeatmap({ activity }: { activity: ActivityWeek[] }) {
  const weeks = [...activity].sort((a, b) => a.week - b.week);
  const total = weeks.reduce((sum, week) => sum + week.total, 0);

  if (weeks.length === 0) {
    return <p className="empty-note">该仓库暂无可统计的提交热力数据</p>;
  }

  const cells = weeks.flatMap((week) => week.days.slice(0, 7));

  return (
    <>
      <div className="heatmap-scroll">
        <div className="heatmap-grid">
          {cells.map((count, index) => (
            <div
              className={`heat-cell ${levelOf(count)}`}
              key={index}
              title={`${count} 次提交`}
            />
          ))}
        </div>
      </div>
      <div className="heatmap-legend">
        <span>过去 {weeks.length} 周 · {total.toLocaleString()} 次提交</span>
        <span style={{ marginLeft: "auto" }}>少</span>
        <span className="heat-cell" />
        <span className="heat-cell l1" />
        <span className="heat-cell l2" />
        <span className="heat-cell l3" />
        <span className="heat-cell l4" />
        <span>多</span>
      </div>
    </>
  );
}
