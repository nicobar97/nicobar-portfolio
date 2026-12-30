import { Inspector } from "./Inspector";
import { Toolbox } from "./Toolbox";
import { documents } from "../../content/library";
import { useUI } from "../../shared/i18n";
import type { useFiles } from "./useFiles";

type Props = Pick<
  ReturnType<typeof useFiles>,
  "file" | "unlocked" | "attempt" | "submitAnswer"
>;
export function FileDocument({ file, unlocked, attempt, submitAnswer }: Props) {
  const { language } = useUI();
  return (
    <div
      lang={file.endsWith("Toolbox.app") ? language : "en"}
      className="documentPage"
      key={file}
    >
      <h2>{file.split("/").at(-1)}</h2>
      {file === "Developer/Inspector.app" ? (
        <Inspector />
      ) : file === "Developer/Toolbox.app" ? (
        <Toolbox />
      ) : file.endsWith(".log") ? (
        <pre className="bugLog">{documents.get(file)}</pre>
      ) : file === ".secrets" ? (
        unlocked ? (
          <p role="status">
            ☕ Access granted. Run arcade in Terminal for six hidden games.
          </p>
        ) : (
          <>
            <p>{documents.get(file)}</p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const value = String(new FormData(e.currentTarget).get("code"));
                submitAnswer(value);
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
  );
}
