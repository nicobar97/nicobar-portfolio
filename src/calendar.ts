export const accounts = ["nicobar97", "nicolobartelucci-satispay"];
type Day = { date: string; count: number };

async function load(user: string, signal: AbortSignal): Promise<Day[]> {
  const response = await fetch(
    "https://github-contributions-api.jogruber.de/v4/" + user + "?y=last",
    { signal },
  );
  if (!response.ok) throw Error(response.statusText);
  const { contributions: days } = await response.json();
  if (
    !Array.isArray(days) ||
    days.length < 365 ||
    days.some(
      (d) => !Number.isInteger(d.count) || !/^\d{4}-\d{2}-\d{2}$/.test(d.date),
    )
  )
    throw Error("Invalid calendar");
  return days;
}
export async function combine(signal: AbortSignal) {
  const [personal, work] = await Promise.all(
    accounts.map((name) => load(name, signal)),
  );
  return personal.map(({ date, count }, i) => {
    if (work[i]?.date !== date) throw Error("Calendar mismatch");
    return {
      date,
      Personal: count,
      Professional: work[i].count,
      Combined: count + work[i].count,
    };
  });
}
