import { games, gameKeys, type Game } from "./games";
import { folders, documents, puzzleAnswer } from "./library";
import {
  projects,
  socials,
  about,
  education,
  technologies,
  projectNotes,
} from "./profile";

export const home = "/home/nicobar";
const stack = technologies.join(" · ");
const files = new Map<string, string>([
  ...Array.from(documents, ([path, content]): [string, string] => [
    home + "/" + path.replace(/^Projects\//, "projects/"),
    content,
  ]),
  [
    home + "/.clue",
    "What Italian coffee does sudo report incidents to? Try sudo ls.",
  ],
  [home + "/about.txt", about],
  [home + "/skills.txt", stack],
  [home + "/education.txt", education],
  [home + "/stack.txt", stack],
  [
    home + "/contact.txt",
    Object.entries(socials)
      .map(([name, url]) => name + " " + url)
      .join("\n"),
  ],
  [home + "/.arcade", "Type arcade to unlock six games."],
  [home + "/.lights", "Run play to start Lights Out."],
  ...projects.map(({ name, description: desc, url }): [string, string] => [
    home + "/projects/" + name.toLowerCase().replaceAll(" ", "-") + ".md",
    [name, desc, url].join("\n"),
  ]),
]);
const dirs = [
  "/",
  "/home",
  home,
  home + "/projects",
  ...folders.slice(1).map((folder) => home + "/" + folder),
];
const manuals = new Map(
  Object.entries({
    ...Object.fromEntries(gameKeys.map((k) => [k, k + " — play " + games[k]])),
    arcade: "arcade — choose a game",
    games: "games — choose a game",
    dyno: "dyno — play Dino dash",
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
function resolve(cwd: string, arg: string) {
  const path = arg.replace(/^~(?=\/|$)/, home);
  const parts: string[] = [];
  for (const piece of (path.startsWith("/") ? path : cwd + "/" + path).split(
    "/",
  )) {
    if (piece === "..") parts.pop();
    else if (piece && piece !== ".") parts.push(piece);
  }
  const candidate = "/" + parts.join("/");
  if (files.has(candidate) || dirs.includes(candidate)) return candidate;
  return (
    [...dirs, ...files.keys()].find(
      (path) => path.toLowerCase() === candidate.toLowerCase(),
    ) ?? candidate
  );
}
function filePath(cwd: string, arg: string) {
  const direct = resolve(cwd, arg);
  if (
    cwd !== home ||
    arg.includes("/") ||
    files.has(direct) ||
    dirs.includes(direct)
  )
    return direct;
  const candidate = resolve(home + "/projects", arg);
  return files.has(candidate) ? candidate : direct;
}
function children(path: string) {
  const prefix = path === "/" ? "/" : path + "/";
  return [...dirs, ...files.keys()]
    .filter(
      (k) =>
        k !== path &&
        k.startsWith(prefix) &&
        !k.slice(prefix.length).includes("/"),
    )
    .sort();
}
function name(path: string) {
  return path.split("/").at(-1) + (dirs.includes(path) ? "/" : "");
}
function tree(path: string, indent = ""): string {
  const entries = children(path).filter((k) => !name(k).startsWith("."));
  return entries
    .map((k, i) => {
      const last = i === entries.length - 1;
      return (
        indent +
        (last ? "└─ " : "├─ ") +
        name(k) +
        (dirs.includes(k)
          ? "\n" + tree(k, indent + (last ? "   " : "│  "))
          : "")
      );
    })
    .join("\n");
}
export const prompt = (cwd: string) =>
  cwd.replace(/^\/home\/nicobar(?=\/|$)/, "~");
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
  const target = resolve(cwd, args.at(-1) ?? ".");
  const missing = (path: string) =>
    cmd +
    ": " +
    path +
    ": " +
    (dirs.includes(path) ? "Is a directory" : "No such file or directory");
  const text = (value: string) => ({ text: value });
  const usage = () => text(manuals.get(cmd) ?? "Try help");
  const game = gameKeys.find((k) => k === cmd);
  if (game) return { view: game };
  switch (cmd) {
    case "dyno":
      return { view: "dino" };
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
        "Portfolio   about  skills  education  projects  stack\nConnect     contact  activity  guestbook\nFiles       ls  cd  pwd  tree  cat  open  grep  head  tail  wc\nSystem      whoami  hostname  uname  uptime  date\nGames       arcade  snake  dino (dyno)  tictactoe  lights  pairs  relay\nShell       echo  history  man  clear  exit\n\nTry “cd projects”, then “ls”. Tab completes names.\nHint: ls -a reveals hidden files.",
      );
    case "skills":
      return text(stack);
    case "education":
      return text(education);
    case "about":
      return text(about);
    case "stack":
      return text(stack);
    case "projects": {
      if (!args.length) return { view: "projects" };
      const query = args.join(" ").toLowerCase().replaceAll("-", " ");
      const hit = Object.entries(projectNotes).find(
        ([key, p]) => key === query || p.name.toLowerCase() === query,
      );
      if (!hit) return usage();
      const project = hit[1];
      return text(
        project.name +
          ("origin" in project ? "\n\n" + project.origin : "") +
          "\n\nArchitecture\n" +
          project.architecture +
          "\n\nTradeoff\n" +
          project.tradeoff,
      );
    }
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
    case "./.arcade":
    case ".arcade":
      return { view: "arcade" };
    case "play":
    case "game":

    case ".lights":
    case "./.lights":
      return { view: "lights" };
    case "pwd":
      return text(cwd);
    case "cd": {
      const path = args.length ? target : home;
      return dirs.includes(path)
        ? { cwd: path }
        : text(
            "cd: " +
              (files.has(path) ? "Not a directory: " : "No such directory: ") +
              path,
          );
    }
    case "ls":
    case "tree": {
      const path = resolve(cwd, args.find((a) => !a.startsWith("-")) ?? ".");
      if (files.has(path)) return text(name(path));
      if (!dirs.includes(path)) return text(missing(path));
      if (cmd === "tree") return text(prompt(path) + "\n" + tree(path));
      const flags = args.filter((a) => a.startsWith("-")).join("");
      return text(
        children(path)
          .filter((k) => flags.includes("a") || !name(k).startsWith("."))
          .map(
            (k) =>
              (flags.includes("l")
                ? dirs.includes(k)
                  ? "dr-xr-xr-x  "
                  : "-r--r--r--  "
                : "") + name(k),
          )
          .join(flags.includes("l") ? "\n" : "  "),
      );
    }
    case "open": {
      if (args.length !== 1) return usage();
      const path = filePath(cwd, args[0]);
      if (dirs.includes(path))
        return text(
          children(path)
            .filter((k) => !name(k).startsWith("."))
            .map(name)
            .join("  "),
        );
      const file = files.get(path);
      if (!file) return text(missing(path));
      if (path === home + "/contact.txt") return { view: "contact" };
      if (path.endsWith(".app"))
        return {
          developerApp: path.slice(home.length + 1),
          text: "Opening " + name(path),
        };
      if (path.endsWith(".url")) return { link: file, text: name(path) };
      if (path.startsWith(home + "/projects/")) {
        const [title, , link] = file.split("\n");
        return { ...execute("projects " + title, cwd, history), link };
      }
      return text(file);
    }
    case "cat":
      return args.length
        ? text(
            args
              .map(
                (a) => files.get(filePath(cwd, a)) ?? missing(resolve(cwd, a)),
              )
              .join("\n"),
          )
        : usage();
    case "grep":
    case "head":
    case "tail":
    case "wc": {
      if (!args.length) return usage();
      const file = files.get(filePath(cwd, args.at(-1)!));
      if (!file) return text(missing(target));
      const lines = file.split("\n");
      if (cmd === "wc")
        return text(
          [
            lines.length,
            file.split(/\s+/).length,
            new TextEncoder().encode(file + "\n").length,
            name(target),
          ].join("  "),
        );
      if (cmd === "grep") {
        const needle = args.at(-2);
        if (!needle || needle === "-i") return usage();
        const normalize = (s: string) =>
          args[0] === "-i" ? s.toLowerCase() : s;
        return text(
          lines
            .filter((s) => normalize(s).includes(normalize(needle)))
            .join("\n"),
        );
      }
      const count = args[0] === "-n" ? Number(args[1]) : 10;
      if (!Number.isInteger(count) || count < 0) return usage();
      return text(
        (cmd === "head"
          ? lines.slice(0, count)
          : lines.slice(Math.max(0, lines.length - count))
        ).join("\n"),
      );
    }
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
