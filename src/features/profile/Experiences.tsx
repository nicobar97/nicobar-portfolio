import { useNavigate } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { useEffect, useRef } from "react";
import { Share } from "../../shared/share";
import { experienceIds, useAppPath } from "../../shared/destination";
import { useUI } from "../../shared/i18n";
import { roles } from "../../content/roles";
export default function Experiences() {
  const { t } = useUI();
  const path = useAppPath("experiences");
  const navigate = useNavigate();
  const roleId = experienceIds.find((id) => path === "/experiences/" + id);
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!roleId) return;
    const details = section.current?.querySelectorAll("details");
    details?.[experienceIds.indexOf(roleId)]
      .querySelector("summary")
      ?.scrollIntoView({ block: "start" });
  }, [roleId]);
  return (
    <section ref={section} className="career">
      <h2>{t("Experiences")}</h2>
      <p lang="en">
        I build distributed backend systems for fintech products, from technical
        design through deployment and iteration after launch.
      </p>
      {roles.map(({ company, role, dates, location, Icon, work }, i) => (
        <details
          lang="en"
          key={company}
          open={roleId ? roleId === experienceIds[i] : i === 0}
        >
          <summary
            onClick={(event) => {
              if (event.currentTarget.parentElement?.hasAttribute("open")) {
                if (roleId) navigate("/experiences");
              } else {
                event.preventDefault();
                navigate("/experiences/" + experienceIds[i]);
              }
            }}
          >
            <Icon aria-hidden="true" />
            <div>
              <h3>{company}</h3>
              {role}
              <small>
                {dates} · {location}
              </small>
            </div>
            <ChevronDown />
          </summary>
          <div className="highlights">
            <Share path={"experiences/" + experienceIds[i]} />
            {work.map(([title, text]) => (
              <div key={title}>
                <h4>{title}</h4>
                <p lang="en">{text}</p>
              </div>
            ))}
          </div>
        </details>
      ))}
      <h3>{t("Core skills")}</h3>
      <p lang="en">
        Microservices, domain-driven design, API design, databases, cloud
        services, security architecture, agile development and technical
        documentation.
      </p>
      <h3>{t("Languages")}</h3>
      <p lang="en">Italian · Native　 English · C1　 Japanese · A1</p>
    </section>
  );
}
