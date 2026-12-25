"use client";

import Link from "next/link";
import {
  type MouseEvent,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { CaseMedia } from "@/components/case-study/case-media";
import { PauseIcon, PlayIcon } from "@/components/ui/icons";
import { projectHref, projects, slugFromPath } from "@/content/projects";
import { caseStudy, site } from "@/content/site";
import {
  EASE,
  gsap,
  MEDIA,
  prefersReducedMotion,
  useGSAP,
} from "@/lib/gsap";
import { isPlainClick } from "@/lib/is-plain-click";

type CaseStudyProps = {
  slug: string;
  /** "modal" opens over the home page; "page" is the project's own route. */
  mode: "modal" | "page";
  /** Closes the modal. The page links back to the home page instead. */
  onClose?: () => void;
  scrollToTop: () => void;
};

const CURTAIN_STRIPS = Array.from({ length: 8 }, (_, i) => i);

const twoDigits = (n: number) => String(n).padStart(2, "0");
const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${twoDigits(Math.floor(seconds % 60))}`;

function subscribeToReducedMotion(onChange: () => void) {
  const query = window.matchMedia(MEDIA.reduced);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

export function CaseStudy({
  slug,
  mode,
  onClose,
  scrollToTop,
}: CaseStudyProps) {
  const root = useRef<HTMLDivElement>(null);
  const curtain = useRef<HTMLDivElement>(null);
  const progress = useRef<HTMLSpanElement>(null);
  const swapping = useRef(false);
  /** The page shows its content at once; only later projects animate in. */
  const animateIn = useRef(mode === "modal");

  const reduced = useSyncExternalStore(
    subscribeToReducedMotion,
    prefersReducedMotion,
    () => false,
  );
  const [pausedByUser, setPausedByUser] = useState<boolean | null>(null);
  const [duration, setDuration] = useState<number | null>(null);
  const paused = pausedByUser ?? reduced;

  const index = projects.findIndex((item) => item.slug === slug);
  const project = projects[index];
  const next = projects[(index + 1) % projects.length];
  const Title = mode === "page" ? "h1" : "h2";
  const Subtitle = mode === "page" ? "h2" : "h3";

  useEffect(() => {
    const previous = document.title;
    document.title = `${project.name} — ${site.name}`;
    return () => {
      document.title = previous;
    };
  }, [project.name]);

  // Text entrance, replayed for each project
  useGSAP(
    () => {
      if (!animateIn.current || prefersReducedMotion()) return;

      gsap.utils.toArray<HTMLElement>("[data-enter]").forEach((el) => {
        gsap.fromTo(
          el,
          // The glass buttons' CSS transitions would fight the tween
          { opacity: 0, y: 18, filter: "blur(6px)", transition: "none" },
          {
            opacity: 1,
            y: 0,
            filter: "blur(0px)",
            duration: 0.9,
            ease: EASE.settle,
            delay: Number(el.dataset.enter),
            clearProps: "transform,opacity,filter,transition",
          },
        );
      });
      gsap.fromTo(
        ".cs-t",
        { yPercent: 110 },
        { yPercent: 0, duration: 1.1, ease: EASE.line, delay: 0.62 },
      );
    },
    { dependencies: [slug], scope: root, revertOnUpdate: true },
  );

  // Kept apart from the entrance, which reverts itself when the project changes
  const { contextSafe } = useGSAP({ scope: root });

  const showNext = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!isPlainClick(event)) return;
    event.preventDefault();
    if (swapping.current) return;

    const swap = () => {
      // Closed or navigated back while the curtain was rising
      if (!slugFromPath(window.location.pathname)) return;
      animateIn.current = true;
      setPausedByUser(null);
      setDuration(null);
      scrollToTop();
      root.current?.focus({ preventScroll: true });
      // The modal keeps one history entry, so Back always returns to the list
      const url = projectHref(next.slug);
      if (mode === "modal") window.history.replaceState(null, "", url);
      else window.history.pushState(null, "", url);
    };

    if (prefersReducedMotion()) {
      swap();
      return;
    }

    swapping.current = true;
    contextSafe(() => {
      const strips = gsap.utils.toArray<HTMLElement>(
        curtain.current?.children ?? [],
      );
      const wipe = { duration: 0.48, ease: EASE.swing, stagger: 0.035 };
      gsap
        .timeline({ onComplete: () => void (swapping.current = false) })
        .set(curtain.current, { visibility: "visible" }, 0)
        .fromTo(strips, { yPercent: 100 }, { yPercent: 0, ...wipe }, 0)
        .call(swap, [], 0.48)
        .to(strips, { yPercent: -100, ...wipe }, 0.52)
        .set(curtain.current, { visibility: "hidden" });
    })();
  };

  const backLabel = (
    <>
      <span aria-hidden="true">←</span> {caseStudy.back}
    </>
  );

  return (
    <div
      ref={root}
      tabIndex={-1}
      className={paused ? "cs-root cs-paused" : "cs-root"}
    >
      <section className="cs-stage">
        <CaseMedia
          project={project}
          paused={paused}
          progress={progress}
          onDuration={setDuration}
        />
        <div className="cs-shade" aria-hidden="true" />

        <div className="cs-top">
          {mode === "modal" ? (
            <button
              type="button"
              className="lg lg-glass cs-btn"
              data-enter="0.55"
              onClick={onClose}
            >
              {backLabel}
            </button>
          ) : (
            <Link
              href="/#work"
              className="lg lg-glass cs-btn"
              data-enter="0.55"
            >
              {backLabel}
            </Link>
          )}
          <span className="cs-count" data-enter="0.62">
            {twoDigits(index + 1)} / {twoDigits(projects.length)}
          </span>
          <Link
            href={projectHref(next.slug)}
            prefetch={false}
            className="lg lg-glass cs-btn"
            data-enter="0.69"
            onClick={showNext}
          >
            {caseStudy.next} <span aria-hidden="true">→</span>
          </Link>
        </div>

        <div className="cs-hero">
          <div className="cs-hero-l">
            <span className="cs-eyebrow" data-enter="0.7">
              {project.line} · {project.year}
            </span>
            <Title className="cs-title">
              <span className="cs-mask">
                <span className="cs-t">{project.name}</span>
              </span>
            </Title>
          </div>
          <div className="cs-hero-r">
            <p className="cs-sum" data-enter="0.95">
              {project.summary}
            </p>
            <a
              className="lg lg-white cs-try"
              data-enter="1.05"
              href={project.url}
              target="_blank"
              rel="noopener"
            >
              {caseStudy.tryLive} <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>

        <div className="cs-ctrl" data-enter="1.1">
          <button
            type="button"
            className="cs-play"
            aria-label={paused ? "Play video" : "Pause video"}
            onClick={() => setPausedByUser(!paused)}
          >
            {paused ? <PlayIcon size={14} /> : <PauseIcon size={14} />}
          </button>
          <span className="cs-prog" aria-hidden="true">
            <span
              key={project.slug}
              ref={progress}
              className={
                project.video ? "cs-prog-bar" : "cs-prog-bar is-placeholder"
              }
            />
          </span>
          <span className="cs-time" aria-hidden="true">
            {duration ? clock(duration) : project.videoLength}
          </span>
        </div>
      </section>

      <section className="cs-body">
        <div className="cs-wrap">
          <dl className="cs-meta">
            {[
              [caseStudy.client, project.client],
              [caseStudy.services, project.services],
              [caseStudy.stack, project.stack],
              [caseStudy.timeline, project.timeline],
            ].map(([term, detail]) => (
              <div key={term} className="cs-m">
                <dt>{term}</dt>
                <dd>{detail}</dd>
              </div>
            ))}
          </dl>
          <div className="cs-story">
            <div>
              <Subtitle className="cs-story-h">{caseStudy.problem}</Subtitle>
              <p>{project.problem}</p>
            </div>
            <div>
              <Subtitle className="cs-story-h">{caseStudy.built}</Subtitle>
              <p>{project.built}</p>
            </div>
          </div>
          <div className="cs-results">
            {project.results.map((result) => (
              <div key={result.label} className="cs-res">
                <span className="cs-res-n">{result.value}</span>
                <span className="cs-res-l">{result.label}</span>
              </div>
            ))}
          </div>
          <Link
            href={projectHref(next.slug)}
            prefetch={false}
            className="cs-next"
            onClick={showNext}
          >
            <span className="cs-next-k">{caseStudy.next}</span>
            <span className="cs-next-n">{next.name}</span>
            <span className="cs-next-a" aria-hidden="true">
              →
            </span>
          </Link>
        </div>
      </section>

      <div ref={curtain} className="cs-curtain" aria-hidden="true">
        {CURTAIN_STRIPS.map((i) => (
          <span key={i} />
        ))}
      </div>
    </div>
  );
}
