import { services } from "@/content/site";

type Service = (typeof services.list)[number];

/** The page of one service. What it offers comes from `services` in site.ts. */
type ServiceCopy = {
  /** The page's heading, in the words people search for */
  heading: string;
  /** In search results and the browser tab, before the studio's name */
  title: string;
  /** Under the title in search results: at most about 155 characters */
  summary: string;
  intro: string;
  fit: string[];
  tech: string[];
  /** Slugs of projects that show this service. Only ones that really do. */
  projects: string[];
  faq: { question: string; answer: string }[];
};

const COPY: Record<Service["slug"], ServiceCopy> = {
  "web-app-development": {
    heading: "Web app development",
    title: "Web app development in India",
    summary:
      "Hire D2A Studio to design and build your website, online store, SaaS product or customer portal. Written scope and a fixed quote before work starts.",
    intro:
      "D2A Studio designs and builds websites and web apps for founders and businesses: marketing sites, online stores, SaaS products, customer portals and admin panels. We're a software studio based in India.",
    fit: [
      "You have an idea and need a first version people can use",
      "Your site is slow, hard to update or hard to find on Google",
      "You need a web developer for a project, not a full-time hire",
    ],
    tech: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Node.js", "PostgreSQL", "Supabase"],
    projects: ["zharnyx", "bombay-creamery", "godhuli", "offtrack"],
    faq: [
      {
        question: "What do you build web apps with?",
        answer:
          "Mostly Next.js, React and TypeScript, with Node.js or Go and PostgreSQL behind them. If you already have a codebase, we can work with that.",
      },
      {
        question: "Can you take over a site someone else built?",
        answer:
          "Yes. We can pick up an existing codebase, work inside the tools you already use, and fit around your team.",
      },
      {
        question: "Can customers pay on the site?",
        answer:
          "Yes. Godhuli, the demo jewellery store we built, has a Razorpay checkout for UPI, cards and netbanking. It runs in test mode because the shop is a demo.",
      },
    ],
  },
  "mobile-app-development": {
    heading: "Mobile app development",
    title: "Mobile app development in India",
    summary:
      "Hire D2A Studio to build one app for iPhone and Android with React Native, from first prototype to store launch. Fixed quote before work starts.",
    intro:
      "D2A Studio builds mobile apps for iPhone and Android with React Native and Expo. It's one app, built once and kept in sync, from the first prototype to the launch on the App Store and Google Play.",
    fit: [
      "You want to be on iPhone and Android without paying for two apps",
      "Your web product needs a companion app",
      "You need an app developer for a project, not a full-time hire",
    ],
    tech: ["React Native", "Expo", "TypeScript", "Node.js", "Supabase", "GraphQL"],
    projects: [],
    faq: [
      {
        question: "Do I need separate apps for iPhone and Android?",
        answer:
          "No. We build one app with React Native that runs on both, so there is one codebase to pay for and keep up to date.",
      },
      {
        question: "Do you help with the App Store and Google Play?",
        answer:
          "Yes. We help with store approval and with the launch itself.",
      },
      {
        question: "Can you build the backend for the app too?",
        answer:
          "Yes. Accounts, payments and data need a backend, and we build that as well, so everything comes from one team.",
      },
    ],
  },
  "backend-development": {
    heading: "Backend and API development",
    title: "Backend and API development in India",
    summary:
      "Hire D2A Studio for backends, APIs, payments and integrations in Go, Node.js and Python. Written scope and a fixed quote before any work starts.",
    intro:
      "D2A Studio builds the backend behind your product: APIs, payments, data, integrations and hosting. We work in Go, Node.js and Python, and build it to stay fast and reliable as more customers arrive.",
    fit: [
      "Your product is growing and the backend is starting to struggle",
      "You need to connect payments, tools or partners through an API",
      "You need a backend developer for a project, not a full-time hire",
    ],
    tech: ["Go", "Node.js", "Python", "PostgreSQL", "Redis", "MongoDB", "Kafka", "NATS", "Temporal", "gRPC", "GraphQL", "Docker", "Kubernetes", "Terraform", "AWS"],
    projects: ["godhuli", "zharnyx"],
    faq: [
      {
        question: "Which languages and databases do you use?",
        answer:
          "Go, Node.js and Python, with PostgreSQL, MongoDB and Redis. Larger systems may also need Kafka, NATS, RabbitMQ or Temporal, and gRPC or GraphQL for the APIs.",
      },
      {
        question: "Can you improve a backend that's already running?",
        answer:
          "Yes. We can pick up an existing codebase, work inside the tools you already use, and fit around your team.",
      },
      {
        question: "Do you set up hosting and monitoring?",
        answer:
          "Yes. We use Docker, Kubernetes, Terraform and AWS, with GitHub Actions for releases and OpenTelemetry to catch problems early.",
      },
    ],
  },
  "ai-agent-development": {
    heading: "AI agent development",
    title: "AI agent development in India",
    summary:
      "Hire D2A Studio to build AI agents and chatbots that answer from your own documents, book, update and follow up. Fixed quote before work starts.",
    intro:
      "D2A Studio builds AI agents for businesses: assistants that answer, act and follow up. They use your own knowledge and work inside the tools you already have, by chat or by voice.",
    fit: [
      "Your team answers the same questions every day",
      "You want answers from your own documents, with sources",
      "You need an AI developer for a project, not a full-time hire",
    ],
    tech: ["LLM APIs", "MCP", "Embeddings", "pgvector", "Qdrant", "Python", "TypeScript", "Temporal"],
    projects: ["visus"],
    faq: [
      {
        question: "What can an AI agent do for my business?",
        answer:
          "It can answer customers, find things in your documents, book and update records in the tools you use, and follow up by itself. It can work by chat or by voice, on web, mobile and phone.",
      },
      {
        question: "How do you keep it from making things up?",
        answer:
          "It answers from your own documents and shows its sources. Where a wrong answer would matter, fixed rules decide first. In Visus, our eye-check app, the scores come from rules, and the AI only steps in when the rules can't decide.",
      },
      {
        question: "What do you build AI agents with?",
        answer:
          "LLM APIs, search over your own documents (RAG) with pgvector or Qdrant, and MCP to connect the agent to your tools.",
      },
    ],
  },
  "dashboard-development": {
    heading: "Dashboards and admin panels",
    title: "Dashboard and admin panel development",
    summary:
      "Hire D2A Studio to build dashboards and admin panels that put your sales, orders and operations in one live view. Fixed quote before work starts.",
    intro:
      "D2A Studio builds dashboards and admin panels that put your numbers and your daily work in one place. They update live and connect to the tools you already use, so decisions don't wait for a spreadsheet.",
    fit: [
      "Your numbers live in several tools and spreadsheets",
      "Your team needs one place to manage orders or enquiries",
      "Someone spends hours every week putting reports together",
    ],
    tech: ["Next.js", "React", "TypeScript", "PostgreSQL", "WebSockets", "Node.js"],
    projects: ["godhuli", "bombay-creamery"],
    faq: [
      {
        question: "Can you show me admin panels you've built?",
        answer:
          "For Bombay Creamery we built an admin page where the team sees every enquiry. Godhuli, our demo store, has an owner dashboard for orders, refunds, products and stock.",
      },
      {
        question: "Can it use data from the tools we already have?",
        answer:
          "Yes. We connect the dashboard to the tools you already use, so nobody has to copy numbers across.",
      },
      {
        question: "Can reports be sent automatically?",
        answer:
          "Yes. Reports can send themselves, so your team gets them without having to ask.",
      },
    ],
  },
  "business-automation": {
    heading: "Business automation",
    title: "Business automation services in India",
    summary:
      "Hire D2A Studio to connect your apps and automate data entry, documents, alerts and back-office work. Written scope and a fixed quote first.",
    intro:
      "D2A Studio automates repetitive work for businesses: moving data between apps, processing documents, sending alerts and handling back-office tasks. Your team gets that time back for customers.",
    fit: [
      "Your team copies data from one app into another",
      "Documents or forms are typed in by hand",
      "Things get missed because nobody was told in time",
    ],
    tech: ["Python", "Node.js", "Temporal", "RabbitMQ", "LLM APIs", "MCP", "PostgreSQL"],
    projects: [],
    faq: [
      {
        question: "What kind of work can be automated?",
        answer:
          "Workflows between your apps, data entry, document processing, alerts and many back-office tasks. If someone does it the same way every time, it's worth asking about.",
      },
      {
        question: "Do we have to change the tools we use?",
        answer:
          "No. We connect the apps you already have, so your team can keep working the way it does now.",
      },
      {
        question: "Does every automation need AI?",
        answer:
          "No. Simple rules are cheaper and easier to trust. AI helps when the input is messy, such as reading documents or sorting messages.",
      },
    ],
  },
};

export type ServicePage = Service & ServiceCopy;

export const servicePages: ServicePage[] = services.list.map((service) => ({
  ...service,
  ...COPY[service.slug],
}));

export const servicePage = {
  offer: "What we can build",
  fit: "A good fit if",
  hire: "How hiring us works",
  hireIntro:
    "Thinking of hiring a freelancer? You can hire us for a single project in the same way.",
  steps: [
    {
      title: "Tell us what you need",
      text: "Send an email or a WhatsApp message. We can sign an NDA before you share any details.",
    },
    {
      title: "Get a scope and a fixed quote",
      text: "Both in writing, with milestones and dates, before any work starts.",
    },
    {
      title: "See progress every week",
      text: "A short update in plain language: what's done, what's next, and a link to try it yourself.",
    },
    {
      title: "Own everything",
      text: "Once the project is paid for, the code, designs, accounts and data are all yours.",
    },
  ],
  tech: "What we build it with",
  work: "Projects that show it",
  faq: "Questions about this",
  more: "Other things we build",
  email: "Email us about your project",
  whatsapp: "WhatsApp us",
} as const;
