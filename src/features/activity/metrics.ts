import type { Days } from "./calendar";
type Mode = Exclude<keyof Days[number], "date">;
export function statistics(days: Days, mode: Mode) {
  let active = 0,
    streak = 0,
    longest = 0,
    peak = 0;
  let work = 0,
    personal = 0,
    total = 0;
  for (const day of days) {
    const count = day[mode];
    total += count;
    personal += day.Personal;
    work += day.Professional;
    if (count) active++;
    streak = count ? streak + 1 : 0;
    longest = Math.max(longest, streak);
    peak = Math.max(peak, count);
  }
  return { active, longest, peak, work, personal, total };
}
export function breakdown(
  mode: Mode,
  work: number,
  personal: number[] | null,
  professional: number[] | null,
) {
  const counts =
    mode === "Personal"
      ? personal
      : mode === "Professional"
        ? professional
        : professional && personal
          ? professional.map((v, i) => (work * v) / 100 + personal[i])
          : null;
  const total = counts?.reduce((a, b) => a + b, 0);
  return counts && total ? counts.map((v) => (100 * v) / total) : [0, 0, 0, 0];
}
