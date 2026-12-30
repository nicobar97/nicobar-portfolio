import { WindowContent } from "./WindowContent";
import { destination } from "./destination";
import { useEffectEvent } from "react";
import { useUI } from "./i18n";
import { LanguageContext, type Language } from "./i18n";
import Settings from "./Settings";
import Spotlight from "./Spotlight";
import { edges, useWindowBounds } from "./useWindowBounds";
import Dock from "./Dock";
import { useEffect, useRef, useState } from "react";
import { Command, Minus, Maximize2, X, LayoutGrid, Clock3 } from "lucide-react";
import { apps, type AppId } from "./apps";
import { flushSync } from "react-dom";
import Wallpaper from "./Wallpaper";

function DesktopHeader({ children }: { children: React.ReactNode }) {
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
type App = (typeof apps)[number];
type Props = {
  app: App;
  active: boolean;
  layer: number;
  open: (id: AppId) => void;
  close: () => void;
  minimize: () => void;
};
function WindowFrame({
  app: { id, name: label, View },
  active,
  layer,
  open,
  close,
  minimize,
}: Props) {
  const { t } = useUI();
  const name = t(label);
  const [full, maximize] = useState(false);
  const { bind, style, positioned } = useWindowBounds();
  const frame = useRef<HTMLElement>(null);
  function resize() {
    const node = frame.current!;
    const before = node.getBoundingClientRect();
    flushSync(() => maximize(!full));
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const after = node.getBoundingClientRect();
    node.animate(
      [
        {
          translate:
            before.x +
            before.width / 2 -
            after.x -
            after.width / 2 +
            "px " +
            (before.y + before.height / 2 - after.y - after.height / 2) +
            "px",
          scale:
            before.width / after.width + " " + before.height / after.height,
        },
        { translate: "0px 0px", scale: "1" },
      ],
      { duration: 310, easing: "cubic-bezier(.2,.8,.2,1)" },
    );
  }
  return (
    <article
      ref={frame}
      tabIndex={-1}
      data-app={id}
      aria-label={name}
      hidden={layer === 0}
      className={
        "window " +
        id +
        (active ? " active" : "") +
        (full ? " full" : positioned ? " positioned" : "")
      }
      style={{ ...style, zIndex: layer }}
      onPointerDown={() => open(id)}
      onFocus={() => open(id)}
    >
      <div
        className="title"
        onDoubleClick={(e) => {
          if (e.target === e.currentTarget) resize();
        }}
        {...(!full && bind("move"))}
      >
        <div className="controls">
          <button aria-label={t("Close %", name)} onClick={close}>
            <X />
          </button>
          <button aria-label={t("Minimize %", name)} onClick={minimize}>
            <Minus />
          </button>
          <button
            aria-label={t(full ? "Restore %" : "Maximize %", name)}
            onClick={resize}
          >
            <Maximize2 />
          </button>
        </div>
        {name}
      </div>
      <div
        className="content"
        lang={id === "terminal" || id === "about" ? "en" : undefined}
      >
        <WindowContent name={name}>
          <View active={active} open={open} close={close} />
        </WindowContent>
      </div>
      {!full &&
        edges.map((edge) => (
          <div
            key={edge}
            aria-hidden="true"
            className={"handle " + edge}
            {...bind(edge)}
          />
        ))}
    </article>
  );
}
export default function App() {
  const [language, setLanguage] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem("nicobar.language");
      if (saved === "it" || saved === "ja") return saved;
    } catch {
      /* Storage may be disabled. */
    }
    return "en";
  });
  useEffect(() => {
    document.documentElement.lang = language;
    try {
      localStorage.setItem("nicobar.language", language);
    } catch {
      /* Session only. */
    }
  }, [language]);
  return (
    <LanguageContext value={language}>
      <Desktop setLanguage={setLanguage} />
    </LanguageContext>
  );
}

