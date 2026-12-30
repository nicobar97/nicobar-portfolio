import { now, socials, guestbook } from "./profile";
export function About() {
  return (
    <div className="intro">
      <code>// hello, world</code>
      <h1>
        Nicolò Bartelucci<span>.</span>
      </h1>
      <p>I like solving complex problems and making the result feel simple.</p>
      <details className="now">
        <summary>Now</summary>
        <p>{now}</p>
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
      <p className="guestNote">
        Read messages or leave a public reply on GitHub.
      </p>
    </section>
  );
}
