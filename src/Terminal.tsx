import { gameKeys, type Game } from "./games";
import { lazy } from "react";
import { useRef, useState, useEffect, useLayoutEffect } from "react";
import { ArrowUp, Trash2 } from "lucide-react";
import { projects, socials, guestbook } from "./profile";
import type { AppId } from "./apps";
const Arcade = lazy(() => import("./Arcade"));

import { execute, complete, home, prompt, type Result } from "./shell";
type Entry = { cmd: string; dir: string; result: Result };
function Output({ result }: { result: Result }) {
  switch (result.view) {
    case "guestbook":
      return (
        <a href={guestbook} target="_blank" rel="noopener noreferrer">
          Read the guestbook or leave a public reply on GitHub ↗
        </a>
      );
    case "projects":
      return (
        <>
          <p>Deep dives · projects redline | fuda | atlas | kotoba</p>
          {projects.map(({ name, description, url }) => (
            <div key={name}>
              <a href={url}>{name} ↗</a> — {description}
            </div>
          ))}
          <a href={socials.GitHub + "?tab=repositories"}>All repositories ↗</a>
        </>
      );
    case "contact":
      return (
        <div className="links">
          {Object.entries(socials).map(([name, url]) => (
            <a key={name} href={url}>
              {name} ↗
            </a>
          ))}
        </div>
      );
    default:
      return result.link ? (
        <>
          {result.text}
          <div>
            <a href={result.link} target="_blank" rel="noopener noreferrer">
              Visit project ↗
            </a>
          </div>
        </>
      ) : (
        result.text
      );
  }
}
export default function Terminal({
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
  const [playing, setPlaying] = useState<"arcade" | Game | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (active && !playing) input.current?.focus({ preventScroll: true });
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
      const hash = "#/" + result.developerApp;
      if (location.hash === hash)
        window.dispatchEvent(new HashChangeEvent("hashchange"));
      else location.hash = hash;
    } else if (result.view === "activity") open("activity");
    else input.current?.focus({ preventScroll: true });
  }
  return (
    <section className="terminal" aria-label="Interactive terminal">
      {playing ? (
        <Arcade
          direct={playing}
          exit={() => {
            setPlaying(null);
          }}
        />
      ) : (
        <>
          <div
            className="log"
            ref={log}
            role="log"
            tabIndex={0}
            onClick={(e) => {
              if (e.target === e.currentTarget) input.current?.focus();
            }}
          >
            {!entries.length && (
              <>
                <div>
                  <strong>❯</strong> welcome
                </div>
                <p>
                  Hi, I’m Nicolò. Type <strong>help</strong> to explore.
                </p>
              </>
            )}
            {entries.map(({ cmd, dir, result }, i) => (
              <div className="entry" key={i}>
                <div>
                  <strong>{prompt(dir)} ❯</strong> {cmd}
                </div>
                <Output result={result} />
              </div>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              run(value);
            }}
          >
            <label htmlFor="command">{prompt(cwd)} ❯</label>
            <input
              id="command"
              aria-label="Terminal command"
              placeholder="Type a command…"
              ref={input}
              value={value}
              autoCapitalize="off"
              autoComplete="off"
              spellCheck={false}
              maxLength={100}
              onChange={(e) => {
                setValue(e.target.value);
                setCursor(0);
              }}
              onKeyDown={(e) => {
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
                    Math.min(
                      history.length,
                      cursor + (e.key === "ArrowUp" ? 1 : -1),
                    ),
                  );
                  setCursor(next);
                  setValue(history[history.length - next] ?? "");
                }
                if (e.key === "Escape") setValue("");
              }}
            />
            <button aria-label="Run command">
              <ArrowUp />
            </button>
          </form>
          <div className="shortcuts">
            {["help", "about", "projects", "contact"].map((cmd) => (
              <button key={cmd} onClick={() => run(cmd)}>
                {cmd}
              </button>
            ))}
            <button aria-label="Clear terminal" onClick={() => run("clear")}>
              <Trash2 size={15} />
            </button>
          </div>
        </>
      )}
    </section>
  );
}
