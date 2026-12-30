import { ChevronRight } from "lucide-react";
import type { combine } from "./calendar";
declare const __WORK_SPLIT__: number[] | null;
const labels = ["Code review", "Issues", "Pull requests", "Commits"];
function Breakdown({ values }: { values: number[] }) {
  const positions = [
    [150, 20],
    [227, 85],
    [150, 157],
    [73, 85],
  ];
  const points = values.map((v, i) => {
    const r = (48 * v) / Math.max(...values);
    return [150 + [0, r, 0, -r][i], 84 + [-r, 0, r, 0][i]];
  });
  return (
    <svg
      viewBox="0 0 300 170"
      role="img"
      aria-label={labels.map((l, i) => l + " " + values[i] + "%").join(", ")}
    >
      <g stroke="var(--accent)" strokeWidth="2">
        <path d="M150 31V137M97 84H203" />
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
              {values[i]}%
              <tspan x={positions[i][0]} dy="15">
                {label}
              </tspan>
            </>
          ) : (
            label + " " + values[i] + "%"
          )}
        </text>
      ))}
    </svg>
  );
}
type Days = Awaited<ReturnType<typeof combine>>;
export default function Overview({
  days,
  mode,
}: {
  days: Days;
  mode: Exclude<keyof Days[number], "date">;
}) {
  let active = 0,
    streak = 0,
    longest = 0,
    peak = 0;
  const week = Array<number>(7).fill(0);
  for (const day of days) {
    const count = day[mode];
    week[(new Date(day.date).getUTCDay() + 6) % 7] += count;
    if (count) active++;
    streak = count ? streak + 1 : 0;
    longest = Math.max(longest, streak);
    peak = Math.max(peak, count);
  }
  const split = mode === "Personal" ? null : __WORK_SPLIT__;
  return (
    <details className="overview">
      <summary>
        <ChevronRight size={16} />
        Activity overview
      </summary>
      <div className="overviewBody" key={mode}>
        <dl>
          {[
            ["Active days", active],
            ["Longest streak", longest + (longest === 1 ? " day" : " days")],
            ["Most in a day", peak],
          ].map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <figure>
          <figcaption>
            {split
              ? "Professional · contribution types"
              : mode + " · by weekday"}
          </figcaption>
          {split ? (
            <Breakdown values={split} />
          ) : (
            <div className="weekday">
              {week.map((n, i) => (
                <span key={i}>
                  {n}
                  <i style={{ height: (70 * n) / Math.max(1, ...week) }} />
                  {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"][i]}
                </span>
              ))}
            </div>
          )}
        </figure>
      </div>
    </details>
  );
}
