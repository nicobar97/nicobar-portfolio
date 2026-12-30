import { FileSymlink, ArrowUpRight, BookOpen } from "lucide-react";
import { projects } from "../../content/profile";
import { useUI } from "../../shared/i18n";
import type { Project } from "./useFiles";
export function ProjectList({
  select,
}: {
  select: (project: Project) => void;
}) {
  const { t } = useUI();
  return (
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
              <small>{project.stack}</small>
            </span>
            <ArrowUpRight size={15} />
          </a>
          <button
            aria-label={t("Read about %", project.name)}
            onClick={() => select(project)}
          >
            <BookOpen size={15} />
            README
          </button>
        </div>
      ))}
    </div>
  );
}
