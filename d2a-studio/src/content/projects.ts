/** Colours of the project: behind its images while they load, and on its row. */
type Palette = {
  top: string;
  warm: string;
  mid: string;
  base: string;
  cool: string;
};

/** Its images are in /public/work/<slug>; see lib/project-images.ts. */
export type Project = {
  slug: string;
  name: string;
  line: string;
  /** Who it was made for, shown next to the line */
  kind: string;
  summary: string;
  url: string;
  client: string;
  services: string;
  stack: string;
  idea: string;
  built: string;
  features: string[];
  /** Something visitors should know, such as that a shop is a demo */
  note?: string;
  results: { value: string; label: string }[];
  /** What the three screenshots show */
  alt: { home: string; detail: string; phone: string };
  palette: Palette;
};

const OWN_BUILD = "Our own build";
const CLIENT_WORK = "Client work";

/** Facts and images come from the case studies on d2astudio.in/work. */
export const projects: Project[] = [
  {
    slug: "offtrack",
    name: "Offtrack",
    line: "3D travel site",
    kind: OWN_BUILD,
    summary:
      "A travel site you fly through: scroll, and a small plane carries you from Paris to Japan to Rajasthan.",
    url: "https://offtrack.d2astudio.in",
    client: OWN_BUILD,
    services: "Design · Web app · 3D",
    stack: "Next.js · TypeScript · Three.js · Tailwind CSS",
    idea: "Don't browse trips. Fly to them. Offtrack opens in the sky, and every place has its own page and its own colours: Paris glows at sunset, Japan is pink with blossom, Rajasthan is warm and dusty.",
    built:
      "A real 3D world that runs in the browser and moves as you scroll. First the flight, then the trip, then the plan for each day, all of it with one thumb.",
    features: [
      "A 3D flight that follows the scroll",
      "Three trip pages: Paris, Japan and Rajasthan",
      "A day-by-day plan on a map, with meals and stays",
    ],
    note: "The trips, prices and contact details on the site are samples.",
    results: [
      { value: "3D", label: "world that moves as you scroll" },
      { value: "3", label: "places, each with its own look" },
      { value: "0", label: "things to install" },
    ],
    alt: {
      home: "Offtrack's home page: a plane over a small green planet, and the words Explore the world",
      detail:
        "A trip page, The caravan road, with big pictures of camels in the desert",
      phone: "Offtrack's home page on a phone",
    },
    palette: {
      top: "#F59AB5",
      warm: "#F9C9A0",
      mid: "#8A5AA8",
      base: "#2B1B4A",
      cool: "#E0403A",
    },
  },
  {
    slug: "visus",
    name: "Visus",
    line: "AI-guided eye checks",
    kind: OWN_BUILD,
    summary:
      "A web app for quick eye checks on your own screen, with an AI guide that picks the right tests.",
    url: "https://visus.d2astudio.in/welcome",
    client: OWN_BUILD,
    services: "Design · Web app · AI guide",
    stack: "Next.js · AI guide · Rules engine",
    idea: "Visus begins with a question: what's bothering your eyes? You answer in your own words or by voice, and it plans the check around that.",
    built:
      "An AI guide plans which tests to take. The scores come from fixed rules on the server, and the AI only steps in when the rules can't decide. At the end you get a plain answer and a report to share.",
    features: [
      "Fourteen guided tests for clarity, focus, colour and comfort",
      "A quick calibration that makes every symbol the right size",
      "A Kids mode for ages five and up",
      "A report to share with an optician",
    ],
    note: "Visus is a screening tool, not a diagnosis.",
    results: [
      { value: "14", label: "guided eye tests" },
      { value: "~5 min", label: "for a full check" },
      { value: "5+", label: "years old, with Kids mode" },
    ],
    alt: {
      home: "Visus's home page: Quick eye checks, right in your browser, beside a large blue eye",
      detail: "The eye tests shown as cards, with a filter above them",
      phone: "Visus's home page on a phone",
    },
    palette: {
      top: "#5AA0E8",
      warm: "#A8D0F5",
      mid: "#1F4E8C",
      base: "#06101F",
      cool: "#C9A24A",
    },
  },
  {
    slug: "godhuli",
    name: "Godhuli",
    line: "Jewellery store",
    kind: OWN_BUILD,
    summary:
      "An online jewellery store that changes with the time of day, from the logo to the checkout.",
    url: "https://godhuli.d2astudio.in",
    client: OWN_BUILD,
    services: "Brand · Design · Online store · Dashboard",
    stack: "Next.js · Razorpay",
    idea: "Gold looks different at every hour. Godhuli is the hour before dark, when the dust turns gold, so we built a store that feels like that hour and knows when it's morning too.",
    built:
      "The store reads the visitor's clock and changes its film, its headline and its colours. Behind it, the owner runs orders, refunds, products, stock and photos in one place, without a developer.",
    features: [
      "The logo and brand kit",
      "Three collections with sizes, lengths and live stock",
      "A pincode check, a handwritten note, a wishlist and search",
      "Razorpay checkout, customer accounts and order tracking",
      "An owner dashboard for orders, refunds, products and stock",
    ],
    note: "Godhuli is a demo store. Payments run in test mode, orders aren't shipped, and the pictures were made with AI.",
    results: [
      { value: "3", label: "lights: Morning, Golden Hour and Lagna" },
      { value: "12", label: "pieces, with five photos of each" },
      { value: "1 page", label: "to pay by UPI, card or netbanking" },
    ],
    alt: {
      home: "Godhuli's home page at golden hour: a woman wearing a gold jhumka, and the words Jewellery for the golden hour",
      detail: "The shop, with filters and gold-plated jewellery",
      phone: "Godhuli's home page on a phone",
    },
    palette: {
      top: "#E0A03C",
      warm: "#F6D48A",
      mid: "#7A4A1E",
      base: "#12261A",
      cool: "#1F5A3C",
    },
  },
  {
    slug: "bombay-creamery",
    name: "Bombay Creamery",
    line: "Ice cream brand",
    kind: CLIENT_WORK,
    summary:
      "A website for a premium ice cream brand, built to find the shops and distributors who will sell it.",
    url: "https://bombaycreamery.co",
    client: "Bombay Creamery",
    services: "Design · Website · Enquiry dashboard",
    stack: "Next.js",
    idea: "Sell the business, not the scoop. Bombay Creamery already has the ice cream. This site finds the people who will sell it: shop owners, distributors and super stockists across India.",
    built:
      "One cone holds still while the words change around it, layer by layer, until the next step is right there. The form asks for the city, the pincode, the partnership and the budget, so the team knows who they're calling before they pick up the phone.",
    features: [
      "A scrolling home page",
      "The product range in four groups",
      "A guide to each way of partnering",
      "An enquiry form for the city, pincode, model and budget",
      "An admin page where the team sees every enquiry",
    ],
    results: [
      { value: "3", label: "ways to partner, each explained" },
      { value: "4", label: "ranges: tubs, cones, bars and sticks" },
      { value: "1 form", label: "with everything needed for a first call" },
    ],
    alt: {
      home: "Bombay Creamery's home page: Start your ice cream business, beside tubs of ice cream",
      detail: "The product range: tubs, cones, bars and sticks",
      phone: "Bombay Creamery's home page on a phone",
    },
    palette: {
      top: "#E8B65A",
      warm: "#F7DDA6",
      mid: "#6B3A8A",
      base: "#241038",
      cool: "#8A4FB0",
    },
  },
  {
    slug: "zharnyx",
    name: "Zharnyx",
    line: "Cybersecurity academy",
    kind: CLIENT_WORK,
    summary:
      "The full website for a cybersecurity academy, from the first line to the student login.",
    url: "https://www.zharnyx.com/pricing",
    client: "Zharnyx Academy",
    services: "Design · Website · Student login",
    stack: "Next.js",
    idea: "Serious from the first line. Zharnyx trains people for cybersecurity jobs, so the site is black, red and direct, like the work they train for.",
    built:
      "The home page tells the whole story in order: what you can become, what you'll learn, and how the months go. The course is long, so the page draws it as a line you walk down, from foundation to deployment.",
    features: [
      "A home page that tells the whole story in order",
      "A page for each of the four tracks",
      "Pricing and a blog",
      "Sign-up and login for students",
    ],
    results: [
      { value: "4", label: "tracks: SOC, offensive, cloud and forensics" },
      { value: "1 line", label: "that shows the whole course, month by month" },
      { value: "1 login", label: "for every student" },
    ],
    alt: {
      home: "Zharnyx's home page: Where serious cybersecurity careers begin, beside a red shield",
      detail: "The months of the course, drawn on one line",
      phone: "Zharnyx's home page on a phone",
    },
    palette: {
      top: "#F0322D",
      warm: "#FF7A66",
      mid: "#8A0F14",
      base: "#120507",
      cool: "#C01018",
    },
  },
];

/** In search results and the browser tab, before the studio's name */
export const projectTitle = ({ name, line }: Project) => `${name}: ${line}`;

export const projectHref = (slug: string) => `/work/${slug}`;

/** The project slug in a pathname, or null when it isn't a known case study. */
export function slugFromPath(pathname: string): string | null {
  const slug = /^\/work\/([^/]+)\/?$/.exec(pathname)?.[1];
  return projects.find((project) => project.slug === slug)?.slug ?? null;
}
