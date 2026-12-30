import "./project-shortcut.css";
import { FolderOpen } from "lucide-react";
import { FaJava, FaPython } from "react-icons/fa6";
import { SiTypescript, SiSwift } from "react-icons/si";

import { technologies, about, socials } from "../../content/profile";
import { useUI } from "../../shared/i18n";
import { ArrowUpRight } from "lucide-react";
const icons = {
  Java: FaJava,
  Python: FaPython,
  TypeScript: SiTypescript,
  Swift: SiSwift,
};
export function About() {
  const { t, language } = useUI();
  return (
    <div className="intro">
      <h1 aria-label="hello, i’m Nicolò Bartelucci">
        <code aria-hidden="true">
          <span className="hello">// hello,</span>
          <span className="nameLine">i’m Nicolò Bartelucci</span>
        </code>
      </h1>
      <p>{about}</p>
      <div className="technology">
        <a
          className="projectShortcut"
          lang={language}
          href="#/projects"
          onClick={() => {
            if (location.hash === "#/projects")
              window.dispatchEvent(new HashChangeEvent("hashchange"));
          }}
        >
          <FolderOpen size={16} /> {t("Projects")}
        </a>
        {technologies.map((name) => {
          const Icon = icons[name];
          return (
            <span tabIndex={0} key={name} aria-label={name} role="img">
              <Icon aria-hidden="true" />
              <small>{name}</small>
            </span>
          );
        })}
      </div>
      <div className="social">
        {Object.entries(socials).map(([name, url]) => (
          <a key={name} href={url}>
            {name} <ArrowUpRight size={13} aria-hidden="true" />
          </a>
        ))}
      </div>
    </div>
  );
}
