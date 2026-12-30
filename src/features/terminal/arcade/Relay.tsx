import { useState } from "react";
// Generate targets by traversing the same operations available to the player.
function target() {
  let value = 1;
  for (let i = 0; i < 5; i++)
    value = Math.random() < 0.5 ? value * 2 : value + 3;
  return value;
}
export function Relay() {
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
