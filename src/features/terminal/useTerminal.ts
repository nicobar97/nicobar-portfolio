import { useNavigate } from "react-router-dom";
import { gameRoutes, toolPath, useAppPath } from "../../shared/destination";
import { gameKeys, type Game } from "./games";
import { useRef, useState, useEffect, useLayoutEffect } from "react";
import type { AppId } from "../../desktop/apps";
import { complete } from "./commands";
import { home } from "./filesystem";
import { execute, type Result } from "./shell";
function desktopInput() {
  return matchMedia("(hover: hover) and (pointer: fine)").matches;
}

type Entry = { cmd: string; dir: string; result: Result };
export function useTerminal({
  active,
  open,
  close,
}: {
  active: boolean;
  open: (id: AppId) => void;
  close: () => void;
}) {
  const [history, setHistory] = useState<string[]>([]);
  const [cwd, setCwd] = useState(home);
  const [entries, write] = useState<Entry[]>([]);
  const [cursor, setCursor] = useState(0);
  const [value, setValue] = useState("");
  const path = useAppPath("terminal");
  const navigate = useNavigate();
  const [hiddenGame, setHiddenGame] = useState<Game | null>(null);
  const playing =
    gameRoutes.find((game) => path === "/terminal/" + game) ?? hiddenGame;
  function setPlaying(game: Game | "arcade" | null) {
    const routed = gameRoutes.find((id) => id === game);
    setHiddenGame(game && game !== "arcade" && !routed ? game : null);
    const url = routed ? "/terminal/" + routed : "/terminal";
    if (path !== url) navigate(url);
  }
  function exitGame() {
    setPlaying(playing === "lights" && fromArcade.current ? "arcade" : null);
  }
  const fromArcade = useRef(false);
  function chooseGame(game: Game | "arcade") {
    fromArcade.current = playing === "arcade";
    setPlaying(game);
  }
  const input = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (active && !playing && desktopInput())
      input.current?.focus({ preventScroll: true });
  }, [active, playing]);
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [entries, playing]);
  useEffect(() => {
    function command(event: Event) {
      setPlaying(null);
      run((event as CustomEvent<string>).detail);
    }
    window.addEventListener("portfolio-command", command);
    return () => window.removeEventListener("portfolio-command", command);
  });
  function run(raw: string) {
    const cmd = raw.trim();
    if (!cmd) return;
    const result = execute(cmd, cwd, history);
    setHistory([...history.slice(-99), cmd]);
    setValue("");
    setCursor(0);
    if (result.view === "exit") {
      close();
      return;
    }
    const game = gameKeys.find((k) => k === result.view);
    if (game || result.view === "arcade") {
      fromArcade.current = false;
      setPlaying(game ?? "arcade");
      return;
    }
    if (result.cwd) setCwd(result.cwd);
    write(
      result.view === "clear"
        ? []
        : [...entries.slice(-39), { cmd, dir: cwd, result }],
    );
    if (result.developerApp) {
      const url = toolPath(result.developerApp);
      if (url) navigate(url);
    } else if (result.view === "activity") open("activity");
    else if (desktopInput()) input.current?.focus({ preventScroll: true });
  }
  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Tab" && value && !e.shiftKey) {
      const next = complete(value, cwd);
      if (next !== value) {
        e.preventDefault();
        setValue(next);
      }
    }
    if (e.ctrlKey && e.key === "l") {
      e.preventDefault();
      write([]);
    }
    if (e.ctrlKey && e.key === "c") {
      setValue("");
      setCursor(0);
    }
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      const next = Math.max(
        0,
        Math.min(history.length, cursor + (e.key === "ArrowUp" ? 1 : -1)),
      );
      setCursor(next);
      setValue(history[history.length - next] ?? "");
    }
    if (e.key === "Escape") setValue("");
  }
  function edit(text: string) {
    setValue(text);
    setCursor(0);
  }
  return {
    input,
    log,
    cwd,
    value,
    entries,
    playing,
    run,
    onKeyDown,
    edit,
    chooseGame,
    exitGame,
  };
}
