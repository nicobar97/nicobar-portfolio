import { useUI, languages, type Language } from "../../shared/i18n";
const codes = Object.keys(languages) as Language[];
const short = { en: "EN", it: "IT", ja: "JPN" };
import { Check } from "lucide-react";
export default function LanguageMenu({
  setLanguage,
}: {
  setLanguage: (language: Language) => void;
}) {
  const { language, t } = useUI();
  return (
    <>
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
