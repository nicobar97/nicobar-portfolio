import { gameKeys, games } from "./games";
import { projectNotes } from "../../content/profile";
import { home, children, resolve, name } from "./filesystem";
export const manuals = new Map(
  Object.entries({
    ...Object.fromEntries(gameKeys.map((k) => [k, k + " — play " + games[k]])),
    arcade: "arcade — choose a game",
    games: "games — choose a game",
    help: "help — portfolio and shell commands",
    skills: "skills — programming languages",
    education: "education — university degrees",
    guestbook: "guestbook — leave a public reply on GitHub",
    ls: "ls [-la] [path] — list files, including hidden files with -a",
    cd: "cd [directory] — change directory. Try cd projects or cd ..",
    pwd: "pwd — print the current directory",
    open: "open FILE — read a file or explore a project. Try open fuda-cards.md",
    cat: "cat FILE… — read one or more files",
    grep: "grep [-i] TEXT FILE — find lines containing text",
    head: "head [-n N] FILE — first N lines",
    tail: "tail [-n N] FILE — last N lines",
    wc: "wc FILE — count lines, words and bytes",
    tree: "tree [directory] — show the directory structure",
    echo: "echo TEXT — print text",
    history: "history — recent commands",
    clear: "clear — clear the screen",
    projects:
      "projects [redline | fuda | atlas | kotoba] — read architecture and tradeoffs.",
    sudo: "sudo — ask for a promotion",
    man: "man COMMAND — show usage",
  }),
);
export const commands = [
  ...new Set([
    ...manuals.keys(),
    "whoami",
    "about",
    "stack",
    "contact",
    "activity",
    "date",
    "uname",
    "hostname",
    "uptime",
    "exit",
    "rm",
    "su",
    "touch",
    "mkdir",
    "vim",
    "nano",
    "ping",
    "fortune",
    "reboot",
    "coffee",
  ]),
];

export function complete(line: string, cwd: string) {
  const token = line.split(/\s/).at(-1) ?? "";
  const slash = token.lastIndexOf("/") + 1;
  const prefix = token.slice(0, slash);
  const words = /^projects\s/i.test(line)
    ? Object.keys(projectNotes)
    : token === line
      ? commands
      : children(resolve(cwd, prefix)).map((k) => prefix + name(k));
  if (cwd === home && !prefix && /^(cat|open)\s/i.test(line)) {
    words.push(...children(home + "/projects").map(name));
  }
  const matches = words.filter((k) => k.startsWith(token));
  return matches.length === 1
    ? line.slice(0, line.length - token.length) + matches[0]
    : line;
}
