import { execSync } from "node:child_process";
import { existsSync, renameSync, rmSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const apiDir = join(root, "app", "api");
const stashDir = join(root, ".api-stash");
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
const outDir = process.env.STATIC_OUT_DIR || "out";

function restore() {
  if (existsSync(stashDir)) renameSync(stashDir, apiDir);
}

process.on("exit", restore);
process.on("SIGINT", () => {
  restore();
  process.exit(1);
});

if (existsSync(apiDir)) renameSync(apiDir, stashDir);
rmSync(join(root, outDir), { recursive: true, force: true });

execSync("next build", {
  stdio: "inherit",
  env: {
    ...process.env,
    STATIC_EXPORT: "1",
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
});

restore();
console.log(`静态站点已输出到 ${outDir}（basePath=${basePath || "/"}）`);