import { useState, useEffect } from "react";
import { accounts } from "./calendar";
type Repo = { fork: boolean; language: string | null };
const colors = ["#438fe1", "#ffae66", "#a799ec", "#53c8a9", "#abb1c0"];
function distribution(repos: Repo[]) {
  const counts = new Map<string, number>();
  for (const { fork, language } of repos) {
    if (!fork && language)
      counts.set(language, (counts.get(language) ?? 0) + 1);
  }
  const sorted = [...counts].sort((a, b) => b[1] - a[1]);
  if (sorted.length > 5) {
    const other = sorted.splice(4).reduce((sum, [, n]) => sum + n, 0);
    sorted.push(["Other", other]);
  }
  return sorted;
}
export default function Languages() {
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
  if (!items.length) return null;
  return (
    <section
      className="languages"
      aria-label="Primary languages of personal public repositories"
    >
      <div>Primary languages · personal repos</div>
      <div className="meter" aria-hidden="true">
        {items.map(([name, count], i) => (
          <span key={name} style={{ flex: count, background: colors[i] }} />
        ))}
      </div>
      <div className="languageKey">
        {items.map(([name, count], i) => (
          <span key={name}>
            <span style={{ background: colors[i] }} />
            {name} {count}
          </span>
        ))}
      </div>
    </section>
  );
}
