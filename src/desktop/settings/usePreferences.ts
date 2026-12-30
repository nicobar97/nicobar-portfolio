import { useLayoutEffect, useState } from "react";
// Store the physical transparency so existing preferences keep their meaning.
export const transparency = { min: 30, max: 90, step: 6 } as const;
export function transparencyLabel(value: number) {
  const index = (value - transparency.min) / transparency.step;
  return Math.max(1, index * 10) + "%";
}

export const defaults = {
  Appearance: "System",
  Transparency: 60,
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
    const { min, max, step } = transparency;
    const value = prefs.Transparency;
    prefs.Transparency = Number.isFinite(value) && value >= 0 && value <= max
      ? min + Math.max(0, Math.round((value - min) / step)) * step
      : defaults.Transparency;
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
