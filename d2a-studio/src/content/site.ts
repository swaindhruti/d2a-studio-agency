/** All copy for the site. Text in [brackets] is a placeholder to fill in. */

export const site = {
  name: "D2A Studio",
  title: "D2A Studio — Software studio",
  description:
    "Backends, AI agents and apps for founders who need it live — not just on a roadmap.",
  /** NEXT_PUBLIC_SITE_URL overrides this, e.g. for a preview deployment. */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://d2astudio.in",
  bookLabel: "Book a call",
} as const;

/** The agency's other site, for brands and creators. */
export const brands = {
  name: "D2A Brands",
  url: "https://brands.d2astudio.in",
  navLabel: "Brands",
  doorLabel: "Brands & creators",
  question: "Brand or creator? We have a studio just for you.",
  visit: "Visit D2A Brands",
} as const;

export const nav = [
  { label: "Services", href: "#services" },
  { label: "Work", href: "#work" },
  { label: "FAQ", href: "#faq" },
  { label: "Contact", href: "#contact" },
] as const;

export const hero = {
  introTagline: "A software studio for founders",
  accessibleHeadline:
    "AI agents, backends, web and mobile apps that actually ship.",
  words: ["AI agents", "Backends", "Web apps", "Mobile apps"],
  headlineEnd: "that actually ship.",
  body: "Backends, AI agents and apps for founders who need it live — not just on a roadmap.",
  primary: { label: "Start a project", href: "#contact" },
  secondary: { label: "See our work", href: "#work" },
} as const;

export const services = {
  heading: "Your command. Our agents. We build it all.",
  itemsLabel: "What we can build",
  cta: "Discuss your project",
  list: [
    {
      name: "Web apps",
      description:
        "Fast websites and web products that are easy to find on Google and simple for your team to update.",
      items: [
        "Marketing sites and landing pages",
        "SaaS products and customer portals",
        "Admin panels and internal tools",
        "Booking, ordering and checkout flows",
      ],
    },
    {
      name: "Mobile apps",
      description:
        "One app for iPhone and Android, built once and kept in sync — from first prototype to store launch.",
      items: [
        "Consumer and community apps",
        "Booking, ordering and delivery apps",
        "Companion apps for your product",
        "Store approval and launch support",
      ],
    },
    {
      name: "Backends",
      description:
        "The engine behind your product, built to stay fast and reliable as more customers arrive.",
      items: [
        "APIs and integrations with the tools you use",
        "Payments, subscriptions and billing",
        "Data kept organised, backed up and secure",
        "Hosting and monitoring that catches problems early",
      ],
    },
    {
      name: "AI agents",
      description:
        "Assistants that answer, act and follow up — trained on your own knowledge and working inside the tools you already use.",
      items: [
        "Customer support assistants",
        "Answers from your own documents, with sources",
        "Agents that book, update and follow up for you",
        "Voice and chat assistants for web, mobile and phone",
      ],
    },
    {
      name: "Dashboards",
      description:
        "Your numbers in one place, updated live, so decisions do not wait for a spreadsheet.",
      items: [
        "Sales and business dashboards",
        "Operations and team views",
        "Reports that send themselves",
        "Connected to the tools you already use",
      ],
    },
    {
      name: "Automations",
      description:
        "Hand off the repetitive work so your team can focus on customers.",
      items: [
        "Workflows between your apps",
        "Document and data-entry processing",
        "Alerts and notifications that matter",
        "AI-assisted back-office tasks",
      ],
    },
  ],
} as const;

export const work = {
  heading: "Selected work. Live in production.",
} as const;

export const caseStudy = {
  back: "All work",
  next: "Next project",
  tryLive: "Try it live",
  videoPlaceholder:
    "Product video · replace with a full-screen screen recording",
  client: "Client",
  services: "What we did",
  stack: "Built with",
  timeline: "Timeline",
  problem: "The problem",
  built: "What we built",
} as const;

export type Tech = {
  name: string;
  category: string;
  size: "xs" | "s" | "m" | "l" | "xl";
  /** Seconds before the word fades in: the design's fixed random order. */
  delay: number;
};

export const stackHeading = "Built on the stack you already trust.";

