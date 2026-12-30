import { useState } from "react";
const modules = [
  [
    "App.tsx",
    "Desktop",
    "Keeps running apps separate from visible windows. Minimize Terminal and reopen it to see your command history survive.",
    "apps.ts → WindowFrame → Dock",
  ],
  [
    "useWindowBounds.ts",
    "Window manager",
    "Drag a title bar or resize a corner. Each frame tracks its own bounds so other windows can stay in the grid.",
    "Pointer events → bounds → CSS",
  ],
  [
    "library.ts",
    "File system",
    "Files and Terminal read the same document map. Run cat Developer/bugs.log to see the same log in your shell.",
    "documents → Files.tsx + shell.ts",
  ],
  [
    "calendar.ts",
    "Activity",
    "Two GitHub calendars are matched by date before their counts are added. A mismatched date stops the merge.",
    "Personal + Professional → Combined",
  ],
];
export function Inspector() {
  const [active, set] = useState(0);
  const [file, title, description, flow] = modules[active];
  return (
    <div className="devPanel">
      <div className="devActions">
        {modules.map(([name], i) => (
          <button key={name} aria-pressed={i === active} onClick={() => set(i)}>
            {name}
          </button>
        ))}
      </div>
      <section key={file}>
        <h3>{title}</h3>
        <code>{flow}</code>
        <p>{description}</p>
      </section>
    </div>
  );
}
