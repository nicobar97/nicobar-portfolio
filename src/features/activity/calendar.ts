import type { Snapshot } from "../../activityTypes";
export type { Snapshot, Days } from "../../activityTypes";
declare const __ACTIVITY_BACKUP__: Snapshot | null;
export const accounts = ["nicobar97", "nicolobartelucci-satispay"];
const key = "nicobar.activity.v1";
function valid(value: Snapshot) {
  return (
    Array.isArray(value?.days) &&
    value.days.length >= 365 &&
    value.days.every(
      (d) =>
        Number.isSafeInteger(d?.Combined) &&
        Number.isFinite(Date.parse(d.date)),
    ) &&
    Array.isArray(value.languages) &&
    (value.personal === null || Array.isArray(value.personal)) &&
    (value.work === null || Array.isArray(value.work))
  );
}
function recentBackup() {
  let saved: Snapshot | null = null;
  try {
    saved = JSON.parse(localStorage.getItem(key) ?? "null");
  } catch {
    // Storage may be disabled.
  }
  for (const candidate of [saved, __ACTIVITY_BACKUP__]) {
    if (!candidate || !valid(candidate)) continue;
    const date = candidate.days.at(-1)!.date;
    if (Date.now() - Date.parse(date) < 7 * 86400000) return candidate;
  }
  return null;
}
export async function loadActivity(signal: AbortSignal) {
  try {
    const response = await fetch("/api/github", { signal });
    if (!response.ok) throw Error("Unavailable");
    const data: Snapshot = await response.json();
    if (!valid(data)) throw Error("Invalid response");
    const backup = recentBackup();
    if (!data.personal && backup?.personal &&
        Date.now() - Date.parse(backup.personalAsOf ?? backup.days.at(-1)!.date) < 7 * 86400000) {
      data.personal = backup.personal;
      data.personalAsOf = backup.personalAsOf ?? backup.days.at(-1)?.date;
    }
    if (!data.languages.length && backup) data.languages = backup.languages;
    if (!data.work && backup) data.work = backup.work;
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch {
      /* Storage optional */
    }
    return data;
  } catch {
    const backup = recentBackup();
    if (backup) return backup;
    throw Error("No saved activity");
  }
}
