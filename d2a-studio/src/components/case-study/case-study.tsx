"use client";

import Link from "next/link";
import { Fragment, type MouseEvent, useEffect, useRef } from "react";
import { CaseMedia, CaseShots } from "@/components/case-study/case-media";
import { Letters } from "@/components/ui/letters";
import {
  type Project,
  projectHref,
  projects,
  projectTitle,
  slugFromPath,
} from "@/content/projects";
import { caseStudy, site } from "@/content/site";
import { enterCaseStudy } from "@/lib/case-study-motion";
import { prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { isPlainClick } from "@/lib/is-plain-click";
import {
  createProjectCurtain,
  type ProjectCurtain,
} from "@/lib/project-curtain";
import { loadCover } from "@/lib/project-images";

type CaseStudyProps = {
  slug: string;
  /** "modal" opens over the home page; "page" is the project's own route. */
  mode: "modal" | "page";
  /** Closes the modal. The page links back to the home page instead. */
  onClose?: () => void;
  scrollToTop: () => void;
};

const EDGE_STRIPS = 26;
const HORIZON_STRIPS = 36;

/** A skyline of strips in the next project's colours, where the page ends. */
function Horizon({ palette }: { palette: Project["palette"] }) {
  const { top, warm, mid, base } = palette;
  return (
    <div className="cs-horizon" aria-hidden="true">
      {Array.from({ length: HORIZON_STRIPS }, (_, i) => {
        const height = (
          0.68 +
          Math.sin(i * 0.42) * 0.2 +
          Math.sin(i * 1.7) * 0.1
        ).toFixed(3);
        return (
          <span
            key={i}
            data-height={height}
            style={{
              backgroundImage: `var(--rib), linear-gradient(180deg, ${warm}, ${top} 30%, ${mid} 68%, ${base})`,
              transform: `scaleY(${height})`,
            }}
          />
        );
      })}
    </div>
  );
}

const twoDigits = (n: number) => String(n).padStart(2, "0");

export function CaseStudy({
  slug,
  mode,
  onClose,
  scrollToTop,
}: CaseStudyProps) {
  const root = useRef<HTMLDivElement>(null);
  const curtain = useRef<ProjectCurtain | null>(null);
  const swapping = useRef(false);

  const index = projects.findIndex((item) => item.slug === slug);
  const project = projects[index];
  const next = projects[(index + 1) % projects.length];
  const Title = mode === "page" ? "h1" : "h2";
  const Subtitle = mode === "page" ? "h2" : "h3";

  useEffect(() => {
    const previous = document.title;
    document.title = `${projectTitle(project)} — ${site.name}`;
    return () => {
      document.title = previous;
    };
  }, [project]);

  // The first screen's entrance, replayed for each project. The shells around
  // this component add the scroll animations.
  useGSAP(
    () => {
      const { dataset } = document.documentElement;
      // Loaded so slowly that the text is already showing: leave it there
      const late = dataset.case === "shown";
      if (root.current && !late) enterCaseStudy(root.current);
      delete dataset.case;
    },
    { dependencies: [slug], scope: root, revertOnUpdate: true },
  );

  // Whatever is behind the curtain has changed, so lift it
  useEffect(() => {
    if (!root.current) return;
    curtain.current?.lift(root.current);
    curtain.current = null;
    swapping.current = false;
    // The next one should open just as quickly
    void loadCover(next.slug);
  }, [slug, next.slug]);

  const showNext = async (event: MouseEvent<HTMLAnchorElement>) => {
    if (!isPlainClick(event)) return;
    event.preventDefault();
    const el = root.current;
    if (swapping.current || !el) return;
    swapping.current = true;

    if (!prefersReducedMotion()) {
      const cover = loadCover(next.slug);
      curtain.current = createProjectCurtain(next.palette);
      await curtain.current.cover(el, window.innerHeight);
      await cover;
    }
    // Closed or navigated back while the curtain was rising
    if (!root.current || slugFromPath(window.location.pathname) !== slug) {
      curtain.current?.remove();
      curtain.current = null;
      swapping.current = false;
      return;
    }

    scrollToTop();
    el.focus({ preventScroll: true });
    // The modal keeps one history entry, so Back always returns to the list
    const url = projectHref(next.slug);
    if (mode === "modal") window.history.replaceState(null, "", url);
    else window.history.pushState(null, "", url);
  };

  const backLabel = (
    <>
      <span aria-hidden="true">←</span> {caseStudy.back}
    </>
  );

  return (
    <div ref={root} tabIndex={-1} className="cs-root">
      {/* Keyed, so that every project starts with untouched elements */}
      <section key={`${slug}-stage`} className="cs-stage">
        <CaseMedia project={project} />
        <div className="cs-shade" aria-hidden="true" />

        <div className="cs-top">
          {mode === "modal" ? (
            <button
              type="button"
              className="lg lg-glass cs-btn"
              data-enter="0.3"
              onClick={onClose}
            >
              {backLabel}
            </button>
          ) : (
            <Link
              href="/#work"
              className="lg lg-glass cs-btn"
              data-enter="0.3"
            >
              {backLabel}
            </Link>
          )}
          <span className="cs-count" data-enter="0.36">
            {twoDigits(index + 1)} / {twoDigits(projects.length)}
          </span>
          <Link
            href={projectHref(next.slug)}
            prefetch={false}
            className="lg lg-glass cs-btn"
            data-enter="0.42"
            onClick={showNext}
          >
            {caseStudy.next} <span aria-hidden="true">→</span>
          </Link>
        </div>

        <div className="cs-hero">
          <div className="cs-hero-l">
            <span className="cs-eyebrow" data-enter="0.45">
              {project.line} · {project.kind}
            </span>
            <Title className="cs-title">
              <Letters text={project.name} />
            </Title>
          </div>
          <div className="cs-hero-r">
            <p className="cs-sum" data-enter="0.6">
              {project.summary}
            </p>
            <a
              className="lg lg-white cs-try"
              data-enter="0.68"
              href={project.url}
              target="_blank"
              rel="noopener"
            >
              {caseStudy.tryLive} <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </section>

      <section key={`${slug}-body`} className="cs-body">
        <div className="cs-edge" aria-hidden="true">
          {Array.from({ length: EDGE_STRIPS }, (_, i) => (
            <span key={i} />
          ))}
        </div>
        <div className="cs-wrap">
          <dl className="cs-meta">
            {[
              [caseStudy.client, project.client],
              [caseStudy.services, project.services],
              [caseStudy.stack, project.stack],
            ].map(([term, detail]) => (
              <div key={term} className="cs-m">
                <dt>{term}</dt>
                <dd>{detail}</dd>
              </div>
            ))}
            <div className="cs-m">
              <dt>{caseStudy.live}</dt>
              <dd>
                <a href={project.url} target="_blank" rel="noopener">
                  {new URL(project.url).hostname.replace("www.", "")}{" "}
                  <span aria-hidden="true">↗</span>
                </a>
              </dd>
            </div>
          </dl>
          <div className="cs-idea">
            <Subtitle className="cs-story-h">{caseStudy.idea}</Subtitle>
            <p className="cs-idea-p">
              {project.idea.split(" ").map((word, i) => (
                <Fragment key={i}>
                  {i > 0 && " "}
                  <span className="cs-word">{word}</span>
                </Fragment>
              ))}
            </p>
          </div>
          <div className="cs-made">
            <div>
              <Subtitle className="cs-story-h">{caseStudy.built}</Subtitle>
              <p>{project.built}</p>
            </div>
            <ul className="cs-features">
              {project.features.map((feature) => (
                <li key={feature}>
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>
          <CaseShots project={project} />
          <div className="cs-results">
            {project.results.map((result) => (
              <div key={result.label} className="cs-res">
                <span className="cs-res-n">
                  <Letters text={result.value} />
                </span>
                <span className="cs-res-l">{result.label}</span>
              </div>
            ))}
          </div>
          {project.note && <p className="cs-note">{project.note}</p>}
          <Link
            href={projectHref(next.slug)}
            prefetch={false}
            className="cs-next"
            onClick={showNext}
          >
            <span className="cs-next-k">{caseStudy.next}</span>
            <span className="cs-next-n">
              <Letters text={next.name} />
            </span>
            <span className="cs-next-a" aria-hidden="true">
              <span>→</span>
            </span>
          </Link>
        </div>
        <Horizon palette={next.palette} />
      </section>
    </div>
  );
}
