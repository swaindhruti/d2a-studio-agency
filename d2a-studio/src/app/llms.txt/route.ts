import { legalPages } from "@/content/legal";
import { projectHref, projects } from "@/content/projects";
import { servicePage, servicePages } from "@/content/services";
import { brands, faq, serviceHref, site } from "@/content/site";
import { absolute } from "@/lib/schema";

export const dynamic = "force-static";

/** The whole site as plain text, for AI assistants (llmstxt.org). */
export function GET() {
  const text = `# ${site.name}

> ${site.description}

${site.name} is based in India and works with founders and businesses. You can hire it for a single project, the way you would hire a freelancer.

- Website: ${absolute("/")}
- Email: ${site.email}
- Other studio, for brands and creators: ${brands.name}, ${brands.url}

## Services

${servicePages
  .map(
    (service) =>
      `- [${service.heading}](${absolute(serviceHref(service.slug))}): ${service.description} Includes: ${service.items.join("; ")}.`,
  )
  .join("\n")}

## How hiring works

${servicePage.steps.map(({ title, text }, i) => `${i + 1}. ${title}. ${text}`).join("\n")}

## Work

${projects
  .map(
    (project) =>
      `- [${project.name}](${absolute(projectHref(project.slug))}): ${project.summary} ${project.kind}. Live at ${project.url}${project.note ? ` (${project.note})` : ""}`,
  )
  .join("\n")}

## Questions

${faq.items.map(({ question, answer }) => `### ${question}\n\n${answer}`).join("\n\n")}

## Policies

${Object.values(legalPages)
  .map(({ title, href, summary }) => `- [${title}](${absolute(href)}): ${summary}`)
  .join("\n")}
`;
  return new Response(text, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
