import { projects, socials, guestbook } from "../../content/profile";
import type { Result } from "./shell";
export function Output({ result }: { result: Result }) {
  switch (result.view) {
    case "guestbook":
      return (
        <a href={guestbook} target="_blank" rel="noopener noreferrer">
          Read the guestbook or leave a public reply on GitHub ↗
        </a>
      );
    case "projects":
      return (
        <>
          <p>Deep dives · projects redline | fuda | atlas | kotoba</p>
          {projects.map(({ name, description, url }) => (
            <div key={name}>
              <a href={url}>{name} ↗</a> — {description}
            </div>
          ))}
          <a href={socials.GitHub + "?tab=repositories"}>All repositories ↗</a>
        </>
      );
    case "contact":
      return (
        <div className="links">
          {Object.entries(socials).map(([name, url]) => (
            <a key={name} href={url}>
              {name} ↗
            </a>
          ))}
        </div>
      );
    default:
      return result.link ? (
        <>
          {result.text}
          <div>
            <a href={result.link} target="_blank" rel="noopener noreferrer">
              Visit project ↗
            </a>
          </div>
        </>
      ) : (
        result.text
      );
  }
}
