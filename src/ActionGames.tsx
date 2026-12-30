import { useEffect, useRef, useState } from "react";
import { games } from "./games";

const lines = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];
function won(board: string[], mark: string) {
  return lines.some((line) => line.every((i) => board[i] === mark));
}
export function TicTacToe() {
  const [board, set] = useState<string[]>(Array(9).fill(""));
  const result = won(board, "X")
    ? "You win!"
    : won(board, "O")
      ? "Computer wins"
      : board.every(Boolean)
        ? "Draw"
        : "";
  function play(i: number) {
    const next = board.slice();
    next[i] = "X";
    const options = [4, 0, 8, 2, 6, 1, 3, 5, 7].filter((n) => !next[n]);
    function finish(mark: string) {
      return options.find((n) =>
        won(
          next.map((v, j) => (j === n ? mark : v)),
          mark,
        ),
      );
    }
    const move = finish("O") ?? finish("X") ?? options[0];
    if (!won(next, "X") && move !== undefined) next[move] = "O";
    set(next);
  }
  return (
    <>
      <strong>Tic tac toe</strong>
      <p role="status">{result || "Your turn · X"}</p>
      <div className="crosses">
        {board.map((v, i) => (
          <button
            key={i}
            aria-label={"Square " + (i + 1) + " " + v}
            disabled={!!v || !!result}
            onClick={() => play(i)}
          >
            <span data-mark={v}>{v}</span>
          </button>
        ))}
      </div>
    </>
  );
}

const cols = 18,
  rows = 11;
const directions: Record<string, number> = {
  ArrowUp: -cols,
  ArrowDown: cols,
  ArrowLeft: -1,
  ArrowRight: 1,
};
function initial() {
  return {
    body: [95, 94, 93],
    food: 99,
    dir: 1,
    next: 1,
    x: 320,
    y: 0,
    velocity: 0,
    score: 0,
    over: false,
  };
}
type State = ReturnType<typeof initial>;
function snake(s: State) {
  s.dir = s.next;
  const head = s.body[0],
    n = head + s.dir;
  const eat = n === s.food;
  if (
    n < 0 ||
    n >= cols * rows ||
    Math.abs((n % cols) - (head % cols)) > 1 ||
    s.body.slice(0, -1).includes(n)
  ) {
    s.over = true;
    return;
  }
  s.body = [n, ...s.body];
  if (!eat) {
    s.body.pop();
    return;
  }
  s.score++;
  const free = Array.from({ length: cols * rows }, (_, i) => i).filter(
    (i) => !s.body.includes(i),
  );
  if (!free.length) {
    s.over = true;
    s.food = -1;
  } else s.food = free[Math.floor(Math.random() * free.length)];
}
function dash(s: State, dt: number) {
  s.x -= dt * Math.min(270, 150 + s.score * 7);
  s.y = Math.max(0, s.y + s.velocity * dt);
  s.velocity = s.y ? s.velocity - 650 * dt : 0;
  if (s.x < 62 && s.x + 15 > 39 && s.y < 18) s.over = true;
  if (s.x < -16) {
    s.x = 320 + Math.random() * 65;
    s.score++;
  }
}
export function Runner({ game }: { game: "snake" | "dyno" }) {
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
