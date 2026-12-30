import { gameKeys, type Game } from "./games";
import { puzzleAnswer } from "../../content/library";
import { about, education } from "../../content/profile";
import { files, home, filePath, stack } from "./filesystem";
import { manuals } from "./commands";
import { fileCommand } from "./fileCommands";
import { projectDetails } from "./projectDetails";
export type Result = {
  developerApp?: string;
  text?: string;
  link?: string;
  cwd?: string;
  view?:
    | "guestbook"
    | "projects"
    | "contact"
    | "arcade"
    | Game
    | "activity"
    | "clear"
    | "exit";
};
export function execute(raw: string, cwd: string, history: string[]): Result {
  const [first, ...args] = (raw.match(/"[^"]*"|'[^']*'|[^\s]+/g) ?? []).map(
    (word) => word.replace(/^(['"])(.*)\1$/, "$2"),
  );
  const cmd = first?.toLowerCase();
  if (
    (cmd === "open" || cmd === "cat") &&
    args.length > 1 &&
    files.has(filePath(cwd, args.join(" ")))
  )
    args.splice(0, args.length, args.join(" "));
  const file = fileCommand(cmd, args, cwd);
  if (file) return file;
  const text = (value: string) => ({ text: value });
  const game = gameKeys.find((k) => k === cmd);
  if (game) return { view: game };
  switch (cmd) {
    case "tic-tac-toe":
      return { view: "tictactoe" };
    case "unlock":
      return text(
        args[0]?.toLowerCase() === puzzleAnswer
          ? "Access granted. Run arcade."
          : "Try cat ~/.clue",
      );
    case "help":
      return text(
        "Portfolio   about  skills  education  projects  stack\nConnect     contact  activity  guestbook\nFiles       ls  cd  pwd  tree  cat  open  grep  head  tail  wc\nSystem      whoami  hostname  uname  uptime  date\nGames       arcade  snake  dyno  tictactoe  lights  pairs  relay\nShell       echo  history  man  clear  exit\n\nTry “cd projects”, then “ls”. Tab completes names.\nHint: ls -a reveals hidden files.",
      );
    case "skills":
      return text(stack);
    case "education":
      return text(education);
    case "about":
      return text(about);
    case "stack":
      return text(stack);
    case "projects":
      return projectDetails(args);
    case "guestbook":
    case "activity":
    case "clear":
    case "exit":
      return { view: cmd };
    case "contact":
    case "socials":
      return { view: "contact" };
    case "arcade":
    case "games":
    case "../../.arcade":
    case ".arcade":
      return { view: "arcade" };
    case "play":
    case "game":

    case ".lights":
    case "../../.lights":
      return { view: "lights" };
    case "man":
      return text(manuals.get(args[0]) ?? "No manual entry. Try help.");
    case "echo":
      return text(
        args
          .join(" ")
          .replaceAll("$HOME", home)
          .replaceAll("$PWD", cwd)
          .replaceAll("$USER", "nicobar"),
      );
    case "history":
      return text(history.map((s, i) => i + 1 + "  " + s).join("\n"));
    case "whoami":
      return text("nicobar");
    case "hostname":
      return text("nicobar.local");
    case "uname":
      return text(
        args.includes("-a")
          ? "nicobarOS 1.0 · simulated browser shell"
          : "nicobarOS",
      );
    case "date":
      return text(new Date().toString());
    case "uptime":
      return text(
        "Page open for " + Math.floor(performance.now() / 1000) + " seconds",
      );
    case "sudo":
      return text(
        args[0] === "make" && args[1] === "me"
          ? "Fine. 🥪"
          : "Permission denied. This incident will be reported to my espresso machine.",
      );
    case "su":
      return text("There’s only one user here and you’re already them.");
    case "rm":
      return text(
        "Read-only filesystem. The portfolio lives to see another deploy.",
      );
    case "touch":
    case "mkdir":
    case "mv":
    case "cp":
    case "chmod":
      return text(cmd + ": Read-only filesystem");
    case "vi":
    case "vim":
      return text("I ran :q! for you. We both have places to be.");
    case "nano":
      return text("A sensible choice. Still read-only.");
    case "ping":
      return text("pong — simulated locally, no packets sent");
    case "coffee":
      return text("☕ Espresso ready. Build time: 25 seconds.");
    case "reboot":
    case "shutdown":
      return text("Have you tried closing and reopening this window?");
    case "fortune":
      return text("Your next bug is one timezone away.");
    default:
      return text(
        "Command not found: " +
          first +
          ". Type help to see available commands.",
      );
  }
}
