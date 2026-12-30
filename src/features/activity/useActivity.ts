import { useNavigate } from "react-router-dom";
import { useAppPath } from "../../shared/destination";
import { statistics, breakdown } from "./metrics";
import { useEffect, useState, useMemo } from "react";
import { loadActivity, type Snapshot } from "./calendar";
export const modes = ["Professional", "Combined", "Personal"] as const;
export function useActivity() {
  const [data, setData] = useState<Snapshot | null>();
  const days = useMemo(() => data?.days ?? [], [data]);
  const path = useAppPath("activity");
  const navigate = useNavigate();
  const mode =
    modes.find((m) => path === "/activity/" + m.toLowerCase()) ?? "Combined";
  function setMode(next: (typeof modes)[number]) {
    if (next !== mode)
      navigate(
        next === "Combined" ? "/activity" : "/activity/" + next.toLowerCase(),
      );
  }
  const stats = useMemo(() => statistics(days, mode), [days, mode]);
  const split = useMemo(
    () =>
      breakdown(mode, stats.work, data?.personal ?? null, data?.work ?? null),
    [mode, stats.work, data],
  );
  useEffect(() => {
    const controller = new AbortController();
    const hour = 60 * 60 * 1000;
    let lastAttempt = 0;
    async function refresh() {
      if (lastAttempt && Date.now() - lastAttempt < hour) return;
      lastAttempt = Date.now();
      try {
        const value = await loadActivity(
          AbortSignal.any([controller.signal, AbortSignal.timeout(9000)]),
        );
        if (!controller.signal.aborted) setData(value);
      } catch {
        if (!controller.signal.aborted) setData((previous) => previous ?? null);
      }
    }
    function checkVisible() {
      if (!document.hidden) void refresh();
    }
    void refresh();
    const interval = window.setInterval(checkVisible, 60_000);
    document.addEventListener("visibilitychange", checkVisible);
    return () => {
      controller.abort();
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", checkVisible);
    };
  }, []);
  return { data, days, mode, setMode, stats, split };
}
