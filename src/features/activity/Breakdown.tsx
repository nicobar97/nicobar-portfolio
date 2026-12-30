import { useUI } from "../../shared/i18n";
import { useEffect, useRef, useState } from "react";
type Props = { target: number[]; counts: number[] | null };
export default function Breakdown({ target, counts }: Props) {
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

  // A radar polygon has no area when all activity falls on one axis.
  const only = target.findIndex((value) => value === 100);
  if (only >= 0) {
    const count = counts?.[only];
    const label = labels[only];
    return (
      <svg viewBox="0 0 300 170" role="img"
        aria-label={[count, label, "100%"].filter(Boolean).join(" ")}>
        <g fill="none" stroke="var(--accent)" strokeWidth="9">
          <circle cx="150" cy="85" r="72" opacity=".16" />
          <circle cx="150" cy="85" r="72" pathLength="100"
            strokeDasharray="100" strokeDashoffset={100 - values[only]}
            transform="rotate(-90 150 85)" />
        </g>
        <g fill="currentColor" textAnchor="middle">
          <text x="150" y="81" fontSize="30" fontWeight="700">
            {count ?? "100%"}
          </text>
          <text x="150" y="105" fontSize="15">{label}</text>
          {count && <text x="150" y="126" fontSize="13">100%</text>}
        </g>
      </svg>
    );
  }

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
