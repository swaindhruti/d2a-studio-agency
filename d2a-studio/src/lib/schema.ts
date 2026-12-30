import { type Project, projectHref, projects } from "@/content/projects";
import { type ServicePage, servicePages } from "@/content/services";
import { serviceHref, site } from "@/content/site";
import { shareImage } from "@/lib/project-images";

/*
 * Structured data (schema.org): the same facts as on the page, in a form that
 * search engines and AI assistants can read without guessing.
 */

type Thing = Record<string, unknown>;

export const absolute = (path: string) => new URL(path, site.url).href;

const ORGANIZATION = { "@id": absolute("/#organization") };
const WEBSITE = { "@id": absolute("/#website") };

const graph = (...things: Thing[]) => ({
  "@context": "https://schema.org",
  "@graph": things,
});

const questions = (
  path: string,
  items: { question: string; answer: string }[],
): Thing => ({
  "@type": "FAQPage",
  "@id": absolute(`${path}#faq`),
  mainEntity: items.map(({ question, answer }) => ({
    "@type": "Question",
    name: question,
    acceptedAnswer: { "@type": "Answer", text: answer },
  })),
});

const breadcrumb = (name: string, path: string): Thing => ({
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: site.name, item: absolute("/") },
    { "@type": "ListItem", position: 2, name, item: absolute(path) },
  ],
});

export const homeSchema = (
  faq: { question: string; answer: string }[],
): Thing =>
  graph(
    {
      "@type": "Organization",
      ...ORGANIZATION,
      name: site.name,
      url: absolute("/"),
      logo: absolute("/icon.png"),
      image: absolute("/opengraph-image.png"),
      description: site.description,
      email: site.email,
      address: { "@type": "PostalAddress", addressCountry: "IN" },
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "sales",
        email: site.email,
        url: absolute("/#contact"),
      },
      sameAs: site.profiles,
      knowsAbout: servicePages.map(({ heading }) => heading),
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Services",
        itemListElement: servicePages.map((service) => ({
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: service.heading,
            description: service.description,
            url: absolute(serviceHref(service.slug)),
          },
        })),
      },
    },
    {
      "@type": "WebSite",
      ...WEBSITE,
      name: site.name,
      url: absolute("/"),
      inLanguage: "en",
      publisher: ORGANIZATION,
    },
    {
      "@type": "ItemList",
      name: "Selected work",
      itemListElement: projects.map(({ name, slug }, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name,
        url: absolute(projectHref(slug)),
      })),
    },
    questions("/", faq),
  );

export const serviceSchema = (service: ServicePage): Thing => {
  const path = serviceHref(service.slug);
  return graph(
    {
      "@type": "Service",
      "@id": absolute(`${path}#service`),
      name: service.heading,
      serviceType: service.heading,
      description: service.intro,
      url: absolute(path),
      // Repeats the name, so this page makes sense without the home page
      provider: {
        "@type": "Organization",
        ...ORGANIZATION,
        name: site.name,
        url: absolute("/"),
      },
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: service.heading,
        itemListElement: service.items.map((name) => ({
          "@type": "Offer",
          itemOffered: { "@type": "Service", name },
        })),
      },
    },
    questions(path, service.faq),
    breadcrumb(service.heading, path),
  );
};

export const projectSchema = (project: Project): Thing => {
  const path = projectHref(project.slug);
  return graph(
    {
      "@type": "CreativeWork",
      "@id": absolute(`${path}#project`),
      name: project.name,
      headline: `${project.name}: ${project.line}`,
      description: project.summary,
      url: absolute(path),
      image: absolute(shareImage(project.slug)),
      creator: {
        "@type": "Organization",
        ...ORGANIZATION,
        name: site.name,
        url: absolute("/"),
      },
      about: { "@type": "WebSite", name: project.name, url: project.url },
      keywords: [project.services, project.stack].join(" · ").split(" · "),
    },
    breadcrumb(project.name, path),
  );
};
