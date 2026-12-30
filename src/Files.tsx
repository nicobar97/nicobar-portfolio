import { useState } from "react";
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
  const [inside, enter] = useState(false);
  if (!active)
    return (
      <section className="finder">
        <div className="filePath">
          <button onClick={() => enter(false)}>
            <House size={16} />
            Home
          </button>
          {inside && (
            <>
              <ChevronRight size={14} />
              Projects
            </>
          )}
        </div>
        {inside ? (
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
          <div className="folders">
            <button aria-label="Projects" onClick={() => enter(true)}>
              <span className="folderArt">
                <img src="/projects/atlas.jpg" alt="" />
              </span>
              Projects<small>{projects.length} shortcuts</small>
            </button>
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
