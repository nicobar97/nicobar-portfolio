import { useUI } from "./i18n";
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
function summarize(mix: Mix) {
  const sorted = mix.filter(([n]) => n !== "Other").sort((a, b) => b[1] - a[1]);
  const top = sorted.slice(0, 4);
  const other = 1 - top.reduce((t, [, s]) => t + s, 0);
  if (top.length && other > 0.0001) top.push(["Other", other]);
  return top;
}
type Props = {
  languages: string[];
  mode: "Professional" | "Combined" | "Personal";
  personal: number;
  professional: number;
};
export default function Languages({
  languages,
  mode,
  personal,
  professional,
}: Props) {
  const { t } = useUI();
  const items = distribution(languages);
  const mixes = {
    Professional: work,
    Personal: items,
    Combined: weighted(items, personal, professional),
  };
  const parts = summarize(mixes[mode]);
  return (
    <section className="languages" aria-label={t("Primary languages")}>
      <div>
        {t("Primary languages")} ·{" "}
        {t(mode === "Personal" ? "public repos" : "estimated")}
      </div>
      <div className="meter" key={mode}>
        {parts.map(([name, share]) => (
          <span
            tabIndex={0}
            role="img"
            aria-label={name === "Other" ? t("Other") : name}
            key={name}
            style={{ flex: share, background: colors[name] ?? "#53c8a9" }}
          />
        ))}
      </div>
      <div className="languageKey" key={"labels-" + mode}>
        {parts.map(([name]) => (
          <span key={name}>
            <span style={{ background: colors[name] ?? "#53c8a9" }} />
            {name === "Other" ? t("Other") : name}
          </span>
        ))}
      </div>
    </section>
  );
}
