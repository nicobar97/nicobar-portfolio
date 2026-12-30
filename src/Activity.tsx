import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";

import { accounts, combine } from "./calendar";
const modes = ["Professional", "Personal", "Combined"] as const;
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
        <h2>GitHub activity</h2>
        {!!days.length && (
          <div>
            {modes.map((m) => (
              <button
                key={m}
                aria-pressed={mode === m}
                onClick={() => setMode(m)}
              >
                {m}
              </button>
            ))}
          </div>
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
