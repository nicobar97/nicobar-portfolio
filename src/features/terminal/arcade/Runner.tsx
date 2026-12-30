import { games } from "../games";
import { cols, directions } from "./engine";
import { useRunner } from "./useRunner";
export function Runner({ game }: { game: "snake" | "dyno" }) {
  const { isSnake, view, running, panel, act } = useRunner({ game });
  return (
    <div
      className="runner"
      ref={panel}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === " " && e.target !== e.currentTarget) return;
        if (e.key in directions || e.key === " " || e.key === "p") {
          e.preventDefault();
          if (!e.repeat) act(e.key);
        }
      }}
    >
      <strong>
        {games[game]} · Score {view.score}
      </strong>
      <div role="status">
        {view.over
          ? view.food === -1
            ? "Board cleared!"
            : "Game over"
          : running
            ? "P to pause"
            : isSnake
              ? "Use the arrows to move"
              : "Space or tap to jump"}
      </div>
      {isSnake ? (
        <svg
          className="playfield"
          viewBox="0 0 180 110"
          aria-label="Snake board"
        >
          <defs>
            <pattern
              id="dots"
              width="10"
              height="10"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="5" cy="5" r=".65" fill="#ffffff38" />
            </pattern>
          </defs>
          <rect width="180" height="110" fill="url(#dots)" />
          {view.body.map((n, i) => (
            <rect
              key={n}
              x={(n % cols) * 10 + 0.5}
              y={Math.floor(n / cols) * 10 + 0.5}
              width="9"
              height="9"
              rx="2.5"
              fill={i ? "#55dbae" : "#d6ff96"}
            />
          ))}
          {view.food >= 0 && (
            <circle
              cx={(view.food % cols) * 10 + 5}
              cy={Math.floor(view.food / cols) * 10 + 5}
              r="4"
              fill="#ff827e"
            />
          )}
        </svg>
      ) : (
        <button
          className="playfield"
          aria-label="Jump"
          onClick={() => {
            panel.current?.focus();
            act(" ");
          }}
        >
          <svg viewBox="0 0 320 136">
            <circle cx="263" cy="32" r="18" fill="#ffcd88" />
            <path
              fill="#343459"
              d="M0 94L57 51l37 33 51-45 58 47 28-14 40 14 49-36v59H0Z"
            />
            <path
              fill="#484769"
              d="M0 101l70-24 48 10 54-19 87 27 61-20v35H0Z"
            />
            <path stroke="#bcead5" d="M0 110H320" />
            <g
              transform={"translate(35 " + (110 - view.y) + ")"}
              fill="#8df9c1"
            >
              <path d="M0-19l10 5 5-9 5-6h10l4 4v7H22v8l-5 5H8Z" />
              <circle cx="26" cy="-24" r="1.7" fill="#151530" />
              <path
                d={
                  view.y || view.x % 40 < 20
                    ? "M9-7v7h6v-3h-2v-4h5v4h5v-4Z"
                    : "M9-7v4h5v-4h3v7h6v-3h-2v-4Z"
                }
              />
            </g>
            <path
              transform={"translate(" + view.x + " 110)"}
              fill="#ff867f"
              d="M0 0V-12L6-20l9 5V0Z"
            />
          </svg>
        </button>
      )}
      {isSnake &&
        Object.entries(directions).map(([key], i) => (
          <button key={key} aria-label={key} onClick={() => act(key)}>
            {"↑↓←→"[i]}
          </button>
        ))}
      <button
        disabled={view.over}
        onClick={() => {
          panel.current?.focus();
          act("p");
        }}
      >
        {running ? "Pause" : "Start"}
      </button>
    </div>
  );
}
