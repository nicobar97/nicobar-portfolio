import { useEffect, useState } from "react";
import { projects } from "../content/profile";

export const experienceIds = ["satispay", "freelance", "bologna"] as const;
export function destination() {
  const path = location.hash.slice(1);
  if (path === "/Developer/Inspector.app" || path === "/Developer/Toolbox.app")
    return { app: "files", path, developer: path.slice(1) } as const;
  if (path === "/projects") return { app: "files", path } as const;
  const project = projects.find((p) => path === "/projects/" + p.id);
  if (project) return { app: "files", path, project } as const;
  const role = experienceIds.find((id) => path === "/experiences/" + id);
  if (role) return { app: "experiences", path, role } as const;
}
export function useDestination() {
  const [target, set] = useState(destination);
  useEffect(() => {
    const change = () => set(destination());
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  return target;
}
