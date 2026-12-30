import { useMemo, useState } from "react";
import { matchRoutes, useLocation } from "react-router-dom";
import type { AppId } from "../desktop/apps";
import { projects } from "../content/profile";

export const experienceIds = ["satispay", "freelance", "bologna"] as const;
export const tools = {
  "Developer/Inspector.app": "/files/developer/inspector",
  "Developer/Toolbox.app": "/files/developer/toolbox",
} as const;
export function toolPath(file: string) {
  return Object.hasOwn(tools, file)
    ? tools[file as keyof typeof tools]
    : undefined;
}
export const gameRoutes = ["arcade", "snake", "dyno", "tictactoe"] as const;
export const routes: { path: string; app?: AppId }[] = [
  { path: "/" },
  { path: "/settings" },
  { path: "/about", app: "about" },
  { path: "/contact", app: "contact" },
  { path: "/activity", app: "activity" },
  { path: "/activity/personal", app: "activity" },
  { path: "/activity/professional", app: "activity" },
  { path: "/files", app: "files" },
  { path: "/files/developer", app: "files" },
  ...Object.values(tools).map((path) => ({ path, app: "files" as const })),
  { path: "/projects", app: "files" },
  ...projects.map(({ id }) => ({
    path: "/projects/" + id,
    app: "files" as const,
  })),
  { path: "/experiences", app: "experiences" },
  ...experienceIds.map((id) => ({
    path: "/experiences/" + id,
    app: "experiences" as const,
  })),
  { path: "/terminal", app: "terminal" },
  ...gameRoutes.map((id) => ({
    path: "/terminal/" + id,
    app: "terminal" as const,
  })),
];

export function destination(path: string) {
  return matchRoutes(routes, path)?.[0].route;
}

export function useDestination() {
  const { pathname, hash } = useLocation();
  return useMemo(() => {
    const legacy = hash.startsWith("#/") ? hash.slice(1) : "";
    return (
      destination(toolPath(legacy.slice(1)) ?? (legacy || pathname)) ??
      routes[0]
    );
  }, [pathname, hash]);
}

// Background windows retain their last page while another app owns the URL.
export function useAppPath(id: AppId) {
  const route = useDestination();
  const [last, remember] = useState("/" + id);
  if (route.app !== id) return last;
  if (last !== route.path) remember(route.path);
  return route.path;
}
