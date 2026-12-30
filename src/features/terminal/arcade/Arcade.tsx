import { gameKeys, games, type Game } from "../games";
import { Runner } from "./Runner";
import { TicTacToe } from "./TicTacToe";
import { Pairs } from "./Pairs";
import { Relay } from "./Relay";
import { useState } from "react";
import Lights from "./Lights";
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
