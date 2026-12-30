import { useUI } from "./i18n";
import { useEffect, useRef, useState, useMemo } from "react";
import type { Days } from "./calendar";

function Breakdown({ target }: { target: number[] }) {
  const { t } = useUI();
  const labels = [
    t("Code review"),
    t("Issues"),
    t("Pull requests"),
    t("Commits"),
  ];
  const current = useRef([0, 0, 0, 0]);
  const [values, set] = useState([0, 0, 0, 0]);
  useEffect(() => {
    const start = performance.now(),
      from = current.current;
    const duration = matchMedia("(prefers-reduced-motion: reduce)").matches
      ? 0
      : 420;
    let frame = 0;
    function tick(time: number) {
      const progress = duration
        ? Math.min(1, Math.max(0, (time - start) / duration))
        : 1;
      current.current = target.map(
        (v, i) => v + (from[i] - v) * (1 - progress) ** 3,
      );
      set(current.current);
      if (progress < 1) frame = requestAnimationFrame(tick);
    }
    tick(start);
    return () => cancelAnimationFrame(frame);
  }, [target]);
  const percent = (n: number) =>
    target.some(Boolean) ? Math.round(n) + "%" : "—";

  const positions = [
    [150, 20],
    [227, 85],
    [150, 157],
    [73, 85],
  ];
  const points = values.map((v, i) => {
    const r = (48 * v) / Math.max(1, ...values);
    return [150 + [0, r, 0, -r][i], 84 + [-r, 0, r, 0][i]];
  });
  return (
    <svg
      viewBox="0 0 300 170"
      role="img"
      aria-label={labels.map((l, i) => l + " " + percent(target[i])).join(", ")}
    >
      <g stroke="var(--accent)" strokeWidth="2">
        <path strokeOpacity=".38" d="M150 31V137M97 84H203" />
        <polygon
          points={points.join(" ")}
          fill="var(--accent)"
          fillOpacity=".42"
        />
        {points.map(([x, y], i) => (
          <circle key={labels[i]} cx={x} cy={y} r="4" fill="white" />
        ))}
      </g>
      {labels.map((label, i) => (
        <text
          key={label}
          x={positions[i][0]}
          y={positions[i][1]}
          fill="currentColor"
          textAnchor="middle"
          fontSize="13"
        >
          {i === 1 || i === 3 ? (
            <>
              {percent(values[i])}
              <tspan x={positions[i][0]} dy="15">
                {label}
              </tspan>
            </>
          ) : (
            label + " " + percent(values[i])
          )}
        </text>
      ))}
    </svg>
  );
}

export default function Overview({
  days,
  mode,
  personal,
  professional,
  personalAsOf,
}: {
  days: Days;
  personalAsOf?: string;
  personal: number[] | null;
  professional: number[] | null;
  mode: Exclude<keyof Days[number], "date">;
}) {
  const { t, language } = useUI();
  let active = 0,
    streak = 0,
    longest = 0,
    peak = 0;
  let work = 0;
  for (const day of days) {
    const count = day[mode];
    work += day.Professional;
    if (count) active++;
    streak = count ? streak + 1 : 0;
    longest = Math.max(longest, streak);
    peak = Math.max(peak, count);
  }
  const split = useMemo(() => {
    const counts =
      mode === "Personal"
        ? personal
        : mode === "Professional"
          ? professional
          : professional && personal
            ? professional.map((v, i) => (work * v) / 100 + personal[i])
            : null;
    const total = counts?.reduce((a, b) => a + b, 0);
    return counts && total
      ? counts.map((v) => (100 * v) / total)
      : [0, 0, 0, 0];
  }, [mode, work, personal, professional]);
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
          <Breakdown target={split} />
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
