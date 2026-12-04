"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";

export function parseRepoInput(input: string): { owner: string; repo: string } | null {
  const cleaned = input.trim().replace(/\.git$/, "").replace(/\/+$/, "");

  const urlMatch = cleaned.match(
    /^(?:https?:\/\/)?(?:www\.)?github\.com\/([^/]+)\/([^/]+)$/i,
  );
  if (urlMatch) return { owner: urlMatch[1], repo: urlMatch[2] };

  const shortMatch = cleaned.match(/^([A-Za-z0-9._-]+)\/([A-Za-z0-9._-]+)$/);
  if (shortMatch) return { owner: shortMatch[1], repo: shortMatch[2] };

  return null;
}

export default function RepoSearch() {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [invalid, setInvalid] = useState(false);

  function go(owner: string, repo: string) {
    router.push(`/report?owner=${encodeURIComponent(owner)}&repo=${encodeURIComponent(repo)}`);
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const parsed = parseRepoInput(value);
    if (!parsed) {
      setInvalid(true);
      return;
    }
    setInvalid(false);
    go(parsed.owner, parsed.repo);
  }

  return (
    <div className="search-form">
      <form className="search-box" onSubmit={handleSubmit}>
        <Search size={19} />
        <input
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            setInvalid(false);
          }}
          placeholder="粘贴 GitHub 链接，或输入 owner/repo"
          aria-label="GitHub 仓库地址"
        />
        <button className="search-button" type="submit">
          开始分析 <ArrowRight size={16} />
        </button>
      </form>
      <p className="search-hint">
        {invalid ? (
          <span style={{ color: "var(--danger)" }}>格式不正确，试试 owner/repo</span>
        ) : (
          <>
            没有想好？{" "}
            <button
              className="example-link"
              style={{ background: "none", border: "none", padding: 0, cursor: "pointer" }}
              onClick={() => go("vercel", "next.js")}
            >
              试试 vercel/next.js
            </button>
          </>
        )}
      </p>
    </div>
  );
}
