import { useEffect, useRef, useState } from "react";
import { Settings2, X } from "lucide-react";
const options = {
  Wallpaper: ["Twilight", "Aurora", "Midnight"],
  Accent: ["Violet", "Ocean", "Rose"],
  Terminal: ["Dusk", "Amber", "Matrix"],
};
const defaults = { Wallpaper: "Twilight", Accent: "Violet", Terminal: "Dusk" };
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
  useEffect(() => {
    const root = document.documentElement;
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
          <fieldset key={group}>
            <legend>{group}</legend>
            {options[group].map((value) => (
              <button
                key={value}
                aria-pressed={prefs[group] === value}
                onClick={() => set({ ...prefs, [group]: value })}
              >
                {value}
              </button>
            ))}
          </fieldset>
        ))}
        <button onClick={() => set(defaults)}>Reset defaults</button>
      </dialog>
    </>
  );
}
