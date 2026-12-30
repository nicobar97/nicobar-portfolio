import Breakdown from "./Breakdown";
import type { useActivity } from "./useActivity";
import { useUI } from "../../shared/i18n";
type Props = Pick<
  ReturnType<typeof useActivity>,
  "mode" | "stats" | "split"
> & { personalAsOf?: string; counts: number[] | null };
export default function Overview({ mode, stats, split, counts, personalAsOf }: Props) {
  const { t, language } = useUI();
  const { active, longest, peak } = stats;
  return (
    <section className="overview" aria-label={t("Activity overview")}>
      <div className="overviewBody">
        <div>
          <h3>{t("Activity overview")}</h3>
          <dl key={mode}>
            {" "}
            {[
              [t("Active days"), active],
              [
                t("Longest streak"),
                t(longest === 1 ? "% day" : "% days", String(longest)),
              ],
              [t("Most in a day"), peak],
            ].map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <figure>
          <Breakdown target={split} counts={counts} />
          <figcaption key={mode}>
            {!split.some(Boolean)
              ? t("Breakdown unavailable")
              : mode === "Professional"
                ? t("Professional · GitHub")
                : mode === "Personal"
                  ? personalAsOf
                    ? t(
                        "Personal · known types %",
                        new Date(personalAsOf).toLocaleDateString(language, {
                          timeZone: "UTC",
                        }),
                      )
                    : t("Personal · known types only")
                  : t("Combined · estimated from known types")}
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