export const stack: Tech[] = [
  { name: "Go", category: "Language", size: "xl", delay: 0.593 },
  { name: "Redis", category: "Database", size: "s", delay: 0.171 },
  { name: "TypeScript", category: "Language", size: "m", delay: 0.034 },
  { name: "MCP", category: "AI & RAG", size: "xs", delay: 1.212 },
  { name: "Kafka", category: "Distributed systems", size: "xl", delay: 0.628 },
  { name: "Expo", category: "Mobile", size: "xs", delay: 0.867 },
  { name: "React", category: "Frontend", size: "m", delay: 0.776 },
  { name: "gRPC", category: "APIs", size: "l", delay: 1.085 },
  { name: "Qdrant", category: "AI & RAG", size: "s", delay: 0.733 },
  { name: "Python", category: "Language", size: "m", delay: 0.266 },
  { name: "WebSockets", category: "Realtime", size: "xs", delay: 0.393 },
  { name: "Next.js", category: "Frontend", size: "xl", delay: 0.547 },
  { name: "Terraform", category: "Cloud & ops", size: "s", delay: 0.91 },
  { name: "NATS", category: "Distributed systems", size: "m", delay: 0.028 },
  { name: "PostgreSQL", category: "Database", size: "l", delay: 0.452 },
  { name: "Embeddings", category: "AI & RAG", size: "xs", delay: 1.27 },
  { name: "Docker", category: "Cloud & ops", size: "m", delay: 0.931 },
  { name: "React Native", category: "Mobile", size: "s", delay: 0.05 },
  { name: "LLM APIs", category: "AI & RAG", size: "l", delay: 0.216 },
  { name: "GraphQL", category: "APIs", size: "xs", delay: 0.175 },
  { name: "AWS", category: "Cloud", size: "m", delay: 1.02 },
  { name: "Protocol Buffers", category: "APIs", size: "s", delay: 0.862 },
  { name: "Kubernetes", category: "Cloud & ops", size: "xl", delay: 0.04 },
  { name: "Tailwind CSS", category: "Styling", size: "xs", delay: 1.049 },
  { name: "pgvector", category: "AI & RAG", size: "m", delay: 1.285 },
  { name: "MongoDB", category: "Database", size: "s", delay: 0.883 },
  { name: "Temporal", category: "Distributed systems", size: "l", delay: 0.735 },
  { name: "JavaScript", category: "Language", size: "xs", delay: 0.117 },
  { name: "Node.js", category: "Backend", size: "m", delay: 0.421 },
  { name: "OpenTelemetry", category: "Observability", size: "s", delay: 0.072 },
  { name: "RabbitMQ", category: "Distributed systems", size: "m", delay: 1.206 },
  { name: "GitHub Actions", category: "CI/CD", size: "xs", delay: 0.755 },
  { name: "Supabase", category: "Backend", size: "l", delay: 0.352 },
];

type FaqItem = {
  question: string;
  answer: string;
  /** Ends the answer with a link to the brands site */
  brandsLink?: boolean;
};

export const faq: { heading: [string, string]; items: FaqItem[] } = {
  heading: ["Things clients", "usually ask"],
  items: [
    {
      question: "How much will my project cost?",
      answer:
        "Every project is quoted on its own scope. Tell us what you need and you'll get a written scope, a timeline and a fixed quote before any work starts.",
    },
    {
      question: "How long does a project take?",
      answer:
        "It depends on what we are building. Your quote includes milestones with dates, so you always know when the next piece lands.",
    },
    {
      question: "Who owns the code and designs?",
      answer:
        "You do. The code, designs, accounts and data are yours from day one, with no lock-in.",
    },
    {
      question: "How will I know how things are going?",
      answer:
        "Every week you get a short update in plain language: what's done, what's next, and a link to try it yourself.",
    },
    {
      question: "Can you work with my existing product or team?",
      answer:
        "Yes. We can pick up an existing codebase, work inside the tools you already use, and fit around your team.",
    },
    {
      question: "Do you work with brands and creators too?",
      answer:
        "Yes, through our other studio. It focuses on brands, creators and Instagram, while this one builds custom software and AI.",
      brandsLink: true,
    },
    {
      question: "What happens after launch?",
      answer:
        "You get plain-English guides, a walkthrough session and [x weeks] of support. Ongoing support is available if you want it.",
    },
    {
      question: "Will you sign an NDA?",
      answer:
        "Yes. We're happy to sign one before you share any details about your idea.",
    },
  ],
};

export type FooterColumn = {
  title: string;
  links: { label: string; href?: string }[];
};

export const footer: {
  heading: string;
  body: string;
  nav: FooterColumn[];
  contact: FooterColumn[];
  copyright: string;
} = {
  heading: "Got an idea? Let's build it.",
  body: "Tell us what you're building. You'll get a scope and a quote before any work starts.",
  nav: [
    {
      title: "Services",
      links: [
        { label: "Backend & APIs", href: "#services" },
        { label: "AI agents", href: "#services" },
        { label: "Web apps", href: "#services" },
        { label: "Mobile apps", href: "#services" },
      ],
    },
    {
      title: "Studio",
      links: [
        { label: "Work", href: "#work" },
        { label: "FAQ", href: "#faq" },
        { label: "Get a quote", href: "#contact" },
        { label: "Blog", href: "#top" },
      ],
    },
    {
      title: "Legal",
      links: [
        { label: "Privacy policy", href: "#top" },
        { label: "Terms", href: "#top" },
      ],
    },
  ],
  contact: [
    {
      title: "Follow",
      links: [
        { label: "GitHub ↗", href: "#top" },
        { label: "LinkedIn ↗", href: "#top" },
        { label: "X ↗", href: "#top" },
      ],
    },
    {
      title: "Contact",
      links: [
        { label: "[your email]", href: "#contact" },
        { label: "[City, Country]" },
      ],
    },
  ],
  copyright: "© 2026 D2A Studio. All rights reserved.",
};
