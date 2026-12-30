import LanguageMenu from "./settings/LanguageMenu";
import DesktopHeader from "./DesktopHeader";
import WindowFrame from "./WindowFrame";
import { useUI, type Language } from "../shared/i18n";
import Settings from "./settings/Settings";
import Spotlight from "./Spotlight";
import Dock from "./Dock";
import { Command, LayoutGrid } from "lucide-react";
import { apps } from "./apps";
import { flushSync } from "react-dom";
import { useWindows } from "./useWindows";
export default function Desktop({
  setLanguage,
}: {
  setLanguage: (language: Language) => void;
}) {
  const { t } = useUI();
  const {
    running,
    visible,
    snapshot,
    active,
    launch,
    open,
    dismiss,
    toggleDesktop,
    toggleDockWindow,
  } = useWindows();
  const desktopLabel = t(snapshot.length ? "Restore windows" : "Show desktop");
  return (
    <>
      <DesktopHeader>
        <button className="brand" onClick={() => launch("about")}>
          <Command size={19} />
          nicobar.dev
        </button>
        <LanguageMenu setLanguage={setLanguage} />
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
