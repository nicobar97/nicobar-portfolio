import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { execFileSync } from "node:child_process";

type Reply = {
  author: { login: string } | null;
  bodyText: string;
  isMinimized: boolean;
};
function latestReplies() {
  const query =
    '{repository(owner:"nicobar97",name:"personal-portfolio-hub"){discussion(number:1){comments(last:3){nodes{author{login}bodyText isMinimized}}}}}';
  try {
    const raw = execFileSync(
      "gh",
      ["api", "graphql", "--hostname", "github.com", "-f", "query=" + query],
      { encoding: "utf8", timeout: 4500, stdio: ["ignore", "pipe", "ignore"] },
    );
    const replies: Reply[] =
      JSON.parse(raw).data.repository.discussion.comments.nodes;
    return replies
      .filter(
        (item) => item.author && !item.isMinimized && item.bodyText.trim(),
      )
      .reverse()
      .map(({ author, bodyText }) => ({
        author: author!.login,
        text: bodyText.trim().slice(0, 160),
      }));
  } catch {
    // Static hosting and unauthenticated builds still link to the public thread.
    return [];
  }
}
// Only publish the four aggregate percentages from GitHub's public profile.
function workSplit() {
  try {
    const html = execFileSync(
      "curl",
      [
        "-fsSL",
        "--max-time",
        "6",
        "https://github.com/users/nicolobartelucci-satispay/contributions",
      ],
      {
        encoding: "utf8",
        maxBuffer: 3000000,
        stdio: ["ignore", "pipe", "ignore"],
      },
    );
    const raw = html.match(/data-percentages="([^"]+)"/)?.[1];
    if (!raw) return null;
    const data = JSON.parse(raw.replaceAll("&quot;", '"'));
    const values = ["Code review", "Issues", "Pull requests", "Commits"].map(
      (k) => data[k],
    );
    return values.every((v) => Number.isFinite(v) && v >= 0 && v <= 100) &&
      values.some(Boolean)
      ? values
      : null;
  } catch {
    return null;
  }
}
async function personalCounts() {
  const query =
    '{user(login:"nicobar97"){contributionsCollection{totalCommitContributions totalIssueContributions totalPullRequestContributions totalPullRequestReviewContributions}}}';
  try {
    const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
    const result = token
      ? await (
          await fetch("https://api.github.com/graphql", {
            method: "POST",
            headers: {
              Authorization: "Bearer " + token,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ query }),
            signal: AbortSignal.timeout(6000),
          })
        ).json()
      : JSON.parse(
          execFileSync(
            "gh",
            [
              "api",
              "graphql",
              "--hostname",
              "github.com",
              "-f",
              "query=" + query,
            ],
            {
              encoding: "utf8",
              timeout: 6000,
              stdio: ["ignore", "pipe", "ignore"],
            },
          ),
        );
    const c = result.data.user.contributionsCollection;
    const counts = [
      c.totalPullRequestReviewContributions,
      c.totalIssueContributions,
      c.totalPullRequestContributions,
      c.totalCommitContributions,
    ];
    return counts.every((n) => Number.isSafeInteger(n) && n >= 0)
      ? counts
      : null;
  } catch {
    return null;
  }
}
export default defineConfig(async () => ({
  plugins: [react()],
  define: {
    __WORK_SPLIT__: JSON.stringify(workSplit()),
    __PERSONAL_COUNTS__: JSON.stringify(await personalCounts()),
    __GUESTBOOK_REPLIES__: JSON.stringify(latestReplies()),
  },
}));
