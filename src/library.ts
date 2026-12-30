import { about, socials, projects, projectNotes } from "./profile";

export const folders = ["Projects", "Personal", "Developer"] as const;
export const card = [
  "BEGIN:VCARD",
  "VERSION:3.0",
  "N:Bartelucci;Nicolò;;;",
  "FN:Nicolò Bartelucci",
  "EMAIL;TYPE=INTERNET:" + socials.Email.slice(7),
  "URL:https://nicobar.dev",
  "END:VCARD",
  "",
].join("\r\n");
export const stories = new Map([
  ["Personal/Japanese.md", projectNotes.kotoba],
  ["Personal/One Piece.md", projectNotes.atlas],
]);
export const documents = new Map<string, string>([
  [
    "README.md",
    [
      "Nicolò Bartelucci",
      about,
      "Open Projects to explore my work. Personal shows how two of them started. Open Developer for browser tools and a tour of the desktop.",
      "Press ⌘ K or Ctrl K to search. Try ls -a in Terminal to discover hidden files.",
    ].join("\n\n"),
  ],
  [".secrets", "Puzzle locked. In Terminal, run cat ~/.clue to find the code."],
  ...Array.from(stories, ([path, p]): [string, string] => [
    path,
    p.origin + "\n" + p.url,
  ]),
  [
    "Developer/Inspector.app",
    "Explore the desktop architecture. Run open ~/Developer/Inspector.app",
  ],
  [
    "Developer/Toolbox.app",
    "JSON, Base64, SHA-256 and UUID tools. Run open ~/Developer/Toolbox.app",
  ],
  [
    "Developer/bugs.log",
    [
      "Fictional incident log",
      "09:02  WARN   sudo accepted espresso as a password.\n09:03  FIX    Added a second factor. A croissant.",
      "11:47  ERROR  Spotlight found itself.\n11:48  FIX    Stopped searching for meaning.",
      "17:59  INFO   Closed the last window.\n18:00  WARN   Still at work.",
    ].join("\n\n"),
  ],
  ...projects.map((p): [string, string] => [
    "Projects/" + p.name + ".url",
    p.url,
  ]),
]);
export const puzzleAnswer = "espresso";
