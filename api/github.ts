import type { Snapshot } from "../src/activityTypes.js";
type Day = { date: string; contributionCount: number };
type Collection = {
  reviews: number;
  issues: number;
  pulls: number;
  commits: number;
};
type Data = {
  personal: {
    contributionsCollection: Collection;
    repositories: {
      nodes: { primaryLanguage: { name: string } | null }[];
      pageInfo: { hasNextPage: boolean; endCursor: string };
    };
  };
};
const query = `query Portfolio($cursor:String){
 personal:user(login:"nicobar97"){
 contributionsCollection{...Activity}
 repositories(first:100, after:$cursor,privacy:PUBLIC,ownerAffiliations:OWNER,isFork:false){
 nodes{primaryLanguage{name}} pageInfo{hasNextPage endCursor}
 }}
}
fragment Activity on ContributionsCollection{
 reviews:totalPullRequestReviewContributions issues:totalIssueContributions
 pulls:totalPullRequestContributions commits:totalCommitContributions
}`;
async function graphql(
  token: string,
  signal: AbortSignal,
  cursor: string | null = null,
): Promise<Data> {
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + token,
      "Content-Type": "application/json",
      "User-Agent": "nicobar-portfolio",
    },
    body: JSON.stringify({ query, variables: { cursor } }),
    signal,
  });
  if (!res.ok) throw Error("GitHub unavailable");
  const result = (await res.json()) as { data?: Data; errors?: unknown };
  if (result.errors || !result.data)
    throw Error("Incomplete contribution data");
  return result.data;
}
function calendar(days: Day[]) {
  if (
    days.length < 365 ||
    days.some(
      ({ date, contributionCount }, i) =>
        !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        !Number.isSafeInteger(contributionCount) ||
        contributionCount < 0 ||
        (i > 0 && Date.parse(date) - Date.parse(days[i - 1].date) !== 86400000),
    )
  )
    throw Error("Invalid calendar");
  return days;
}
// Restricted activity has no GraphQL type counts. Read only GitHub's public percentages.
function percentages(html: string) {
  try {
    const raw = html.match(/data-percentages="([^"]+)"/)?.[1];
    if (!raw) return null;
    const data = JSON.parse(raw.replaceAll("&quot;", '"'));
    const values = ["Code review", "Issues", "Pull requests", "Commits"].map(
      (k) => Number(data[k]),
    );
    return values.every((v) => Number.isFinite(v) && v >= 0 && v <= 100) &&
      values.some(Boolean)
      ? values
      : null;
  } catch {
    return null;
  }
}
const workUser = "nicolobartelucci-satispay";
async function github(path: string, signal: AbortSignal) {
  const response = await fetch(path, {
    headers: { "User-Agent": "nicobar-portfolio", "Accept-Language": "en-US" },
    signal,
  });
  if (!response.ok) throw Error("GitHub unavailable");
  return response;
}
async function profile(name: string, signal: AbortSignal) {
  return (
    await github("https://github.com/users/" + name + "/contributions", signal)
  ).text();
}
function publicCalendar(html: string) {
  const counts = new Map(
    Array.from(
      html.matchAll(
        /<tool-tip[^>]*for="(contribution-day-component-[^"]+)"[^>]*>(No|[0-9,]+) contributions? on /g,
      ),
      (m) => [m[1], m[2] === "No" ? 0 : Number(m[2].replaceAll(",", ""))],
    ),
  );
  return Array.from(
    html.matchAll(
      /data-date="([^"]+)"[^>]*id="(contribution-day-component-[^"]+)"/g,
    ),
    (m) => ({ date: m[1], contributionCount: counts.get(m[2]) ?? -1 }),
  ).sort((a, b) => a.date.localeCompare(b.date));
}
function merge(first: Day[], second: Day[]) {
  const a = calendar(first),
    b = calendar(second);
  if (a.length !== b.length) throw Error("Calendar mismatch");
  const days = a.map(({ date, contributionCount: Personal }, i) => {
    if (b[i].date !== date) throw Error("Calendar mismatch");
    const Professional = b[i].contributionCount;
    return { date, Personal, Professional, Combined: Personal + Professional };
  });
  return days;
}
async function publicLanguages(signal: AbortSignal) {
  const languages: string[] = [];
  for (let page = 1; ; page++) {
    const res = await github(
      "https://api.github.com/users/nicobar97/repos?type=owner&per_page=100&page=" +
        page,
      signal,
    );
    const batch = (await res.json()) as {
      fork: boolean;
      language: string | null;
    }[];
    for (const repo of batch)
      if (!repo.fork && repo.language) languages.push(repo.language);
    if (batch.length < 100) return languages;
  }
}
// GitHub's "Show more activity" fragments report only publicly classified work.
export function monthlyCounts(html: string) {
  if (!html.includes("contribution-activity-listing"))
    throw Error("Missing GitHub timeline");
  const counts = [0, 0, 0, 0];
  const patterns = [
    /^Reviewed ([\d,]+) pull requests?\b/i,
    /^Opened ([\d,]+) issues?\b/i,
    /^Opened ([\d,]+) pull requests?\b/i,
    /^Created ([\d,]+) commits? in\b/i,
  ];
  for (const [, body] of html.matchAll(/<summary\b[^>]*>([\s\S]*?)<\/summary>/gi)) {
    const text = body.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    patterns.forEach((pattern, i) => {
      const match = pattern.exec(text);
      if (match) counts[i] += Number(match[1].replaceAll(",", ""));
    });
  }
  return counts;
}

