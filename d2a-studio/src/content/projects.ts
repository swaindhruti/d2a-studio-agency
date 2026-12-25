/** Colours of the animated placeholder shown until a project has a video. */
type Palette = {
  top: string;
  warm: string;
  mid: string;
  base: string;
  cool: string;
  accent: string;
  light: string;
};

export type Project = {
  slug: string;
  name: string;
  line: string;
  year: string;
  /** Path in /public, e.g. "/work/project-one.mp4". Empty shows the placeholder. */
  video: string;
  /** Path in /public to the still shown while the video loads. */
  poster: string;
  /** Shown until the real video's length is known. */
  videoLength: string;
  summary: string;
  url: string;
  client: string;
  services: string;
  stack: string;
  timeline: string;
  problem: string;
  built: string;
  results: { value: string; label: string }[];
  palette: Palette;
};

const placeholders = {
  year: "[2026]",
  video: "",
  poster: "",
  videoLength: "0:42",
  summary: "[One line on what the product does for the people who use it.]",
  url: "#",
  client: "[Client type, e.g. seed-stage startup]",
  timeline: "[x weeks]",
  problem:
    "[What the client needed and why it mattered, in one or two sentences.]",
  built:
    "[What we built, how it works and what made it hard, in two or three sentences.]",
  results: [
    { value: "[x%]", label: "[faster onboarding]" },
    { value: "[x weeks]", label: "[from kickoff to launch]" },
    { value: "[x]", label: "[users in the first month]" },
  ],
};

export const projects: Project[] = [
  {
    ...placeholders,
    slug: "project-one",
    name: "[Project one]",
    line: "[Fintech dashboard]",
    services: "Web app · Backend · Dashboards",
    stack: "Next.js · Go · PostgreSQL",
    palette: {
      top: "#E8605E",
      warm: "#F6A774",
      mid: "#7A3C6A",
      base: "#1C1A47",
      cool: "#3C64A6",
      accent: "#5B3E8E",
      light: "#FAD2A8",
    },
  },
  {
    ...placeholders,
    slug: "project-two",
    name: "[Project two]",
    line: "[AI support agent]",
    services: "AI agents · Backend · Automations",
    stack: "Python · LLM APIs · pgvector",
    palette: {
      top: "#C77DD6",
      warm: "#F2B6D0",
      mid: "#5B2F7A",
      base: "#1A1238",
      cool: "#3E4FB0",
      accent: "#7B3FA0",
      light: "#F8DDEB",
    },
  },
  {
    ...placeholders,
    slug: "project-three",
    name: "[Project three]",
    line: "[Delivery app]",
    services: "Mobile app · Backend",
    stack: "React Native · Node.js · Redis",
    palette: {
      top: "#F27A3A",
      warm: "#F9C25A",
      mid: "#7A3F2E",
      base: "#0B2E35",
      cool: "#1C7A7A",
      accent: "#2E5A6E",
      light: "#FCE6A8",
    },
  },
  {
    ...placeholders,
    slug: "project-four",
    name: "[Project four]",
    line: "[Booking platform]",
    services: "Web app · Mobile app",
    stack: "Next.js · Supabase · Expo",
    palette: {
      top: "#5A8DEE",
      warm: "#9CC8F5",
      mid: "#2C3E7A",
      base: "#0E1838",
      cool: "#3BA7A0",
      accent: "#3E4FB0",
      light: "#CFE6FA",
    },
  },
];

export const projectHref = (slug: string) => `/work/${slug}`;

/** The project slug in a pathname, or null when it isn't a known case study. */
export function slugFromPath(pathname: string): string | null {
  const slug = /^\/work\/([^/]+)\/?$/.exec(pathname)?.[1];
  return projects.find((project) => project.slug === slug)?.slug ?? null;
}
