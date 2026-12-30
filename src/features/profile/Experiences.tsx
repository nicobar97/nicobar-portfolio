import { ChevronDown } from "lucide-react";
import { useEffect, useRef } from "react";
import { Share } from "../../shared/share";
import { experienceIds, useDestination } from "../../shared/destination";
import { useUI } from "../../shared/i18n";
import { roles } from "../../content/roles";
export default function Experiences() {
  const { t } = useUI();
  const target = useDestination();
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    if (target?.app !== "experiences") return;
    const details = section.current?.querySelectorAll("details");
    details?.forEach((el, i) => {
      el.open = experienceIds[i] === target.role;
    });
    details?.[experienceIds.indexOf(target.role)]
      .querySelector("summary")
      ?.scrollIntoView({ block: "start" });
  }, [target]);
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
          open={
            target?.app === "experiences"
              ? target.role === experienceIds[i]
              : i === 0
          }
        >
          <summary>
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
