import { useUI } from "../../shared/i18n";
import { useEffect, useRef, useState } from "react";
export default function Breakdown({ target }: { target: number[] }) {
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
