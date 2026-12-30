import { lazy } from "react";
import { ArrowUp, Trash2 } from "lucide-react";
import { prompt } from "./filesystem";
import { useTerminal } from "./useTerminal";
import { Output } from "./Output";
const Arcade = lazy(() => import("./arcade/Arcade"));
export default function Terminal(props: Parameters<typeof useTerminal>[0]) {
  const {
    input,
    log,
    cwd,
    value,
    entries,
    playing,
    chooseGame,
    run,
    onKeyDown,
    edit,
    exitGame,
  } = useTerminal(props);
  return (
    <section className="terminal" aria-label="Interactive terminal">
      {playing ? (
        <Arcade
          key={playing}
          game={playing}
          select={chooseGame}
          exit={exitGame}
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
              onChange={(e) => edit(e.target.value)}
              onKeyDown={onKeyDown}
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
