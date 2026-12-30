import { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  usePreferences,
  defaults,
  transparency,
  transparencyLabel,
} from "./usePreferences";
import { Settings as Gear, X, Monitor, Sun, Moon, Eclipse } from "lucide-react";
import { useUI, languages, type Language } from "../../shared/i18n";
const icons = { System: Monitor, Light: Sun, Dim: Eclipse, Dark: Moon };
const options = {
  Appearance: ["System", "Light", "Dim", "Dark"],
  Wallpaper: ["Twilight", "Aurora", "Midnight"],
  Accent: ["Violet", "Ocean", "Rose"],
  Terminal: ["Dusk", "Amber", "Matrix"],
} as const;
const codes = Object.keys(languages) as Language[];
export default function Settings({
  setLanguage,
}: {
  setLanguage: (language: Language) => void;
}) {
  const { language, t } = useUI();

  const [prefs, set] = usePreferences();
  const panel = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const showing = location.pathname === "/settings";
  useEffect(() => {
    if (showing) panel.current?.showPopover();
    else panel.current?.hidePopover();
  }, [showing]);
  return (
    <>
      <button
        aria-label={t("Settings")}
        id="settings"
        title={t("Settings")}
        popoverTarget="control-center"
      >
        <Gear size={18} aria-hidden="true" />
      </button>
      <div
        ref={panel}
        onToggle={(event) => {
          if (event.newState === "open" && !showing)
            navigate("/settings", { state: { from: location.pathname } });
          else if (event.newState === "closed" && showing)
            navigate(location.state?.from ?? "/", {
              replace: true,
              state: { desktop: true },
            });
        }}
        popover="auto"
        id="control-center"
        role="dialog"
        aria-label={t("Settings")}
        className="panel settings"
      >
        <div className="row">
          <h2>{t("Settings")}</h2>
          <button
            aria-label={t("Close settings")}
            popoverTarget="control-center"
            popoverTargetAction="hide"
          >
            <X size={16} />
          </button>
        </div>
        {(Object.keys(options) as (keyof typeof options)[]).map((group) => (
          <fieldset key={group} className={"pref-" + group.toLowerCase()}>
            <legend>{t(group)}</legend>
            {options[group].map((value) => {
              const Icon =
                group === "Appearance"
                  ? icons[value as keyof typeof icons]
                  : null;
              return (
                <button
                  key={value}
                  title={t(value)}
                  aria-label={t(value)}
                  aria-pressed={prefs[group] === value}
                  onClick={() => set({ ...prefs, [group]: value })}
                >
                  {Icon ? (
                    <Icon size={17} aria-hidden="true" />
                  ) : (
                    <span aria-hidden="true" className={"sample " + value}>
                      {group === "Terminal" && ">_"}
                    </span>
                  )}
                  {group !== "Accent" && group !== "Terminal" && t(value)}
                </button>
              );
            })}
          </fieldset>
        ))}
        <label className="transparency">
          {t("Window transparency")}
          <span aria-hidden="true">
            {transparencyLabel(prefs.Transparency)}
          </span>
          <input
            type="range"
            {...transparency}
            value={prefs.Transparency}
            aria-valuetext={transparencyLabel(prefs.Transparency)}
            onChange={(event) =>
              set({ ...prefs, Transparency: event.currentTarget.valueAsNumber })
            }
          />
        </label>
        <fieldset>
          <legend>{t("Language")}</legend>
          {codes.map((code) => (
            <button
              key={code}
              lang={code}
              aria-pressed={language === code}
              onClick={() => setLanguage(code)}
            >
              {languages[code]}
            </button>
          ))}
        </fieldset>
        <button
          className="reset"
          onClick={() => {
            set(defaults);
            setLanguage("en");
          }}
        >
          {t("Reset defaults")}
        </button>
      </div>
    </>
  );
}
