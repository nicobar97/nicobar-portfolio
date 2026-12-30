import {
  CircleUserRound,
  TerminalSquare,
  ChartNoAxesColumn,
  Mail,
} from "lucide-react";
import { About, Contact } from "./ProfileViews";
import Activity from "./Activity";
import Terminal from "./Terminal";

export const apps = [
  {
    id: "about",
    color: "#deb8ff",
    name: "About me",
    Icon: CircleUserRound,
    View: About,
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
