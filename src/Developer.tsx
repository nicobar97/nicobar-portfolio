import { useUI } from "./i18n";
import { useState } from "react";
import { Copy, ChevronRight } from "lucide-react";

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
const actions = {
  "Format JSON": (s: string) => JSON.stringify(JSON.parse(s), null, 2),
  "Encode Base64": (s: string) =>
    btoa(
      Array.from(new TextEncoder().encode(s), (n) =>
        String.fromCharCode(n),
      ).join(""),
    ),
  "Decode Base64": (s: string) =>
    new TextDecoder("utf-8", { fatal: true }).decode(
      Uint8Array.from(atob(s), (c) => c.charCodeAt(0)),
    ),
  "SHA-256": async (s: string) =>
    Array.from(
      new Uint8Array(
        await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)),
      ),
      (n) => n.toString(16).padStart(2, "0"),
    ).join(""),
  UUID: () => crypto.randomUUID(),
};
type Tool = keyof typeof actions;
export function Toolbox() {
  const { t } = useUI();
  const [input, edit] = useState('{"hello":"world"}');
  const [tool, set] = useState<Tool>("Format JSON");
  const [output, show] = useState("");
  const [status, notify] = useState<import("./i18n").Label | "">("");
  const [busy, wait] = useState(false);
  async function run() {
    wait(true);
    notify("");
    show("");
    try {
      show(await actions[tool](input));
    } catch {
      notify(
        tool === "Format JSON"
          ? "Invalid JSON. Check your quotes and commas."
          : tool === "Decode Base64"
            ? "Expected Base64 encoded UTF-8 text."
            : "This tool requires a secure browser context.",
      );
    } finally {
      wait(false);
    }
  }
  return (
    <div className="devPanel">
      <div className="devActions">
        {(Object.keys(actions) as Tool[]).map((name) => (
          <button
            key={name}
            disabled={busy}
            aria-pressed={tool === name}
            onClick={() => {
              set(name);
              show("");
              notify("");
            }}
          >
            {name === "SHA-256" || name === "UUID" ? name : t(name)}
          </button>
        ))}
      </div>
      {tool !== "UUID" && (
        <textarea
          aria-label={t("Tool input")}
          disabled={busy}
          spellCheck={false}
          value={input}
          onChange={(e) => {
            edit(e.target.value);
            show("");
            notify("");
          }}
        />
      )}
      <div className="devActions">
        <button disabled={busy} onClick={run}>
          <ChevronRight size={16} />
          {t("Run")}
        </button>
        {output && (
          <button
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(output);
                notify("Copied");
              } catch {
                notify("Select the result to copy manually.");
              }
            }}
          >
            <Copy size={14} />
            {t("Copy")}
          </button>
        )}
        <small>{t("Runs locally")}</small>
      </div>
      <output>{output}</output>
      <span role="status">{status && t(status)}</span>
    </div>
  );
}
