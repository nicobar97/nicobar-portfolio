import { useLayoutEffect, useState } from "react";
import {
  Settings as Gear,
  Check,
  X,
  Monitor,
  Sun,
  Moon,
  Eclipse,
} from "lucide-react";
import { useUI, languages, type Language } from "./i18n";
const icons = { System: Monitor, Light: Sun, Dim: Eclipse, Dark: Moon };
const options = {
  Appearance: ["System", "Light", "Dim", "Dark"],
  Wallpaper: ["Twilight", "Aurora", "Midnight"],
  Accent: ["Violet", "Ocean", "Rose"],
  Terminal: ["Dusk", "Amber", "Matrix"],
} as const;
const defaults = {
  Appearance: "System",
  Wallpaper: "Twilight",
  Accent: "Violet",
  Terminal: "Dusk",
};
const codes = Object.keys(languages) as Language[];
const short = { en: "EN", it: "IT", ja: "JPN" };
const key = "nicobar.preferences";
function read() {
  try {
    return {
      ...defaults,
      ...JSON.parse(localStorage.getItem(key) ?? "{}"),
    } as typeof defaults;
  } catch {
    return defaults;
  }
}
export default function Settings({
  setLanguage,
}: {
  setLanguage: (language: Language) => void;
}) {
  const { language, t } = useUI();

  const [prefs, set] = useState(read);
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.appearance = prefs.Appearance;
    root.dataset.wall = prefs.Wallpaper;
    root.dataset.accent = prefs.Accent;
    root.dataset.term = prefs.Terminal;
    try {
      localStorage.setItem(key, JSON.stringify(prefs));
    } catch {
      /* Session only in restricted browsers */
    }
  }, [prefs]);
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
        {(Object.keys(options) as (keyof typeof defaults)[]).map((group) => (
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
      <button
        className="languageButton"
        popoverTarget="language-list"
        aria-label={t("Language") + " · " + languages[language]}
        title={t("Language")}
      >
        {short[language]}
      </button>
      <div
        id="language-list"
        popover="auto"
        className="panel languageList"
        role="group"
        aria-label={t("Language")}
        onToggle={(event) => {
          if (event.newState === "open")
            event.currentTarget
              .querySelector<HTMLButtonElement>('[aria-pressed="true"]')
              ?.focus();
        }}
        onKeyDown={(event) => {
          const buttons = Array.from(
            event.currentTarget.querySelectorAll("button"),
          );
          const i = buttons.indexOf(
            document.activeElement as HTMLButtonElement,
          );
          const step =
            event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0;
          if (!step) return;
          event.preventDefault();
          buttons[(i + step + buttons.length) % buttons.length].focus();
        }}
      >
        {codes.map((code) => (
          <button
            key={code}
            lang={code}
            aria-pressed={language === code}
            popoverTarget="language-list"
            popoverTargetAction="hide"
            onClick={() => setLanguage(code)}
          >
            <Check size={15} aria-hidden="true" />
            {languages[code]}
            <small aria-hidden="true">{short[code]}</small>
          </button>
        ))}
      </div>
    </>
  );
}
