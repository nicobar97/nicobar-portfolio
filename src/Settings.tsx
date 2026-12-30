import { useLayoutEffect, useRef, useState } from "react";
import { Settings2, X, Monitor, Sun, Moon, Eclipse } from "lucide-react";
const icons = { System: Monitor, Light: Sun, Dim: Eclipse, Dark: Moon };
const options = {
  Appearance: ["System", "Light", "Dim", "Dark"],
  Wallpaper: ["Twilight", "Aurora", "Midnight"],
  Accent: ["Violet", "Ocean", "Rose"],
  Terminal: ["Dusk", "Amber", "Matrix"],
};
const defaults = {
  Appearance: "System",
  Wallpaper: "Twilight",
  Accent: "Violet",
  Terminal: "Dusk",
};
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
export default function Settings() {
  const dialog = useRef<HTMLDialogElement>(null);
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
        aria-label="Settings"
        id="settings"
        title="Settings"
        onClick={() => dialog.current?.showModal()}
      >
        <Settings2 size={19} />
      </button>
      <dialog aria-label="Settings" ref={dialog} className="spot settings">
        <div className="row">
          <h2>Settings</h2>
          <button
            aria-label="Close settings"
            onClick={() => dialog.current?.close()}
          >
            <X size={20} />
          </button>
        </div>
        {(Object.keys(options) as (keyof typeof defaults)[]).map((group) => (
          <fieldset
            key={group}
            className={group === "Appearance" ? "appearance" : undefined}
          >
            <legend>{group}</legend>
            {options[group].map((value) => {
              const Icon =
                group === "Appearance"
                  ? icons[value as keyof typeof icons]
                  : null;
              return (
                <button
                  key={value}
                  aria-pressed={prefs[group] === value}
                  onClick={() => set({ ...prefs, [group]: value })}
                >
                  {Icon && <Icon size={18} aria-hidden="true" />}
                  {value}
                </button>
              );
            })}
          </fieldset>
        ))}
        <button onClick={() => set(defaults)}>Reset defaults</button>
      </dialog>
    </>
  );
}
