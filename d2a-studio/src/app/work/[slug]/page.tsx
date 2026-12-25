import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseStudyPage } from "@/components/case-study/case-study-page";
import { projectHref, projects } from "@/content/projects";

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
    title: project.name,
    description: project.summary,
    alternates: { canonical: projectHref(slug) },
    openGraph: {
      title: project.name,
      description: project.summary,
      url: projectHref(slug),
      // Setting openGraph here drops the image inherited from the home page
      images: "/opengraph-image.png",
    },
  };
}

export default async function Page({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  if (!findProject(slug)) notFound();

  return <CaseStudyPage slug={slug} />;
}
