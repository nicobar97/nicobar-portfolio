import { useLayoutEffect, useState } from "react";
export const defaults = {
  Appearance: "System",
  Transparency: 50,
  Wallpaper: "Twilight",
  Accent: "Violet",
  Terminal: "Dusk",
};
const key = "nicobar.preferences";
function read() {
  try {
    const prefs = {
      ...defaults,
      ...JSON.parse(localStorage.getItem(key) ?? "{}"),
    } as typeof defaults;
    if (!Number.isFinite(prefs.Transparency) || prefs.Transparency < 0 || prefs.Transparency > 65)
      prefs.Transparency = defaults.Transparency;
    return prefs;
  } catch {
    return defaults;
  }
}
export function usePreferences() {
  const [prefs, set] = useState(read);
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.appearance = prefs.Appearance;
    root.dataset.wall = prefs.Wallpaper;
    root.dataset.accent = prefs.Accent;
    root.style.setProperty("--transparency", prefs.Transparency + "%");
    root.dataset.term = prefs.Terminal;
    try {
      localStorage.setItem(key, JSON.stringify(prefs));
    } catch {
      /* Session only in restricted browsers */
    }
  }, [prefs]);
  return [prefs, set] as const;
}
