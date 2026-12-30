import Link from "next/link";
import type { ComponentProps, CSSProperties } from "react";
import { Letters } from "@/components/ui/letters";
import { STRIPS } from "@/components/ui/strips";
import { type Project, projectHref } from "@/content/projects";
import { caseStudy, work } from "@/content/site";
import { avifSet, TALL_SCREEN, webp } from "@/lib/project-images";

const colours = ({ top, warm, mid, base, cool }: Project["palette"]) =>
  ({
    "--top": top,
    "--warm": warm,
    "--mid": mid,
    "--base": base,
    "--cool": cool,
  }) as CSSProperties;

/** One project, filling the screen. The whole of it opens the case study. */
export function ProjectScreen({
  project,
  ...link
}: { project: Project } & Omit<ComponentProps<typeof Link>, "href">) {
  const { slug, name, line, kind, summary, url, palette } = project;
  return (
    <article className="wk-project" style={colours(palette)}>
      <div className="wk-picture" aria-hidden="true">
        {/* The same sources as in loadCover(), so opening it loads nothing new */}
        <picture>
          <source
            type="image/avif"
            media={TALL_SCREEN}
            srcSet={avifSet(slug, "tall")}
            sizes="100vw"
          />
          <source
            type="image/avif"
            srcSet={avifSet(slug, "wide")}
            sizes="100vw"
          />
          <img src={webp(slug, "wide")} alt="" loading="lazy" decoding="async" />
        </picture>
      </div>
      <div className="wk-scrim" aria-hidden="true" />

      <div className="wk-text">
        <h3 className="wk-name">
          <Link
            href={projectHref(slug)}
            prefetch={false}
            className="wk-link"
            aria-haspopup="dialog"
            {...link}
          >
            <Letters text={name} />
          </Link>
        </h3>
        <div className="wk-about">
          <p className="wk-kind wk-line">
            {line}
            <span>{kind}</span>
          </p>
          <p className="wk-summary wk-line">{summary}</p>
          <div className="wk-actions wk-line">
            {/* For the eye: the name above is the link, and covers the screen */}
            <span className="lg lg-white wk-open" aria-hidden="true">
              {work.open} <span>→</span>
            </span>
            <a
              href={url}
              target="_blank"
              rel="noopener"
              className="wk-live"
              aria-label={`${caseStudy.tryLive}: ${name}`}
            >
              {caseStudy.tryLive} <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}

/** Cover the screen while one project takes over from another. */
export function ProjectStrips({ palette }: { palette: Project["palette"] }) {
  return (
    <div
      className="sv-strips wk-strips"
      style={{ "--strips": STRIPS, ...colours(palette) } as CSSProperties}
      aria-hidden="true"
    >
      {Array.from({ length: STRIPS }, (_, i) => (
        <span
          key={i}
          style={{
            backgroundPosition: `0 0, 0 ${(50 + Math.sin(i * 1.7) * 14 + Math.sin(i * 0.23) * 22).toFixed(1)}%`,
          }}
        />
      ))}
    </div>
  );
}
