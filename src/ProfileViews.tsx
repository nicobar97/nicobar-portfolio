import { FaJava, FaPython, FaReact } from "react-icons/fa6";
import { SiTypescript, SiThreedotjs, SiSwift } from "react-icons/si";
import { Layers, GraduationCap, ChevronDown } from "lucide-react";
import { technologies, education, about, socials, guestbook } from "./profile";
const icons = {
  Java: FaJava,
  Python: FaPython,
  TypeScript: SiTypescript,
  React: FaReact,
  Swift: SiSwift,
  SwiftUI: Layers,
  "Three.js": SiThreedotjs,
};
export function About() {
  return (
    <div className="intro">
      <h1 aria-label="hello, i’m Nicolò Bartelucci">
        <code aria-hidden="true">
          <span className="hello">// hello,</span>
          <span className="nameLine">i’m Nicolò Bartelucci</span>
        </code>
      </h1>
      <p>{about}</p>
      <div className="technology" aria-label="Technology stack">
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
      <details
        className="degree"
        onToggle={(event) => {
          if (event.currentTarget.open)
            event.currentTarget.scrollIntoView({ block: "nearest" });
        }}
      >
        <summary>
          <GraduationCap size={17} />
          Education
          <ChevronDown size={14} />
        </summary>
        <div>{education}</div>
      </details>
      <div className="social">
        {Object.entries(socials).map(([name, url]) => (
          <a key={name} href={url}>
            {name} ↗
          </a>
        ))}
      </div>
    </div>
  );
}
import {
  FaGithub,
  FaLinkedinIn,
  FaXTwitter,
  FaInstagram,
} from "react-icons/fa6";
import { ArrowUpRight, Mail, BookOpen } from "lucide-react";
const profiles = [
  ["GitHub", FaGithub, "nicobar97"],
  ["LinkedIn", FaLinkedinIn, "Nicolò Bartelucci"],
  ["X", FaXTwitter, "@_Nicobar_"],
  ["Instagram", FaInstagram, "@nicobar97_"],
  ["Email", Mail, socials.Email.slice(7)],
] as const;
declare const __GUESTBOOK_REPLIES__: { author: string; text: string }[];
export function Contact() {
  return (
    <section className="contacts">
      <h2>Get in touch</h2>
      <div className="channels">
        {profiles.map(([name, Icon, label]) => (
          <a key={name} href={socials[name]}>
            <span className={"badge " + name}>
              <Icon size={22} aria-hidden="true" />
            </span>
            <div>
              {name}
              <p>{label}</p>
            </div>
            <ArrowUpRight size={17} aria-hidden="true" />
          </a>
        ))}
      </div>
      <a
        className="guestLink"
        href={guestbook}
        target="_blank"
        rel="noopener noreferrer"
      >
        <BookOpen size={19} /> Sign the guestbook <ArrowUpRight size={16} />
      </a>
      {__GUESTBOOK_REPLIES__.map(({ author, text }, index) => (
        <blockquote className="guestReply" key={index}>
          <bdi>@{author}</bdi> {text}
        </blockquote>
      ))}
      <p className="guestNote">
        Read messages or leave a public reply on GitHub.
      </p>
    </section>
  );
}
