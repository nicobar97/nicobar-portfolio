import { useUI } from "../shared/i18n";
import { useEffect, useRef, useState } from "react";
import { Settings2, Search, SquareTerminal, ArrowUpRight } from "lucide-react";
import { apps, type AppId } from "./apps";
import { commands } from "../features/terminal/commands";
import { projects } from "../content/profile";

export default function Spotlight({
  open,
  run,
}: {
  open: (id: AppId) => void;
  run: (command: string) => void;
}) {
  const { t } = useUI();
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, search] = useState("");
  const [index, focus] = useState(0);
  const items = [
    {
      name: t("Settings"),
      alias: "Settings",
      kind: t("App"),
      Icon: Settings2,
      action: () => document.getElementById("settings")?.click(),
    },
    ...apps.map(({ name, id, Icon }) => ({
      name: t(name),
      alias: name,
      kind: t("App"),
      Icon,
      action: () => open(id),
    })),
    ...projects.map(({ name, url }) => ({
      name,
      kind: t("Project"),
      Icon: ArrowUpRight,
      action: () => window.open(url, "_blank", "noopener,noreferrer"),
    })),
    ...commands.map((name) => ({
      name,
      kind: t("Command"),
      Icon: SquareTerminal,
      action: () => run(name),
    })),
  ].filter((item) =>
    [item.name, "alias" in item ? item.alias : ""].some((label) =>
      label.toLowerCase().includes(query.trim().toLowerCase()),
    ),
  );
  function toggle() {
    const node = dialog.current!;
    if (node.open) return node.close();
    search("");
    focus(0);
    node.showModal();
    node.querySelector("input")?.focus();
  }
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (!e.repeat) toggle();
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);
  useEffect(() => {
    if (dialog.current?.open)
      document
        .getElementById("hit-" + index)
        ?.scrollIntoView({ block: "nearest" });
  }, [index, query]);
  function choose(i: number) {
    dialog.current?.close();
    items[i].action();
  }
  return (
    <>
      <button
        className="searchButton"
        aria-label="Spotlight"
        title="Spotlight (⌘ K)"
        onClick={toggle}
      >
        <Search size={17} />
      </button>
      <dialog
        ref={dialog}
        className="spot"
        aria-label="Spotlight"
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        <div>
          <input
            role="combobox"
            aria-label={t("Search portfolio")}
            aria-controls="hits"
            aria-expanded="true"
            aria-activedescendant={items.length ? "hit-" + index : undefined}
            placeholder={t("Search apps, projects and commands…")}
            value={query}
            onChange={(e) => {
              search(e.target.value);
              focus(0);
            }}
            onKeyDown={(e) => {
              if (!items.length) return;
              if (e.key === "Enter") choose(index);
              if (["ArrowDown", "ArrowUp"].includes(e.key)) {
                e.preventDefault();
                focus(
                  (index + (e.key === "ArrowDown" ? 1 : -1) + items.length) %
                    items.length,
                );
              }
            }}
          />
          <div role="listbox" id="hits">
            {items.map(({ name, kind, Icon }, i) => (
              <button
                id={"hit-" + i}
                role="option"
                aria-selected={index === i}
                key={kind + name}
                onClick={() => choose(i)}
              >
                <Icon size={17} />
                {name}
                <small>{kind}</small>
              </button>
            ))}
            {!items.length && <p>{t("No results")}</p>}
          </div>
        </div>
      </dialog>
    </>
  );
}
