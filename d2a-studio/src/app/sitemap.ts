import type { MetadataRoute } from "next";
import { legalPages } from "@/content/legal";
import { projectHref, projects } from "@/content/projects";
import { servicePages } from "@/content/services";
import { serviceHref } from "@/content/site";
import { shareImage } from "@/lib/project-images";
import { absolute } from "@/lib/schema";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: absolute("/") },
    ...servicePages.map(({ slug }) => ({ url: absolute(serviceHref(slug)) })),
    ...Object.values(legalPages).map(({ href }) => ({ url: absolute(href) })),
    ...projects.map(({ slug }) => ({
      url: absolute(projectHref(slug)),
      images: [absolute(shareImage(slug))],
    })),
  ];
}
