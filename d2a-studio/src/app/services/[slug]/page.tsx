import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { Footer } from "@/components/footer/footer";
import { HeroBackdrop } from "@/components/hero/hero-backdrop";
import { JsonLd } from "@/components/ui/json-ld";
import { RevealScope } from "@/components/ui/reveal-scope";
import { projectHref, projects } from "@/content/projects";
import { servicePage as copy, servicePages } from "@/content/services";
import { hero, serviceHref, site } from "@/content/site";
import { avifSet, webp } from "@/lib/project-images";
import { serviceSchema } from "@/lib/schema";

export const dynamicParams = false;

export function generateStaticParams() {
  return servicePages.map(({ slug }) => ({ slug }));
}

const findService = (slug: string) =>
  servicePages.find((service) => service.slug === slug);

export async function generateMetadata({
  params,
}: PageProps<"/services/[slug]">): Promise<Metadata> {
  const service = findService((await params).slug);
  if (!service) return {};
  const { title, summary, slug } = service;

  return {
    title,
    description: summary,
    alternates: { canonical: serviceHref(slug) },
    openGraph: {
      title,
      description: summary,
      url: serviceHref(slug),
      images: { url: "/opengraph-image.png", width: 1200, height: 630 },
    },
  };
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="sp-block">
      <h2 className="sp-h reveal">{title}</h2>
      <div className="reveal reveal-late">{children}</div>
    </section>
  );
}

/** One service on its own page, so people can find it by searching for it. */
export default async function Page({ params }: PageProps<"/services/[slug]">) {
  const service = findService((await params).slug);
  if (!service) notFound();

  const shown = projects.filter(({ slug }) => service.projects.includes(slug));
  const others = servicePages.filter(({ slug }) => slug !== service.slug);

  return (
    <div className="overflow-x-clip">
      <JsonLd data={serviceSchema(service)} />
      <div className="page-grain" aria-hidden="true" />

      <RevealScope>
        <header id="top" className="hero sp-hero">
          <HeroBackdrop />
          <nav aria-label="Main" className="hero-content sp-nav">
            <Link href="/" className="navlink sp-logo">
              {site.name}
            </Link>
            <Link href="/#work" className="lg lg-glass cs-btn">
              {hero.secondary.label}
            </Link>
          </nav>
          <div className="hero-content sp-intro">
            <h1 className="sp-title">{service.heading}</h1>
            <div className="sp-lead">
              <p>{service.intro}</p>
              <div className="flex flex-wrap gap-3">
                <a href={site.bookHref} className="lg lg-white sp-cta">
                  {copy.email} <span aria-hidden="true">→</span>
                </a>
                <a href={site.whatsappHref} className="navlink lg lg-clear sp-cta">
                  {copy.whatsapp} <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>
          </div>
        </header>

        <main className="sp-body">
          <Block title={copy.offer}>
            <p className="sp-big">{service.description}</p>
            <ul className="sp-list">
              {service.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Block>

          <Block title={copy.fit}>
            <ul className="sp-list">
              {service.fit.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Block>

          {shown.length > 0 && (
            <Block title={copy.work}>
              <ul className="sp-work">
                {shown.map((project) => (
                  <li key={project.slug}>
                    <Link href={projectHref(project.slug)} prefetch={false}>
                      <picture>
                        <source
                          type="image/avif"
                          srcSet={avifSet(project.slug, "home")}
                          sizes="(max-width: 820px) 92vw, 27vw"
                        />
                        <img
                          src={webp(project.slug, "home")}
                          alt={project.alt.home}
                          loading="lazy"
                          decoding="async"
                        />
                      </picture>
                      <h3>{project.name}</h3>
                      <p>{project.summary}</p>
                      <p className="sp-kind">{project.kind}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            </Block>
          )}

          <Block title={copy.hire}>
            <p className="sp-big">{copy.hireIntro}</p>
            <ol className="sp-steps">
              {copy.steps.map(({ title, text }) => (
                <li key={title}>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
          </Block>

          <Block title={copy.tech}>
            <ul className="sp-tech">
              {service.tech.map((name) => (
                <li key={name}>{name}</li>
              ))}
            </ul>
          </Block>

          <Block title={copy.faq}>
            <dl className="sp-faq">
              {service.faq.map(({ question, answer }) => (
                <div key={question}>
                  <dt>{question}</dt>
                  <dd>{answer}</dd>
                </div>
              ))}
            </dl>
          </Block>

          <Block title={copy.more}>
            <ul className="sp-more">
              {others.map(({ slug, heading }) => (
                <li key={slug}>
                  <Link href={serviceHref(slug)} prefetch={false}>
                    {heading} <span aria-hidden="true">→</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Block>
        </main>
        <Footer />
      </RevealScope>
    </div>
  );
}
