import ActivitySkeleton from "./ActivitySkeleton";
import { useUI } from "../../shared/i18n";
import ContributionGrid from "./ContributionGrid";
import Overview from "./Overview";
import Languages from "./Languages";
import { FaGithub } from "react-icons/fa6";
import SegmentedControl from "../../shared/SegmentedControl";
import { modes, useActivity } from "./useActivity";
import { ArrowUpRight } from "lucide-react";

import { accounts } from "./calendar";

export default function Activity() {
  const { t, language } = useUI();
  const { data, days, mode, setMode, stats, split } = useActivity();
  const { total } = stats;
  return (
    <section id="activity" data-source={mode} aria-busy={data === undefined}>
      <div className="row">
        <h2 aria-label={t("GitHub activity")}>
          <FaGithub aria-hidden="true" />
          <span>{t("GitHub activity")}</span>
        </h2>
        {data !== null && (
          <SegmentedControl
            label={t("Contribution source")}
            options={modes}
            display={t}
            value={mode}
            onChange={setMode}
          />
        )}
      </div>
      {data === undefined && <ActivitySkeleton />}
      {!!days.length && (
        <>
          <p key={mode} aria-live="polite">
            {t(
              total === 1
                ? "% contribution in the last year"
                : "% contributions in the last year",
              total.toLocaleString(language),
            )}
          </p>
          <ContributionGrid key={days.at(-1)?.date} days={days} mode={mode} />
        </>
      )}
      {data === null && (
        <div role="status">{t("Activity is temporarily unavailable.")}</div>
      )}
      {data && (
        <>
          {" "}
          <Languages
            languages={data.languages}
            mode={mode}
            personal={stats.personal}
            professional={stats.work}
          />
          <Overview
            stats={stats}
            split={split}
            counts={mode === "Personal" ? data.personal : null}
            mode={mode}
            personalAsOf={data.personalAsOf}
          />{" "}
        </>
      )}
      <div className="profiles">
        <a
          href={
            "https://github.com/" + accounts[mode === "Professional" ? 1 : 0]
          }
        >
          {t("View GitHub profile")} <ArrowUpRight />
        </a>
      </div>
    </section>
  );
}
