import { useState } from "react";

// Every starting board is a sequence of legal moves from the solved state.
function toggle(board: number, index: number) {
  return Array.from({ length: 9 }, (_, i) => i).reduce((bits, i) => {
    const distance =
      Math.abs((i % 3) - (index % 3)) +
      Math.abs(Math.floor(i / 3) - Math.floor(index / 3));
    return distance <= 1 ? bits ^ (1 << i) : bits;
  }, board);
}
function puzzle() {
  let board = 0;
  while (!board)
    for (let i = 0; i < 5; i++)
      board = toggle(board, Math.floor(Math.random() * 9));
  return board;
}
export default function Lights({ exit }: { exit: () => void }) {
  const [board, setBoard] = useState(puzzle);
  const [moves, setMoves] = useState(0);
  return (
    <div className="game">
      <strong>
        Lights out · {moves} {moves === 1 ? "move" : "moves"}
      </strong>
      <p aria-live="polite">
        {board
          ? "Turn all lights off. Each tap flips a tile and its neighbors."
          : "Solved! All lights off."}
      </p>
      <div className="tiles">
        {Array.from({ length: 9 }, (_, i) => (
          <button
            key={i}
            aria-label={"Light " + (i + 1)}
            aria-pressed={!!(board & (1 << i))}
            disabled={!board}
            onClick={() => {
              setBoard(toggle(board, i));
              setMoves(moves + 1);
            }}
          />
        ))}
      </div>
      <button
        onClick={() => {
          setBoard(puzzle());
          setMoves(0);
        }}
      >
        New puzzle
      </button>{" "}
      <button onClick={exit}>Exit game</button>
    </div>
  );
}
