import { useUI } from "../../shared/i18n";
import { languageMix, type Props } from "./languageMix";
const colors: Record<string, string> = {
  Java: "#ffae66",
  TypeScript: "#438fe1",
  JavaScript: "#f6d54d",
  Swift: "#ff806d",
  "C#": "#a799ec",
  Other: "#abb1c0",
};
export default function Languages({
  languages,
  mode,
  personal,
  professional,
}: Props) {
  const { t } = useUI();
  const parts = languageMix({ mode, personal, professional, languages });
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
