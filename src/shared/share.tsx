import "./share.css";
import { useEffect, useState } from "react";
import { Link2, Check } from "lucide-react";
import { useUI } from "./i18n";
export function Share({ path }: { path: string }) {
  const { t } = useUI();
  const [state, set] = useState<"idle" | "copied" | "manual">("idle");
  const url = new URL("#/" + path, location.href).href;
  useEffect(() => {
    if (state !== "copied") return;
    const timer = setTimeout(() => set("idle"), 2000);
    return () => clearTimeout(timer);
  }, [state]);
  return state === "manual" ? (
    <input
      aria-label={t("Copy link")}
      readOnly
      value={url}
      autoFocus
      onFocus={(e) => e.target.select()}
    />
  ) : (
    <button
      className="shareLink"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(url);
          set("copied");
        } catch {
          set("manual");
        }
      }}
    >
      {state === "copied" ? <Check size={15} /> : <Link2 size={15} />}
      <span aria-live="polite">
        {t(state === "copied" ? "Copied" : "Copy link")}
      </span>
    </button>
  );
}
