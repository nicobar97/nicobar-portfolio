import { statistics, breakdown } from "./metrics";
import { useEffect, useState, useMemo } from "react";
import { loadActivity, type Snapshot } from "./calendar";
export const modes = ["Professional", "Combined", "Personal"] as const;
export function useActivity() {
  const [data, setData] = useState<Snapshot | null>();
  const days = useMemo(() => data?.days ?? [], [data]);
  const [mode, setMode] = useState<(typeof modes)[number]>("Combined");
  const stats = useMemo(() => statistics(days, mode), [days, mode]);
  const split = useMemo(
    () =>
      breakdown(mode, stats.work, data?.personal ?? null, data?.work ?? null),
    [mode, stats.work, data],
  );
  useEffect(() => {
    const controller = new AbortController();
    loadActivity(
      AbortSignal.any([controller.signal, AbortSignal.timeout(9000)]),
    )
      .then((value) => {
        if (!controller.signal.aborted) setData(value);
      })
      .catch(() => {
        if (!controller.signal.aborted) setData(null);
      });
    return () => controller.abort();
  }, []);
  return { data, days, mode, setMode, stats, split };
}
