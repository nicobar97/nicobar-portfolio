import { useState } from "react";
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
