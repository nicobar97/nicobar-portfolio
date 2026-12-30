import { useState, useEffect } from "react";
import { accounts } from "./calendar";
type Repo = { fork: boolean; language: string | null };
type Mix = [string, number][];
const colors: Record<string, string> = {
  Java: "#ffae66",
  TypeScript: "#438fe1",
  JavaScript: "#f6d54d",
  Swift: "#ff806d",
  "C#": "#a799ec",
  Other: "#abb1c0",
};
const work: Mix = [
  ["Java", 0.95],
  ["Other", 0.05],
];
function distribution(repos: Repo[]): Mix {
  const counts = new Map<string, number>();
  let total = 0;
  for (const { fork, language } of repos)
    if (!fork && language) {
      total++;
      counts.set(language, (counts.get(language) ?? 0) + 1);
    }
  return Array.from(counts, ([name, count]) => [name, count / total]);
}
function weighted(items: Mix, personal: number, professional: number): Mix {
  const total = personal + professional;
  if (!total || (!items.length && personal)) return [];
  const mix = new Map<string, number>();
  for (const [entries, weight] of [
    [items, personal],
    [work, professional],
  ] as const) {
    if (weight)
      for (const [name, share] of entries)
        mix.set(name, (mix.get(name) ?? 0) + (share * weight) / total);
  }
  return [...mix];
}
function summarize(mix: Mix) {
  const sorted = mix.filter(([n]) => n !== "Other").sort((a, b) => b[1] - a[1]);
  const top = sorted.slice(0, 4);
  const other = 1 - top.reduce((t, [, s]) => t + s, 0);
  if (top.length && other > 0.0001) top.push(["Other", other]);
  const rounded = top.map(([name, share]) => ({
    name,
    share,
    percent: Math.floor(share * 100),
  }));
  const left = 100 - rounded.reduce((n, i) => n + i.percent, 0);
  const order = [...rounded].sort(
    (a, b) => b.share * 100 - b.percent - (a.share * 100 - a.percent),
  );
  for (const item of order.slice(0, left)) item.percent++;
  return rounded;
}
type Props = {
  mode: "Professional" | "Combined" | "Personal";
  personal: number;
  professional: number;
};
export default function Languages({ mode, personal, professional }: Props) {
  const [items, set] = useState<[string, number][]>([]);
  useEffect(() => {
    const controller = new AbortController();
    async function read() {
      const repos: Repo[] = [];
      for (let page = 1; ; page++) {
        const response = await fetch(
          "https://api.github.com/users/" +
            accounts[0] +
            "/repos?per_page=100&page=" +
            page,
          { signal: controller.signal },
        );
        if (!response.ok) return;
        const batch: Repo[] = await response.json();
        repos.push(...batch);
        if (batch.length < 100) break;
      }
      set(distribution(repos));
    }
    read().catch(() => {
      /* The contribution graph works independently. */
    });
    return () => controller.abort();
  }, []);
  const mixes = {
    Professional: work,
    Personal: items,
    Combined: weighted(items, personal, professional),
  };
  return (
    <div className="activityStats">
      {Object.entries(mixes).map(([key, mix]) => {
        const parts = summarize(mix);
        return (
          <section className="languages" key={key} aria-hidden={key !== mode}>
            <div
              title={
                key === "Combined"
                  ? "Weighted by personal and professional contribution totals"
                  : undefined
              }
            >
              Primary languages ·{" "}
              {key === "Personal" ? "public repos" : "estimated"}
            </div>
            {parts.length ? (
              <>
                <div className="meter" aria-hidden="true">
                  {parts.map(({ name, share }) => (
                    <span
                      key={name}
                      style={{
                        flex: share,
                        background: colors[name] ?? "#53c8a9",
                      }}
                    />
                  ))}
                </div>
                <div className="languageKey">
                  {parts.map(({ name, percent }) => (
                    <span key={name}>
                      <span style={{ background: colors[name] ?? "#53c8a9" }} />
                      {name} {percent || "<1"}%
                    </span>
                  ))}
                </div>
              </>
            ) : (
              <small>Language data unavailable</small>
            )}
          </section>
        );
      })}
    </div>
  );
}
