import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppPath, tools, toolPath } from "../../shared/destination";
import { documents, puzzleAnswer } from "../../content/library";
import { projects } from "../../content/profile";
export type Project = (typeof projects)[number];
export function useFiles() {
  const path = useAppPath("files");
  const go = useNavigate();
  const active = projects.find((project) => path === "/projects/" + project.id);
  const folder = path.startsWith("/projects")
    ? "Projects"
    : path.startsWith("/files/developer")
      ? "Developer"
      : "";
  const tool = Object.entries(tools).find(([, url]) => url === path)?.[0];
  const [localFile, show] = useState("");
  const file = tool ?? localFile;
  const [attempt, guess] = useState("");
  const [unlocked, unlock] = useState(false);
  const entries = Array.from(documents.keys()).filter(
    (path) => path.split("/").slice(0, -1).join("/") === folder,
  );
  function submitAnswer(value: string) {
    unlock(value.trim().toLowerCase() === puzzleAnswer);
    guess("Try another brew.");
  }
  function navigate(folder: string) {
    show("");
    go(
      folder === "Projects"
        ? "/projects"
        : folder === "Developer"
          ? "/files/developer"
          : "/files",
    );
  }
  function select(project?: Project) {
    go(project ? "/projects/" + project.id : "/projects");
  }
  function read(file: string) {
    const url = toolPath(file);
    if (url) go(url);
    else show(file);
  }
  const [previousPath, remember] = useState(path);
  if (path !== previousPath) {
    remember(path);
    show("");
    guess("");
  }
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
