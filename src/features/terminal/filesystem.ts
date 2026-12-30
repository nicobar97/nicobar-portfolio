import { folders, documents } from "../../content/library";
import {
  projects,
  socials,
  about,
  education,
  technologies,
} from "../../content/profile";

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
export { stack, files, dirs, resolve, filePath, children, name, tree };
