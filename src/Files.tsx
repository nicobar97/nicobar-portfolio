import { useState } from "react";
import { ChevronLeft, ArrowUpRight, FolderOpen } from "lucide-react";
import { projects } from "./profile";

type Project = (typeof projects)[number];
function screenshot({ id }: Project) {
  return "/projects/" + id + (id === "redline" ? ".png" : ".jpg");
}
export default function Files() {
  const [active, select] = useState<Project>();
  if (!active)
    return (
      <section className="finder">
        <h2>
          <FolderOpen size={22} /> Personal projects
        </h2>
        <div className="folders">
          {projects.map((project) => (
            <button key={project.id} onClick={() => select(project)}>
              <span className="folderArt">
                <img src={screenshot(project)} alt="" />
              </span>
              {project.name}
              <small>{project.stack}</small>
            </button>
          ))}
        </div>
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