async function publicBreakdown(days: Snapshot["days"], signal: AbortSignal) {
  const ranges = new Map<string, { from: string; to: string }>();
  for (const { date, Personal } of days) {
    if (!Personal) continue;
    const month = date.slice(0, 7);
    const from = month + "-01" < days[0].date ? days[0].date : month + "-01";
    ranges.set(month, { from, to: date });
  }
  const totals = [0, 0, 0, 0];
  const queue = [...ranges.values()];
  async function worker() {
    for (let range = queue.pop(); range; range = queue.pop()) {
      const params = new URLSearchParams({
        tab: "overview", ...range, include_header: "no",
      });
      const response = await fetch("https://github.com/nicobar97?" + params, {
        signal,
        headers: {
          "X-Requested-With": "XMLHttpRequest",
          "Accept-Language": "en-US",
          "User-Agent": "nicobar-portfolio",
        },
      });
      if (!response.ok) throw Error("GitHub timeline unavailable");
      monthlyCounts(await response.text()).forEach((value, i) => {
        totals[i] += value;
      });
    }
  }
  await Promise.all(Array.from({ length: 3 }, worker));
  return totals.some(Boolean) ? totals : null;
}

export async function activity(token?: string): Promise<Snapshot> {
  const signal = AbortSignal.timeout(7500);
  // Keep the published calendar identical regardless of the build user's permissions.
  const [a, b, result] = await Promise.all([
    profile("nicobar97", signal),
    profile(workUser, signal),
    token ? graphql(token, signal).catch(() => null) : null,
  ]);
  const days = merge(publicCalendar(a), publicCalendar(b));
  const work = percentages(b);
  if (!result || !token) {
    const [languages, personal] = await Promise.all([
      publicLanguages(signal).catch(() => []),
      publicBreakdown(days, signal).catch(() => null),
    ]);
    return { days, work, languages, personal };
  }
  const { personal } = result;
  const c = personal.contributionsCollection;
  const languages: string[] = [];
  let repos = personal.repositories;
  while (true) {
    for (const repo of repos.nodes)
      if (repo.primaryLanguage) languages.push(repo.primaryLanguage.name);
    if (!repos.pageInfo.hasNextPage) break;
    repos = (await graphql(token, signal, repos.pageInfo.endCursor)).personal
      .repositories;
  }
  return {
    days,
    languages,
    personal: [c.reviews, c.issues, c.pulls, c.commits],
    work,
  };
}
export async function respond(request: Request, token?: string) {
  const headers = { "Cache-Control": "no-store" };
  if (request.method !== "GET")
    return new Response(null, {
      status: 405,
      headers: { ...headers, Allow: "GET" },
    });
  if (new URL(request.url).search)
    return new Response(null, { status: 400, headers });
  try {
    return Response.json(await activity(token), {
      headers: {
        "Cache-Control":
          "public, max-age=0, s-maxage=3600, stale-while-revalidate=300, stale-if-error=604800",
      },
    });
  } catch {
    /* Return an error so the CDN can serve the previous successful response. */
  }
  return Response.json(
    { error: "GitHub activity unavailable" },
    { status: 503, headers },
  );
}
export default {
  fetch(request: Request) {
    return respond(request, process.env.GITHUB_TOKEN);
  },
};
