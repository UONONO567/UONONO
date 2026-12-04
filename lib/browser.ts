import { analyzeRepository } from "./analyze";
import { fetchRepository } from "./github";
import type { AnalysisReport } from "./types";

/**
 * Run the full analysis from the browser.
 * GitHub REST API sends CORS headers, so the browser can call it directly and
 * avoid depending on a server-side network path.
 */
export async function analyzeInBrowser(
  owner: string,
  repo: string,
): Promise<AnalysisReport> {
  const raw = await fetchRepository({ owner, repo });
  return {
    ...raw,
    health: analyzeRepository(raw),
    generatedAt: new Date().toISOString(),
  };
}
