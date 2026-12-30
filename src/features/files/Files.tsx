import { ProjectReadme } from "./ProjectReadme";
import { ProjectList } from "./ProjectList";
import { useFiles } from "./useFiles";
import { House, ChevronRight } from "lucide-react";
import { useUI } from "../../shared/i18n";
import { FolderGrid } from "./FolderGrid";
import { FileDocument } from "./FileDocument";
export default function Files() {
  const { t } = useUI();
  const {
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
  } = useFiles();
  if (active)
    return <ProjectReadme active={active} onBack={() => select(undefined)} />;
  return (
    <section className="finder">
      <div className="filePath">
        <button onClick={() => navigate("")}>
          <House size={16} />
          {t("Home")}
        </button>
        {folder && (
          <>
            <ChevronRight size={14} />
            <button onClick={() => navigate(folder)}>{folder}</button>
          </>
        )}
      </div>
      {file ? (
        <FileDocument
          file={file}
          attempt={attempt}
          unlocked={unlocked}
          submitAnswer={submitAnswer}
        />
      ) : folder === "Projects" ? (
        <ProjectList select={select} />
      ) : (
        <FolderGrid
          folder={folder}
          navigate={navigate}
          entries={entries}
          read={read}
        />
      )}
    </section>
  );
}
