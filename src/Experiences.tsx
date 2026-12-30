import { useEffect, useRef } from "react";
import { Share } from "./share";
import { experienceIds, useDestination } from "./destination";
import { useUI } from "./i18n";
import {
  BriefcaseBusiness,
  ChevronDown,
  GraduationCap,
  CodeXml,
} from "lucide-react";
const roles = [
  {
    company: "Satispay",
    role: "Backend Software Engineer",
    dates: "Jan 2023 – Present",
    location: "Milan, Italy",
    Icon: BriefcaseBusiness,
    work: [
      [
        "Business Accounts · 2026 – Present",
        "I build services for payment cards, SEPA transfers and direct debits, instant payments and subscriptions. I integrated Keycloak and Open Policy Agent for access control and worked with product and design teams to identify risks before implementation.",
      ],
      [
        "Employer Welfare · 2024 – 2026",
        "I designed the Flexben backend to handle orders with thousands of employee benefit assignments. I led work on credit lifecycles, wallets and asynchronous processing, then improved reliability after launch. I introduced OpenAPI documentation in CI/CD and mentored engineers through reviews and pairing.",
      ],
      [
        "Onyon integration · 2023 – 2024",
        "I helped migrate the acquired platform from TypeScript on Azure and Kubernetes to Java on AWS. I built and maintained microservices using Lambda, ECS, EC2, RDS, S3, SNS and SQS.",
      ],
    ],
  },
  {
    company: "Freelance",
    role: "Full-stack Engineer",
    dates: "Dec 2019 – Dec 2023",
    location: "Remote, Italy",
    Icon: CodeXml,
    work: [
      [
        "Caffeine",
        "I launched a Chrome extension for sneaker shoppers using JavaScript and Chrome extension APIs. Community feedback and A/B testing helped validate demand within three months.",
      ],
      [
        "Product and support",
        "Custom purchase profiles, multi-account support and restock alerts helped the extension reach roughly 500 monthly active users. I also handled release protection, support and hotfixes within 24 hours.",
      ],
    ],
  },
  {
    company: "University of Bologna",
    role: "Research Fellow",
    dates: "May – Dec 2022",
    location: "Bologna, Italy",
    Icon: GraduationCap,
    work: [
      [
        "Distributed systems",
        "I designed experiments and co-developed research proposals with faculty. My work on practical autoscaling for next-generation internet applications led to a paper at IEEE MetaCom 2023.",
      ],
      [
        "Inabled Cities",
        "I built a Flutter app for a research project on inclusive urban environments.",
      ],
    ],
  },
];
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
