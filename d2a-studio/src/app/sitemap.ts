import type { MetadataRoute } from "next";
import { projectHref, projects } from "@/content/projects";
import { site } from "@/content/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", ...projects.map(({ slug }) => projectHref(slug))].map(
    (path) => ({ url: new URL(path, site.url).href }),
  );
}
