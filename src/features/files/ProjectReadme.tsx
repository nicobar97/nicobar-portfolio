import { Share } from "../../shared/share";
import { useUI } from "../../shared/i18n";
import { ChevronLeft, ArrowUpRight } from "lucide-react";
import type { Project } from "./useFiles";
function screenshot({ id }: Project) {
  return "/projects/" + id + (id === "redline" ? ".png" : ".jpg");
}
export function ProjectReadme({
  active,
  onBack,
}: {
  active: Project;
  onBack: () => void;
}) {
  const { t } = useUI();
  return (
    <section lang="en" className="readme">
      <button onClick={onBack}>
        <ChevronLeft size={16} /> Projects
      </button>
      <h2>{active.name}</h2>
      <small>{active.stack}</small>
      <p>{active.origin}</p>
      <div className="projectLinks">
        <Share key={active.id} path={"projects/" + active.id} />
        <a href={active.url} target="_blank" rel="noopener noreferrer">
          {t(active.id === "redline" ? "View on GitHub" : "Visit project")}{" "}
          <ArrowUpRight size={15} />
        </a>
        {"source" in active && (
          <a href={active.source} target="_blank" rel="noopener noreferrer">
            {t("Source code")} <ArrowUpRight size={15} />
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
