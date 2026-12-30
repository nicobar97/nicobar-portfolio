import { useState } from "react";
function shuffle() {
  const cards = ["☀", "☾", "✦", "☁", "☂", "❄"];
  const deck = [...cards, ...cards];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}
export function Pairs() {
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
