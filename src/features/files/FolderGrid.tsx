import { folders, documents } from "../../content/library";
import { useUI } from "../../shared/i18n";
import type { useFiles } from "./useFiles";
import {
  FileText,
  LockKeyhole,
  PanelsTopLeft,
  Wrench,
  Bug,
} from "lucide-react";
type Props = Pick<
  ReturnType<typeof useFiles>,
  "folder" | "navigate" | "entries" | "read"
>;
export function FolderGrid({ folder, navigate, entries, read }: Props) {
  const { t } = useUI();
  return (
    <div className="folders" key={folder}>
      {!folder &&
        folders.map((dir) => (
          <button key={dir} aria-label={dir} onClick={() => navigate(dir)}>
            <span className="folderArt" aria-hidden="true" />
            {dir}
            <small>
              {
                Array.from(documents.keys()).filter((k) =>
                  k.startsWith(dir + "/"),
                ).length
              }{" "}
              {t("items")}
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
  );
}
