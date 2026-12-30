import {
  files,
  dirs,
  home,
  resolve,
  filePath,
  children,
  name,
  tree,
  prompt,
} from "./filesystem";
import type { Result } from "./shell";
import { manuals } from "./commands";
import { projectDetails } from "./projectDetails";
export function fileCommand(
  cmd: string,
  args: string[],
  cwd: string,
): Result | undefined {
  const target = resolve(cwd, args.at(-1) ?? ".");
  const missing = (path: string) =>
    cmd +
    ": " +
    path +
    ": " +
    (dirs.includes(path) ? "Is a directory" : "No such file or directory");
  const text = (value: string) => ({ text: value });
  const usage = () => text(manuals.get(cmd) ?? "Try help");
  switch (cmd) {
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
        return { ...projectDetails(title.split(/\s+/)), link };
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
  }
}
