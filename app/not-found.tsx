import Link from "next/link";

export default function NotFound() {
  return (
    <div className="state-box">
      <h1 style={{ fontSize: 40, margin: 0 }}>404</h1>
      <p>页面不存在，回到首页重新输入一个 GitHub 仓库试试吧。</p>
      <Link className="back-link" href="/">← 返回首页</Link>
    </div>
  );
}