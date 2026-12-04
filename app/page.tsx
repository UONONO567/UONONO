import { Activity, CalendarDays, PieChart, Users } from "lucide-react";
import RepoSearch from "@/components/RepoSearch";

const features = [
  {
    icon: PieChart,
    title: "语言构成",
    desc: "环形图展示代码语言占比，一眼看清技术栈分布。",
  },
  {
    icon: CalendarDays,
    title: "提交热力图",
    desc: "还原过去 52 周的提交节奏，活跃度密度可视化。",
  },
  {
    icon: Users,
    title: "贡献者排行",
    desc: "识别核心维护者，展示社区协作的真实面貌。",
  },
  {
    icon: Activity,
    title: "健康评分",
    desc: "活跃度、维护度、文档、社区四维打分并给出建议。",
  },
];

export default function Home() {
  return (
    <>
      <section className="hero">
        <span className="hero-badge"><span className="hero-dot" /> 开源项目 · 免费使用</span>
        <h1>看懂一个仓库，<em>只需要 30 秒</em></h1>
        <p>
          输入任意 GitHub 仓库地址，自动生成可视化分析报告——从技术栈到活跃度，
          从贡献者到健康评分，全部一目了然。
        </p>
        <RepoSearch />
      </section>

      <section className="feature-grid">
        {features.map((feature) => {
          const Icon = feature.icon;
          return (
            <div className="feature-card" key={feature.title}>
              <div className="feature-icon"><Icon size={19} /></div>
              <h3>{feature.title}</h3>
              <p>{feature.desc}</p>
            </div>
          );
        })}
      </section>
    </>
  );
}
