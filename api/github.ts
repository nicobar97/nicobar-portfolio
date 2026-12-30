import type { Snapshot } from "../src/activityTypes.js";
type Day = { date: string; contributionCount: number };
type Collection = {
  contributionCalendar: { weeks: { contributionDays: Day[] }[] };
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
  professional: { contributionsCollection: Collection };
};
const query = `query Portfolio($cursor:String){
 personal:user(login:"nicobar97"){
 contributionsCollection{...Activity}
 repositories(first:100, after:$cursor,privacy:PUBLIC,ownerAffiliations:OWNER,isFork:false){
 nodes{primaryLanguage{name}} pageInfo{hasNextPage endCursor}
 }}
 professional:user(login:"nicolobartelucci-satispay"){contributionsCollection{...Activity}}
}
fragment Activity on ContributionsCollection{
 reviews:totalPullRequestReviewContributions issues:totalIssueContributions
 pulls:totalPullRequestContributions commits:totalCommitContributions
 contributionCalendar{weeks{contributionDays{date contributionCount}}}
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
export async function activity(token?: string): Promise<Snapshot> {
  const signal = AbortSignal.timeout(7500);
  const workPage = profile(workUser, signal).catch(() => "");
  const result = token ? await graphql(token, signal).catch(() => null) : null;
  if (!result || !token) {
    const [a, b, languages] = await Promise.all([
      profile("nicobar97", signal),
      workPage,
      publicLanguages(signal).catch(() => []),
    ]);
    return {
      days: merge(publicCalendar(a), publicCalendar(b)),
      languages,
      work: percentages(b),
      personal: null,
    };
  }
  const { personal, professional } = result;
  const c = personal.contributionsCollection;
  const days = merge(
    c.contributionCalendar.weeks.flatMap((w) => w.contributionDays),
    professional.contributionsCollection.contributionCalendar.weeks.flatMap(
      (w) => w.contributionDays,
    ),
  );
  const work = percentages(await workPage);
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
          "public, max-age=0, s-maxage=21600, stale-while-revalidate=3600, stale-if-error=604800",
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
