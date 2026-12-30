import { useUI } from "../../shared/i18n";
import { memo, useState, type PointerEvent } from "react";
import type { Days } from "./calendar";

const dateOptions: Intl.DateTimeFormatOptions = {
  weekday: "short",
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
};
function ContributionGrid({
  days,
  mode,
}: {
  days: Days;
  mode: Exclude<keyof Days[number], "date">;
}) {
  const { language, t } = useUI();
  const last = days.length - 1;
  const [index, select] = useState(last);
  const [visible, show] = useState(false);
  const day = days[index];
  const label = new Date(day.date).toLocaleDateString(language, dateOptions);
  const count = t(
    day[mode] === 1 ? "% contribution" : "% contributions",
    String(day[mode]),
  );
  const detail =
    mode === "Combined"
      ? t("% professional", String(day.Professional)) +
        " · " +
        t("% personal", String(day.Personal))
      : t(mode);
  const columns = Math.ceil(days.length / 7);
  function inspect(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const column = Math.floor(
      ((event.clientX - rect.left) * columns) / rect.width,
    );
    const row = Math.floor(((event.clientY - rect.top) * 7) / rect.height);
    const cell = (event.target as HTMLElement).dataset.index;
    const next = cell === undefined ? column * 7 + row : Number(cell);
    if (row < 0 || row > 6 || next < 0 || next > last) {
      show(false);
      return;
    }
    select(next);
    show(true);
  }
  return (
    <div
      className="grid"
      role="slider"
      aria-label={t("Daily contributions")}
      tabIndex={0}
      aria-valuemin={0}
      aria-valuemax={last}
      aria-valuenow={index}
      aria-valuetext={[label, count, detail].join(", ")}
      onFocus={() => show(true)}
      onBlur={() => show(false)}
      onPointerDown={(e) => {
        e.currentTarget.focus({ preventScroll: true });
        inspect(e);
      }}
      onPointerMove={inspect}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") show(false);
      }}
      onPointerCancel={() => show(false)}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          show(false);
          return;
        }
        const targets: Record<string, number> = {
          ArrowDown: index + 1,
          ArrowUp: index - 1,
          ArrowLeft: index - 7,
          ArrowRight: index + 7,
          Home: 0,
          End: last,
        };
        if (!(e.key in targets)) return;
        e.preventDefault();
        select(Math.max(0, Math.min(last, targets[e.key])));
        show(true);
      }}
    >
      {days.map((d, i) => (
        <b
          data-index={i}
          data-professional={d.Professional > 0 || undefined}
          data-personal={d.Personal > 0 || undefined}
          key={d.date}
          className={visible && index === i ? "inspected" : undefined}
          style={{
            opacity: d[mode] === 0 ? 0.08 : Math.min(1, 0.27 + d[mode] / 20),
          }}
        />
      ))}
      {visible && (
        <span
          className="contributionTip"
          aria-hidden="true"
          style={{
            left:
              "clamp(min(103px, 50%), " +
              ((Math.floor(index / 7) + 0.5) * 100) / columns +
              "%, max(50%, 100% - 103px))",
            bottom: 100 - ((index % 7) * 100) / 7 + "%",
          }}
        >
          <time dateTime={day.date}>{label}</time>
          <span>{count}</span>
          <small>{detail}</small>
        </span>
      )}
    </div>
  );
}

export default memo(ContributionGrid);
