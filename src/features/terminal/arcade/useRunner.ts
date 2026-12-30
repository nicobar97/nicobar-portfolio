import { useEffect, useRef, useState } from "react";
import { initial, directions, snake, dash } from "./engine";
export function useRunner({ game }: { game: "snake" | "dyno" }) {
  const isSnake = game === "snake";
  const state = useRef(initial());
  const [view, render] = useState(initial);
  const [running, start] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  function act(key: string) {
    const s = state.current;
    if (s.over) return;
    if (key === "p") {
      start((v) => !v);
      return;
    }
    if (isSnake) {
      const dir = directions[key];
      if (!dir || dir === -s.dir) return;
      s.next = dir;
    } else if (key === " " || key === "ArrowUp") {
      if (!s.y) s.velocity = 258;
    } else return;
    start(true);
  }
  useEffect(() => {
    panel.current?.focus({ preventScroll: true });
    const pause = () => start(false);
    window.addEventListener("blur", pause);
    document.addEventListener("visibilitychange", pause);
    return () => {
      window.removeEventListener("blur", pause);
      document.removeEventListener("visibilitychange", pause);
    };
  }, []);
  useEffect(() => {
    if (!running) return;
    let last = performance.now(),
      elapsed = 0,
      id = 0;
    function frame(time: number) {
      if (!panel.current?.closest("article.active:not([hidden])")) {
        start(false);
        return;
      }
      const s = state.current,
        dt = Math.min(50, time - last);
      last = time;
      elapsed += dt;
      const step = Math.max(90, 205 - s.score * 5);
      if (!isSnake || elapsed >= step) {
        if (isSnake) {
          snake(s);
          elapsed -= step;
        } else dash(s, dt / 1000);
        render({ ...s });
      }
      if (s.over) start(false);
      else id = requestAnimationFrame(frame);
    }
    id = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(id);
  }, [running, isSnake]);
  return { isSnake, view, running, panel, act };
}
