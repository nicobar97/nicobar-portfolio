export const socials = {
  GitHub: "https://github.com/nicobar97",
  LinkedIn: "https://www.linkedin.com/in/nicobar/",
  X: "https://x.com/_Nicobar_",
  Instagram: "https://www.instagram.com/nicobar97_/",
  Email: "mailto:nicobar97@gmail.com",
};
const atlasStory =
  "I’m a huge One Piece fan. I built a 3D atlas so I could follow the Straw Hats’ voyage from island to island.";
const kotobaStory =
  "I wanted to get more out of my Japanese lessons on Preply. I built Kotoba to turn my lesson notes into short exercises I could practice between sessions.";

export const technologies = [
  "TypeScript",
  "Java",
  "Python",
  "React",
  "Swift",
  "SwiftUI",
  "Three.js",
] as const;
export const about =
  "Software engineer focused on building full-stack products.";
export const skills =
  "Frontend development · Backend development · System design · Cloud computing";
export const education = [
  "University of Bologna",
  "Master’s degree in Computer Engineering · 2022",
  "Bachelor’s degree in Computer Engineering · 2019",
].join("\n");
export const projectNotes = {
  redline: {
    description: "Native macOS API client",
    url: socials.GitHub + "/redline-api-client",
    stack: "Swift · SwiftUI · OpenAPI",
    origin:
      "Testing an API often means changing examples and request defaults. Redline keeps those edits separate so the original contract stays intact.",
    name: "Redline",
    architecture:
      "The macOS client reads an OpenAPI document and turns its operations into editable requests. Local changes live in a separate OpenAPI Overlay.",
    tradeoff:
      "A new provider spec can replace the original without erasing local edits. When a path disappears, an overlay targeting it needs review.",
  },
  fuda: {
    description: "Trading card scanner and collection tracker",
    url: "https://fudacards.com",
    stack: "Swift · SwiftUI · Web",
    origin:
      "A single card can have several printings. Fuda helps collectors identify the exact one they own before comparing prices.",
    name: "Fuda Cards",
    architecture:
      "The scanner matches cards against a catalog of printings. Collection entries and price comparisons depend on the specific printing, including its language and finish.",
    tradeoff:
      "Two cards with the same name can have very different prices. Checking an ambiguous variant adds a step, but keeps collection values tied to the right card.",
  },
  atlas: {
    description: atlasStory,
    url: "https://straw-hat-atlas.vercel.app",
    source: socials.GitHub + "/straw-hat-atlas",
    stack: "JavaScript · Three.js",
    name: "Straw Hat Atlas",
    origin: atlasStory,
    architecture:
      "The atlas separates locations from visits. A stop in the voyage links the story and cast to a place that can appear on both the globe and the flat chart.",
    tradeoff:
      "Water 7 can appear twice without duplicating its model. Navigation needs to track the visit as well as the island to show the right chapter.",
  },
  kotoba: {
    description: kotobaStory,
    url: "https://kotoba-nihongo-lessons.vercel.app",
    source: socials.GitHub + "/kotoba-nihongo-lessons",
    stack: "React · TypeScript · Vite",
    name: "Kotoba",
    origin: kotobaStory,
    architecture:
      "React and TypeScript turn lesson notes into short practice sessions. Vite builds static files, and the browser stores progress and theme settings.",
    tradeoff:
      "Practice starts without an account or an API request. Progress stays in one browser and can be lost when site data is cleared.",
  },
};
export const guestbook =
  "https://github.com/nicobar97/personal-portfolio-hub/discussions/1";

export const projects = Object.entries(projectNotes).map(([id, project]) => ({
  id,
  ...project,
}));
