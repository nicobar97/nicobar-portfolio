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
  const [data, setData] = useState<Snapshot | null>();
  const days = data?.days ?? [];
  const [mode, setMode] = useState<(typeof modes)[number]>("Combined");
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
    <section id="activity">
      <div className="row">
        <h2 aria-label="GitHub activity">
          <FaGithub aria-hidden="true" />
          <span>GitHub activity</span>
        </h2>
        {!!days.length && (
          <SegmentedControl
            label="Contribution source"
            options={modes}
            value={mode}
            onChange={setMode}
          />
        )}
      </div>
      {!!days.length && (
        <>
          <p key={mode} aria-live="polite">
            {days.reduce((sum, d) => sum + d[mode], 0).toLocaleString("en-US")}{" "}
            contributions in the last year
          </p>
          <ContributionGrid days={days} mode={mode} />
        </>
      )}
      {data === null && (
        <div role="status">Activity is temporarily unavailable.</div>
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
          View GitHub profile <ArrowUpRight />
        </a>
      </div>
    </section>
  );
}
