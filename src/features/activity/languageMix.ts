type Mix = [string, number][];
const work: Mix = [
  ["Java", 0.95],
  ["Other", 0.05],
];
function distribution(languages: string[]): Mix {
  const counts = new Map<string, number>();
  let total = 0;
  for (const language of languages) {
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
const featured = new Set(["TypeScript", "Java", "Python", "Swift"]);

function summarize(mix: Mix): Mix {
  const ranked: Mix = [];
  let other = 0;
  for (const [name, share] of mix) {
    if (featured.has(name)) ranked.push([name, share]);
    else other += share;
  }
  ranked.sort((a, b) => b[1] - a[1]);
  if (other > 0) ranked.push(["Other", other]);
  return ranked;
}

export type Props = {
  languages: string[];
  mode: "Professional" | "Combined" | "Personal";
  personal: number;
  professional: number;
};
export function languageMix({
  mode,
  personal,
  professional,
  languages,
}: Props) {
  const items = distribution(languages);
  const mixes = {
    Professional: work,
    Personal: items,
    Combined: weighted(items, personal, professional),
  };
  return summarize(mixes[mode]);
}
