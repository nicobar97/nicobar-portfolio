import { useEffect, useState } from "react";
import { destination } from "../../shared/destination";
import { documents, puzzleAnswer } from "../../content/library";
import type { projects } from "../../content/profile";
export type Project = (typeof projects)[number];
export function useFiles() {
  const target = destination();
  const [active, select] = useState<Project | undefined>(
    target?.app === "files" ? target.project : undefined,
  );
  const tool = target?.app === "files" ? target.developer : undefined;
  const [folder, enter] = useState(
    tool ? "Developer" : target?.app === "files" ? "Projects" : "",
  );
  const [file, read] = useState(tool ?? "");
  const [attempt, guess] = useState("");
  const [unlocked, unlock] = useState(false);
  const entries = Array.from(documents.keys()).filter(
    (path) => path.split("/").slice(0, -1).join("/") === folder,
  );
  function submitAnswer(value: string) {
    unlock(value.trim().toLowerCase() === puzzleAnswer);
    guess("Try another brew.");
  }
  function navigate(path: string) {
    enter(path);
    read("");
    guess("");
  }
  useEffect(() => {
    function follow() {
      const link = destination();
      if (link?.app !== "files") return;
      navigate(link.developer ? "Developer" : "Projects");
      if (link.developer) read(link.developer);
      select(link.project);
    }
    window.addEventListener("hashchange", follow);
    return () => window.removeEventListener("hashchange", follow);
  }, []);
  return {
    active,
    select,
    folder,
    navigate,
    file,
    read,
    entries,
    attempt,
    submitAnswer,
    unlocked,
  };
}