function Desktop({
  setLanguage,
}: {
  setLanguage: (language: Language) => void;
}) {
  const { t } = useUI();
  const [running, setRunning] = useState<AppId[]>(initialWindows);
  const [visible, setVisible] = useState<AppId[]>(initialWindows);
  const [snapshot, remember] = useState<AppId[]>([]);
  const active = visible.at(-1);
  const desktopLabel = t(snapshot.length ? "Restore windows" : "Show desktop");
  const exits = useRef(new Map<AppId, Animation>());
  function dismiss(id: AppId, close = false) {
    const node = document.querySelector<HTMLElement>('[data-app="' + id + '"]');
    const icon = document.getElementById("dock-" + id);
    const finish = () => {
      exits.current.delete(id);
      const remaining = document.querySelector<HTMLElement>(
        'main > :is(.about,.activity):not([hidden],.full,.positioned,[data-app="' +
          id +
          '"])',
      );
      const restoreFocus = node?.contains(document.activeElement);
      const before = remaining?.getBoundingClientRect();
      flushSync(() => {
        minimize(id);
        if (close) setRunning((ids) => ids.filter((i) => i !== id));
      });
      if (restoreFocus) icon?.closest("button")?.focus({ preventScroll: true });
      if (
        !remaining ||
        !before?.width ||
        matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        return;
      const after = remaining.getBoundingClientRect();
      const dx = before.x - after.x,
        dy = before.y - after.y;
      if (after.width && (dx || dy))
        remaining.animate(
          [{ translate: dx + "px " + dy + "px" }, { translate: "0px 0px" }],
          { duration: 320, easing: "cubic-bezier(.22,1,.36,1)" },
        );
    };
    exits.current.get(id)?.cancel();
    if (
      !node ||
      !icon ||
      !node.offsetWidth ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return finish();
    const from = node.getBoundingClientRect(),
      to = icon.getBoundingClientRect();
    const target =
      to.x +
      to.width / 2 -
      from.x -
      from.width / 2 +
      "px " +
      (to.y - from.y - from.height / 2) +
      "px";
    const animation = node.animate(
      [
        { opacity: 1, scale: "1", translate: "0px 0px" },
        {
          opacity: 0,
          scale: close ? ".88" : ".11",
          translate: close ? "0px 14px" : target,
        },
      ],
      {
        fill: "forwards",
        duration: close ? 165 : 295,
        easing: "cubic-bezier(.55,0,.8,.35)",
      },
    );
    exits.current.set(id, animation);
    animation.onfinish = () => {
      if (exits.current.get(id) === animation) {
        finish();
        animation.cancel();
      }
    };
  }
  function toggleDesktop() {
    if (snapshot.length) {
      for (const id of snapshot) {
        exits.current.get(id)?.cancel();
        exits.current.delete(id);
      }
      setVisible(snapshot);
      remember([]);
      return;
    }
    const ids = visible.filter((id) => !exits.current.has(id));
    remember(ids);
    ids.forEach((id) => dismiss(id));
  }
  function open(id: AppId) {
    if (snapshot.length) remember([]);
    exits.current.get(id)?.cancel();
    exits.current.delete(id);
    setRunning((ids) => (ids.includes(id) ? ids : [...ids, id]));
    setVisible((ids) =>
      ids.at(-1) === id ? ids : [...ids.filter((i) => i !== id), id],
    );
  }
  function launch(id: AppId) {
    flushSync(() => open(id));
    const frame = document.querySelector<HTMLElement>(
      'article[data-app="' + id + '"]',
    );
    if (frame && !frame.contains(document.activeElement))
      frame.focus({ preventScroll: true });
  }
  const follow = useEffectEvent(() => {
    const target = destination();
    if (target) launch(target.app);
  });
  useEffect(() => {
    window.addEventListener("hashchange", follow);
    return () => window.removeEventListener("hashchange", follow);
  }, []);
  function toggleDockWindow(id: AppId) {
    if (active === id && !exits.current.has(id)) dismiss(id);
    else launch(id);
  }
  function minimize(id: AppId) {
    if (destination()?.app === id)
      history.replaceState(null, "", location.pathname + location.search);
    setVisible((ids) => ids.filter((i) => i !== id));
  }
  return (
    <>
      <DesktopHeader>
        <button className="brand" onClick={() => launch("about")}>
          <Command size={19} />
          nicobar.dev
        </button>
        <Spotlight
          open={launch}
          run={(command) => {
            flushSync(() => open("terminal"));
            window.dispatchEvent(
              new CustomEvent("portfolio-command", { detail: command }),
            );
          }}
        />
        <button
          className="desktop"
          aria-label={desktopLabel}
          title={desktopLabel}
          aria-pressed={snapshot.length > 0}
          disabled={!snapshot.length && !visible.length}
          onClick={toggleDesktop}
        >
          <LayoutGrid size={17} />
        </button>
        <Settings setLanguage={setLanguage} />
      </DesktopHeader>
      <main>
        {apps
          .filter((app) => running.includes(app.id))
          .map((app) => (
            <WindowFrame
              key={app.id}
              app={app}
              active={active === app.id}
              layer={visible.indexOf(app.id) + 1}
              open={open}
              minimize={() => dismiss(app.id)}
              close={() => dismiss(app.id, true)}
            />
          ))}
      </main>
      <Dock active={active} running={running} onSelect={toggleDockWindow} />
    </>
  );
}
function initialWindows(): AppId[] {
  const target = destination();
  const initial: AppId[] = matchMedia(
    "(max-width:700px) and (orientation:portrait) and (max-height:779px)",
  ).matches
    ? ["about"]
    : ["activity", "about"];
  return target ? [...initial, target.app] : initial;
}
