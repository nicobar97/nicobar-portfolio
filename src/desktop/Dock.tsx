import { useUI } from "../shared/i18n";
import { useEffect, useState, type CSSProperties } from "react";
import { apps, warmFiles, type AppId } from "./apps";

type Props = {
  active?: AppId;
  running: AppId[];
  onSelect: (id: AppId) => void;
};

export default function Dock({ active, running, onSelect }: Props) {
  const { t } = useUI();
  const [hover, setHover] = useState<AppId>();
  useEffect(() => {
    if (typeof window.requestIdleCallback === "function") {
      const idle = window.requestIdleCallback(warmFiles, { timeout: 1200 });
      return () => window.cancelIdleCallback(idle);
    }
    const timer = window.setTimeout(warmFiles, 600);
    return () => window.clearTimeout(timer);
  }, []);
  const index = apps.findIndex((app) => app.id === (hover ?? active));
  return (
    <nav
      aria-label={t("Applications")}
      onPointerLeave={() => setHover(undefined)}
      onBlur={() => setHover(undefined)}
    >
      <div
        className="dock-track"
        style={{ "--count": apps.length } as CSSProperties}
      >
        <div
          className="lens"
          onTransitionRun={(event) => {
            if (
              event.propertyName !== "translate" ||
              matchMedia("(prefers-reduced-motion: reduce)").matches
            )
              return;
            event.currentTarget.animate(
              [
                { transform: "scale(1)" },
                { transform: "scale(1.23,.91)", offset: 0.27 },
                { transform: "scale(.97,1.03)", offset: 0.8 },
                { transform: "scale(1)" },
              ],
              { duration: 460, easing: "ease-out" },
            );
          }}
          aria-hidden="true"
          style={{
            color: apps[index]?.color,
            translate: Math.max(index, 0) * 100 + "% 0",
            opacity: index < 0 ? 0 : 1,
          }}
        />
        {apps.map(({ id, name, Icon, color }) => (
          <button
            key={id}
            data-app-id={id}
            aria-label={t(name)}
            aria-pressed={active === id}
            className={running.includes(id) ? "running" : ""}
            onPointerEnter={(e) => {
              if (id === "files") warmFiles();
              if (e.pointerType === "mouse") setHover(id);
            }}
            onFocus={(e) => {
              if (e.target.matches(":focus-visible")) setHover(id);
            }}
            onClick={() => onSelect(id)}
          >
            <span style={{ color }} id={"dock-" + id}>
              <Icon aria-hidden="true" strokeWidth={1.75} />
            </span>
            {t(name)}
          </button>
        ))}
      </div>
    </nav>
  );
}
