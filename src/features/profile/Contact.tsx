import { useUI } from "../../shared/i18n";
import { card } from "../../content/library";
import { Download } from "lucide-react";
import { socials, guestbook } from "../../content/profile";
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
  const { t } = useUI();
  return (
    <section className="contacts">
      <h2>{t("Get in touch")}</h2>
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
        download="Contact.vcf"
        href={"data:text/vcard;charset=utf-8," + encodeURIComponent(card)}
      >
        <Download size={17} />
        {t("Save contact")}
      </a>
      <a
        className="guestLink"
        href={guestbook}
        target="_blank"
        rel="noopener noreferrer"
      >
        <BookOpen size={19} /> {t("Sign the guestbook")}{" "}
        <ArrowUpRight size={16} />
      </a>
      {__GUESTBOOK_REPLIES__.map(({ author, text }, index) => (
        <blockquote className="guestReply" key={index}>
          <bdi>@{author}</bdi> {text}
        </blockquote>
      ))}
      <p className="guestNote">
        {t("Read messages or leave a public reply on GitHub.")}
      </p>
    </section>
  );
}
