import { FaJava } from "react-icons/fa6";
import Languages from "./Languages";
import { FaGithub } from "react-icons/fa6";
import SegmentedControl from "./SegmentedControl";
import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";

import { accounts, combine } from "./calendar";
const modes = ["Professional", "Combined", "Personal"] as const;
export default function Activity() {
  const [days, setDays] = useState<Awaited<ReturnType<typeof combine>>>([]);
  const [mode, setMode] = useState<(typeof modes)[number]>("Combined");
  useEffect(() => {
    const controller = new AbortController();
    combine(AbortSignal.any([controller.signal, AbortSignal.timeout(9000)]))
      .then(setDays)
      .catch(() => {
        /* Keep profile links available offline. */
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
          <div className="grid">
            {days.map((day) => (
              <b
                key={day.date}
                title={day.date + " · " + day[mode] + " contributions"}
                style={{
                  opacity:
                    day[mode] === 0 ? 0.08 : Math.min(1, 0.27 + day[mode] / 20),
                }}
              />
            ))}
          </div>
        </>
      )}
      <div className="activityStats" data-mode={mode}>
        {days.length > 0 && (
          <div className="workLanguage">
            <FaJava size={19} />
            Java ·{" "}
            {days
              .reduce((sum, d) => sum + d.Professional, 0)
              .toLocaleString("en-US")}{" "}
            professional contributions
          </div>
        )}
        <Languages />
      </div>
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
