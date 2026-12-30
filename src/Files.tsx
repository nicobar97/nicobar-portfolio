import { Inspector, Toolbox } from "./Developer";
import { documents, folders, puzzleAnswer, stories } from "./library";
import {
  FileText,
  LockKeyhole,
  PanelsTopLeft,
  Wrench,
  Bug,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
  ChevronLeft,
  ArrowUpRight,
  House,
  FileSymlink,
  BookOpen,
  ChevronRight,
} from "lucide-react";
import { projects } from "./profile";

type Project = (typeof projects)[number];
function screenshot({ id }: Project) {
  return "/projects/" + id + (id === "redline" ? ".png" : ".jpg");
}
export default function Files() {
  const [active, select] = useState<Project>();
  const [folder, enter] = useState("");
  const [file, read] = useState("");
  const [attempt, guess] = useState("");
  const [unlocked, unlock] = useState(false);
  const story = projects.find((p) => p.url === stories.get(file)?.url);
  const entries = Array.from(documents.keys()).filter(
    (path) => path.split("/").slice(0, -1).join("/") === folder,
  );
  function navigate(path: string) {
    enter(path);
    read("");
    guess("");
  }
  useEffect(() => {
    function launch(event: Event) {
      const path = (event as CustomEvent<string>).detail;
      if (!documents.has(path)) return;
      select(undefined);
      enter("Developer");
      read(path);
    }
    window.addEventListener("developer:open", launch);
    return () => window.removeEventListener("developer:open", launch);
  }, []);
  if (!active)
    return (
      <section className="finder">
        <div className="filePath">
          <button onClick={() => navigate("")}>
            <House size={16} />
            Home
          </button>
          {folder && (
            <>
              <ChevronRight size={14} />
              <button onClick={() => navigate(folder)}>{folder}</button>
            </>
          )}
        </div>
        {file ? (
          <div className="documentPage" key={file}>
            <h2>{file.split("/").at(-1)}</h2>
            {file === "Developer/Inspector.app" ? (
              <Inspector />
            ) : file === "Developer/Toolbox.app" ? (
              <Toolbox />
            ) : file.endsWith(".log") ? (
              <pre className="bugLog">{documents.get(file)}</pre>
            ) : story ? (
              <>
                <p>{story.origin}</p>
                <a
                  className="storyLink"
                  href={story.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <img src={screenshot(story)} alt={story.name + " preview"} />
                  Open {story.name} <ArrowUpRight size={16} />
                </a>
              </>
            ) : file === ".secrets" ? (
              unlocked ? (
                <p role="status">
                  ☕ Access granted. Run arcade in Terminal for three hidden
                  games.
                </p>
              ) : (
                <>
                  <p>{documents.get(file)}</p>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const value = String(
                        new FormData(e.currentTarget).get("code"),
                      );
                      unlock(value.trim().toLowerCase() === puzzleAnswer);
                      guess("Try another brew.");
                    }}
                  >
                    <input
                      name="code"
                      required
                      placeholder="Puzzle answer"
                      aria-label="Puzzle answer"
                    />
                    <button>Unlock</button>
                  </form>
                  <p role="status">{attempt}</p>
                </>
              )
            ) : (
              <p>{documents.get(file)}</p>
            )}
          </div>
        ) : folder === "Projects" ? (
          <div className="fileList">
            {projects.map((project) => (
              <div key={project.id} className="fileRow">
                <a
                  href={project.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={project.name + ".url"}
                >
                  <FileSymlink size={28} />
                  <span>
                    {project.name}.url
                    <small>{new URL(project.url).hostname}</small>
                  </span>
                  <ArrowUpRight size={15} />
                </a>
                <button
                  aria-label={"Read about " + project.name}
                  onClick={() => select(project)}
                >
                  <BookOpen size={15} />
                  README
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="folders" key={folder}>
            {!folder &&
              folders.map((dir) => (
                <button
                  key={dir}
                  aria-label={dir}
                  onClick={() => navigate(dir)}
                >
                  <span className="folderArt" aria-hidden="true" />
                  {dir}
                  <small>
                    {
                      Array.from(documents.keys()).filter((k) =>
                        k.startsWith(dir + "/"),
                      ).length
                    }{" "}
                    items
                  </small>
                </button>
              ))}
            {entries.map((path) => {
              const Icon =
                path === ".secrets"
                  ? LockKeyhole
                  : path.endsWith("Inspector.app")
                    ? PanelsTopLeft
                    : path.endsWith(".app")
                      ? Wrench
                      : path.endsWith(".log")
                        ? Bug
                        : FileText;
              return (
                <button key={path} onClick={() => read(path)}>
                  <Icon className="fileIcon" aria-hidden="true" />
                  {path.split("/").at(-1)}
                </button>
              );
            })}
          </div>
        )}
      </section>
    );
  return (
    <section className="readme">
      <button onClick={() => select(undefined)}>
        <ChevronLeft size={16} /> Projects
      </button>
      <h2>{active.name}</h2>
      <small>{active.stack}</small>
      <p>{active.origin}</p>
      <div className="projectLinks">
        <a href={active.url} target="_blank" rel="noopener noreferrer">
          {active.id === "redline" ? "View on GitHub" : "Visit project"}{" "}
          <ArrowUpRight size={15} />
        </a>
        {"source" in active && (
          <a href={active.source} target="_blank" rel="noopener noreferrer">
            Source code <ArrowUpRight size={15} />
          </a>
        )}
      </div>
      <img src={screenshot(active)} alt={active.name + " interface"} />
      <h3>Architecture</h3>
      <p>{active.architecture}</p>
      <h3>Tradeoff</h3>
      <p>{active.tradeoff}</p>
    </section>
  );
}
