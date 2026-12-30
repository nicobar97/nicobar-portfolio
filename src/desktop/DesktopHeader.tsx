import { useUI } from "../shared/i18n";
import { useState, useEffect } from "react";
import { Clock3 } from "lucide-react";
import Wallpaper from "./wallpaper/Wallpaper";
export default function DesktopHeader({
  children,
}: {
  children: React.ReactNode;
}) {
  const { language, t } = useUI();
  const [now, setNow] = useState(() => new Date());
  const [preview, setPreview] = useState<number | null>(null);
  useEffect(() => {
    const sync = () => setNow(new Date());
    const timer = setInterval(sync, 10000);
    document.addEventListener("visibilitychange", sync);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);
  const minute = preview ?? now.getHours() * 60 + now.getMinutes();
  const time = [Math.floor(minute / 60), minute % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
  const label = t("Wallpaper time");
  return (
    <>
      <Wallpaper minute={minute} preview={preview !== null} />
      <header>
        {children}
        <button
          className="clockButton"
          title={label}
          aria-label={label}
          popoverTarget="time-preview"
        >
          <Clock3 size={16} />
          <time>
            {now.toLocaleString(language === "en" ? "en-GB" : language, {
              weekday: "short",
              day: "numeric",
              month: "short",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </time>
        </button>
        <div
          id="time-preview"
          className="panel timePreview"
          popover="auto"
          role="dialog"
          aria-label={label}
          onToggle={(event) => {
            if (event.newState === "closed") setPreview(null);
            else event.currentTarget.querySelector("input")?.focus();
          }}
        >
          <div className="row">
            <label htmlFor="wall-minute">{label}</label>
            <strong>{time}</strong>
          </div>
          <input
            id="wall-minute"
            type="range"
            min="0"
            max="1439"
            value={minute}
            aria-valuetext={time}
            onChange={(event) => setPreview(event.target.valueAsNumber)}
          />
          <div className="row" aria-hidden="true">
            <span>00</span>
            <span>06</span>
            <span>12</span>
            <span>18</span>
            <span>24</span>
          </div>
          <button popoverTarget="time-preview" popoverTargetAction="hide">
            {t("Back to local time")}
          </button>
        </div>
      </header>
    </>
  );
}
