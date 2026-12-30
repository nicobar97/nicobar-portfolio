import { lazy, useState, createElement } from "react";
import { BriefcaseBusiness, FolderOpen } from "lucide-react";
import {
  CircleUserRound,
  TerminalSquare,
  ChartNoAxesColumn,
  Mail,
} from "lucide-react";
import { About } from "../features/profile/About";
import { Contact } from "../features/profile/Contact";
import Activity from "../features/activity/Activity";
import Terminal from "../features/terminal/Terminal";

const Experiences = lazy(() => import("../features/profile/Experiences"));
const loadFiles = () => import("../features/files/Files");
const LazyFiles = lazy(loadFiles);
let readyFiles: Awaited<ReturnType<typeof loadFiles>>["default"] | undefined;

export function warmFiles() {
  if (!readyFiles) void loadFiles().then(
    (module) => { readyFiles = module.default; },
    () => { /* The regular launch path handles unavailable chunks. */ },
  );
}

function Files() {
  // Keep the same component mounted if preloading finishes during a launch.
  const [View] = useState(() => readyFiles ?? LazyFiles);
  return createElement(View);
}
export const apps = [
  {
    id: "about",
    color: "#deb8ff",
    name: "About me",
    Icon: CircleUserRound,
    View: About,
  },
  {
    id: "files",
    color: "#87d3ff",
    name: "Files",
    Icon: FolderOpen,
    View: Files,
  },
  {
    id: "experiences",
    name: "Experiences",
    Icon: BriefcaseBusiness,
    color: "#ffacbb",
    View: Experiences,
  },
  {
    id: "terminal",
    color: "#7fffd6",
    name: "Terminal",
    Icon: TerminalSquare,
    View: Terminal,
  },
  {
    id: "activity",
    color: "#c3f685",
    name: "Activity",
    Icon: ChartNoAxesColumn,
    View: Activity,
  },
  {
    id: "contact",
    color: "#ffcb84",
    name: "Contact",
    Icon: Mail,
    View: Contact,
  },
] as const;
export type AppId = (typeof apps)[number]["id"];
