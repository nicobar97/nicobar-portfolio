import {
  about,
  education,
  technologies,
  socials,
  projects,
  guestbook,
  projectNotes,
} from "./profile";

export const folders = [
  "Projects",
  "Documents",
  "Personal",
  "Developer",
] as const;
export const bookmarks = [
  ...projects.map((p) => [p.name, p.url]),
  ["GitHub", socials.GitHub],
  ["Guestbook", guestbook],
];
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
export const documents = new Map<string, string>([
  [
    "README.md",
    [
      "Nicolò Bartelucci",
      about,
      "Open Projects to explore my work. Documents holds my contact card and qualifications. Personal and Developer are short notes about what interests me and how I build software.",
      "Press ⌘ K or Ctrl K to search. Try ls -a in Terminal to discover hidden files.",
    ].join("\n\n"),
  ],
  [".secrets", "Puzzle locked. In Terminal, run cat ~/.clue to find the code."],
  ["Documents/Education.md", education],
  ["Documents/Skills.md", technologies.join(" · ")],
  ["Documents/Contact.vcf", card],
  [
    "Personal/Interests.md",
    "One Piece, Japanese and trading cards have all found their way into my projects. I also enjoy travelling, trying new food and going to the gym.",
  ],
  [
    "Personal/Bucket List.md",
    "Ideas to explore\n\n• Read a chapter of One Piece in Japanese.\n• Turn a Japanese lesson into a conversation on a trip.\n• Make a digital showcase for a favorite set of cards.",
  ],
  [
    "Personal/Japanese Journey.md",
    projectNotes.kotoba.origin +
      "\n\nKotoba pairs Italian explanations with Japanese practice. Short review sessions help me return to what I learned between lessons.",
  ],
  [
    "Developer/Uses.md",
    "Web · React, TypeScript and Vite for this desktop and Kotoba.\n\nNative · Swift and SwiftUI for Redline on macOS.\n\nGraphics · Three.js for the Straw Hat Atlas globe.\n\nTesting · Playwright for browser interactions on desktop and mobile.",
  ],
  [
    "Developer/Philosophy.md",
    "Keep the original intact. In Redline, local changes sit on top of the API contract so an update doesn’t wipe out edits.\n\nUse one source of truth. This document and its Terminal counterpart come from the same file.\n\nKeep simple things local. Kotoba remembers progress without asking for an account.",
  ],
  [
    "Developer/Bookmarks.html",
    bookmarks
      .map(([name, url]) => '<a href="' + url + '">' + name + "</a>")
      .join("\n"),
  ],
  ...projects.map((p): [string, string] => [
    "Projects/" + p.name + ".url",
    p.url,
  ]),
]);
export const puzzleAnswer = "espresso";
