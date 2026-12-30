import { gameKeys, games, type Game } from "./games";
import { Runner, TicTacToe } from "./ActionGames";
import { useState } from "react";
import Lights from "./Lights";

function shuffle() {
  const cards = ["☀", "☾", "✦", "☁", "☂", "❄"];
  const deck = [...cards, ...cards];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}
function Pairs() {
  const [deck] = useState(shuffle);
  const [flipped, flip] = useState<number[]>([]);
  const [matched, match] = useState<number[]>([]);
  const [moves, count] = useState(0);
  function pick(i: number) {
    if (flipped.length !== 1) {
      flip([i]);
      return;
    }
    const first = flipped[0];
    count(moves + 1);
    if (deck[first] === deck[i]) {
      match([...matched, first, i]);
      flip([]);
    } else flip([first, i]);
  }
  return (
    <>
      <strong>Sky pairs · {moves} turns</strong>
      <p role="status">
        {matched.length === deck.length
          ? "All pairs found!"
          : "Match the twelve cards in as few turns as possible."}
      </p>
      <div className="pairs">
        {deck.map((value, i) => {
          const visible = matched.includes(i) || flipped.includes(i);
          return (
            <button
              key={i}
              aria-label={"Card " + (i + 1) + (visible ? " " + value : "")}
              disabled={
                matched.includes(i) ||
                (flipped.length === 1 && flipped.includes(i))
              }
              onClick={() => pick(i)}
            >
              <span key={String(visible)}>{visible ? value : "?"}</span>
            </button>
          );
        })}
      </div>
    </>
  );
}

// Generate targets by traversing the same operations available to the player.
function target() {
  let value = 1;
  for (let i = 0; i < 5; i++)
    value = Math.random() < 0.5 ? value * 2 : value + 3;
  return value;
}
function Relay() {
  const [goal] = useState(target);
  const [path, update] = useState([1]);
  const current = path.at(-1)!;
  const won = current === goal;
  const over = won || path.length === 6 || current > goal;
  return (
    <>
      <strong>Signal relay · Target {goal}</strong>
      <p>Start at 1. Reach the target in five moves or fewer.</p>
      <div key={path.length} className="signal">
        {path.join(" → ")}
      </div>
      <div className="operations">
        {[
          ["Add 3", current + 3],
          ["Double", current * 2],
        ].map(([label, next]) => (
          <button
            key={label}
            disabled={over}
            onClick={() => update([...path, Number(next)])}
          >
            {label}
          </button>
        ))}
        <button
          disabled={path.length === 1}
          onClick={() => update(path.slice(0, -1))}
        >
          Undo
        </button>
      </div>
      <p role="status">
        {won
          ? "Signal received!"
          : over
            ? "Signal lost. Undo a move to try again."
            : 6 - path.length + " moves left"}
      </p>
    </>
  );
}

export default function Arcade({
  direct,
  exit,
}: {
  direct: Game | "arcade";
  exit: () => void;
}) {
  const [game, select] = useState(direct);
  const [round, reset] = useState(0);
  if (game === "lights")
    return (
      <Lights exit={direct === "lights" ? exit : () => select("arcade")} />
    );
  return (
    <div className="game arcade">
      {game === "arcade" ? (
        <>
          <strong>Terminal arcade</strong>
          <p>Choose a game</p>
          {gameKeys.map((name) => (
            <button key={name} onClick={() => select(name)}>
              {games[name]}
            </button>
          ))}
        </>
      ) : (
        <>
          {game === "pairs" ? (
            <Pairs key={round} />
          ) : game === "relay" ? (
            <Relay key={round} />
          ) : game === "tictactoe" ? (
            <TicTacToe key={round} />
          ) : (
            <Runner key={round} game={game} />
          )}
          <button onClick={() => reset(round + 1)}>New round</button>
          <button onClick={() => select("arcade")}>Arcade menu</button>
        </>
      )}
      <button onClick={exit}>Exit game</button>
    </div>
  );
}
