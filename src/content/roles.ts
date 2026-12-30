import { BriefcaseBusiness, GraduationCap, CodeXml } from "lucide-react";
export const roles = [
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
