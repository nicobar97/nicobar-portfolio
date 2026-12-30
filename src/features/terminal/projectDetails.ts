import { projectNotes } from "../../content/profile";
import { manuals } from "./commands";
import type { Result } from "./shell";
export function projectDetails(args: string[]): Result {
  const text = (value: string) => ({ text: value });
  const usage = () => text(manuals.get("projects") ?? "Try help");
  if (!args.length) return { view: "projects" };
  const query = args.join(" ").toLowerCase().replaceAll("-", " ");
  const hit = Object.entries(projectNotes).find(
    ([key, p]) => key === query || p.name.toLowerCase() === query,
  );
  if (!hit) return usage();
  const project = hit[1];
  return text(
    project.name +
      ("origin" in project ? "\n\n" + project.origin : "") +
      "\n\nArchitecture\n" +
      project.architecture +
      "\n\nTradeoff\n" +
      project.tradeoff,
  );
}
