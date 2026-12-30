import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseStudyPage } from "@/components/case-study/case-study-page";
import { JsonLd } from "@/components/ui/json-ld";
import { projectHref, projects, projectTitle } from "@/content/projects";
import { shareImage } from "@/lib/project-images";
import { projectSchema } from "@/lib/schema";

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

const findProject = (slug: string) =>
  projects.find((project) => project.slug === slug);

export async function generateMetadata({
  params,
}: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = findProject(slug);
  if (!project) return {};

  return {
    title: projectTitle(project),
    description: project.summary,
    alternates: { canonical: projectHref(slug) },
    openGraph: {
      title: projectTitle(project),
      description: project.summary,
      url: projectHref(slug),
      images: {
        url: shareImage(slug),
        width: 1200,
        height: 630,
        alt: project.alt.home,
      },
    },
  };
}

export default async function Page({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const project = findProject(slug);
  if (!project) notFound();

  return (
    <>
      <JsonLd data={projectSchema(project)} />
      <CaseStudyPage slug={slug} />
    </>
  );
}
