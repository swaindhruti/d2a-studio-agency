/** All copy for the site. Text in [brackets] is a placeholder to fill in. */

export const site = {
  name: "D2A Studio",
  title: "D2A Studio — Web, app and AI agent development in India",
  /** Under the title in search results: at most about 155 characters */
  description:
    "A software studio in India that builds web apps, mobile apps, backends and AI agents for founders. Written scope and a fixed quote before work starts.",
  email: "business@d2astudio.in",
  /** The studio's own pages elsewhere, which confirm to search engines who it is */
  profiles: [
    "https://instagram.com/d2astudio.in",
    "https://www.linkedin.com/company/d2a-studio/",
  ],
  /** NEXT_PUBLIC_SITE_URL overrides this, e.g. for a preview deployment. */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://agency.d2astudio.in",
  bookLabel: "Book a call",
  /** Where "Book a call" and "Discuss your project" go. An email for now. */
  bookHref: `mailto:business@d2astudio.in?subject=${encodeURIComponent("Let's talk about a project")}`,
  /** Opens a WhatsApp chat with the message already written */
  whatsappHref: `https://wa.me/917749977352?text=${encodeURIComponent("Hi D2A Studio, I'd like to talk about a project.")}`,
} as const;

/** The agency's other site, for brands and creators. */
export const brands = {
  name: "D2A Brands",
  url: "https://d2astudio.in",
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
  cta: "Discuss your project",
  list: [
    {
      name: "Web apps",
      slug: "web-app-development",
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
      slug: "mobile-app-development",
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
      slug: "backend-development",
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
      slug: "ai-agent-development",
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
      slug: "dashboard-development",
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
      slug: "business-automation",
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

export const serviceHref = (slug: string) => `/services/${slug}`;

export const work = {
  heading: "Selected work. Live in production.",
  open: "View project",
} as const;

export const caseStudy = {
  back: "All work",
  next: "Next project",
  tryLive: "Try it live",
  client: "Client",
  services: "What we did",
  stack: "Built with",
  live: "Live at",
  idea: "The idea",
  built: "What we built",
} as const;

type FaqItem = {
  question: string;
  answer: string;
  /** Ends the answer with a link to the brands site */
  brandsLink?: boolean;
};

export const faq: { heading: string; items: FaqItem[] } = {
  heading: "Things clients usually ask",
  items: [
    {
      question: "How much will my project cost?",
      answer:
        "Every project is quoted on its own scope. Tell us what you need and you'll get a written scope, a timeline and a fixed quote before any work starts.",
    },
    {
      question: "Can I hire you like a freelancer?",
      answer:
        "Yes. D2A Studio is a software studio in India, and you can hire us for a single project: a web app, a mobile app, a backend or an AI agent. You get a written scope, a fixed quote and weekly updates.",
    },
    {
      question: "How long does a project take?",
      answer:
        "It depends on what we are building. Your quote includes milestones with dates, so you always know when the next piece lands.",
    },
    {
      question: "Who owns the code and designs?",
      answer:
        "You do. Once the project is paid for, the code, designs, accounts and data are all yours, with no lock-in.",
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
        "You get plain-English guides, a walkthrough session and a period of support, which is set out in your quote. Ongoing support is available if you want it.",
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
      links: services.list.map(({ name, slug }) => ({
        label: name,
        href: serviceHref(slug),
      })),
    },
    {
      title: "Studio",
      links: [
        { label: "Work", href: "/#work" },
        { label: "FAQ", href: "/#faq" },
        { label: "Get a quote", href: "#contact" },
        { label: "Blog", href: "#top" },
      ],
    },
    {
      title: "Legal",
      links: [
        { label: "Terms and Conditions", href: "/terms" },
        { label: "Payments", href: "/terms#section-5" },
        { label: "Refund Policy", href: "/refunds" },
        { label: "Privacy Policy", href: "/privacy" },
      ],
    },
  ],
  contact: [
    {
      title: "Follow",
      links: [
        {
          label: "Instagram ↗",
          href: "https://instagram.com/d2astudio.in",
        },
      ],
    },
    {
      title: "Contact",
      links: [
        {
          label: "business@d2astudio.in",
          href: "mailto:business@d2astudio.in",
        },
        { label: "WhatsApp ↗", href: site.whatsappHref },
        { label: "India" },
      ],
    },
  ],
  copyright: "© 2026 D2A Studio. All rights reserved.",
};
