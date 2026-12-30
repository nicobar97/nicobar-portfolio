import ActivitySkeleton from "./ActivitySkeleton";
import { useUI } from "./i18n";
import ContributionGrid from "./ContributionGrid";
import Overview from "./Overview";
import Languages from "./Languages";
import { FaGithub } from "react-icons/fa6";
import SegmentedControl from "./SegmentedControl";
import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";

import { accounts, loadActivity, type Snapshot } from "./calendar";
const modes = ["Professional", "Combined", "Personal"] as const;
export default function Activity() {
  const { t, language } = useUI();
  const [data, setData] = useState<Snapshot | null>();
  const days = data?.days ?? [];
  const [mode, setMode] = useState<(typeof modes)[number]>("Combined");
  const total = days.reduce((sum, d) => sum + d[mode], 0);
  useEffect(() => {
    const controller = new AbortController();
    loadActivity(
      AbortSignal.any([controller.signal, AbortSignal.timeout(9000)]),
    )
      .then((value) => {
        if (!controller.signal.aborted) setData(value);
      })
      .catch(() => {
        if (!controller.signal.aborted) setData(null);
      });
    return () => controller.abort();
  }, []);
  return (
    <section id="activity" aria-busy={data === undefined}>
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
          <ContributionGrid days={days} mode={mode} />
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
            personal={days.reduce((n, d) => n + d.Personal, 0)}
            professional={days.reduce((n, d) => n + d.Professional, 0)}
          />
          <Overview
            days={days}
            mode={mode}
            personalAsOf={data.personalAsOf}
            personal={data.personal}
            professional={data.work}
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
