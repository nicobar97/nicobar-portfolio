export const games = {
  snake: "Snake",
  dyno: "Dyno dash",
  tictactoe: "Tic tac toe",
  lights: "Lights out",
  pairs: "Sky pairs",
  relay: "Signal relay",
};
export type Game = keyof typeof games;
export const gameKeys = Object.keys(games) as Game[];
