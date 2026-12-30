"use client";

import { usePathname } from "next/navigation";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { CaseStudyModal } from "@/components/case-study/case-study-modal";
import { CursorArea } from "@/components/ui/cursor-area";
import { Statement } from "@/components/ui/statement";
import { Strips } from "@/components/ui/strips";
import {
  ProjectScreen,
  ProjectStrips,
} from "@/components/work/project-screen";
import {
  type Project,
  projectHref,
  projects,
  slugFromPath,
} from "@/content/projects";
import { work } from "@/content/site";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { isPlainClick } from "@/lib/is-plain-click";
import {
  createProjectCurtain,
  type ProjectCurtain,
} from "@/lib/project-curtain";
import { loadCover } from "@/lib/project-images";
import { moveProjects, STAGE_MEDIA, stageScroll } from "@/lib/project-stage";

/**
 * Selected work: a statement, then one full screen per project
 * (lib/project-stage.ts). With reduced motion or without JavaScript they
 * simply follow each other. A click opens the case study over this page and changes the
 * URL to the project's own route, so reloading or sharing it opens the full
 * page. (Next.js intercepting routes don't work with a static export.)
 */
export function Work() {
  const urlSlug = slugFromPath(usePathname());
  // Outlives the URL while the modal animates shut
  const [shown, setShown] = useState<string | null>(null);
  if (urlSlug && urlSlug !== shown) setShown(urlSlug);

  const section = useRef<HTMLElement>(null);
  const link = useRef<HTMLAnchorElement>(null);
  const leaving = useRef(false);
  const curtain = useRef<ProjectCurtain | null>(null);
  const opening = useRef(false);

  useGSAP(
    () => {
      const el = section.current;
      if (el) gsap.matchMedia().add(STAGE_MEDIA, () => moveProjects(el));
    },
    { scope: section },
  );

  // The URL moved, so any pending Back has happened
  useEffect(() => {
    leaving.current = false;
  }, [urlSlug]);

  const requestClose = () => {
    // One Back per close, however many times Esc is pressed
    if (leaving.current || !slugFromPath(window.location.pathname)) return;
    leaving.current = true;
    window.history.back();
  };

  /** Covers the screen from height `y` outwards, then opens the case study. */
  const open = async (project: Project, from: HTMLAnchorElement, y: number) => {
    if (opening.current) return;
    opening.current = true;
    link.current = from;

    curtain.current = null;
    if (!prefersReducedMotion()) {
      const cover = loadCover(project.slug);
      const strips = createProjectCurtain(project.palette);
      await strips.cover(document.body, y);
      await cover;
      curtain.current = strips;
    }
    window.history.pushState(null, "", projectHref(project.slug));
    opening.current = false;
  };

  return (
    <>
      <section
        ref={section}
        id="work"
        className="wk"
        style={{ "--scroll": stageScroll(projects.length) } as CSSProperties}
      >
        <Strips className="sv-edge" />
        <div className="wk-track">
          <CursorArea className="wk-stage">
            <div className="wk-statement">
              <Statement text={work.heading} />
            </div>
            {projects.map((project) => {
              const load = () => void loadCover(project.slug);
              return (
                <ProjectScreen
                  key={project.slug}
                  project={project}
                  onClick={(event) => {
                    if (!isPlainClick(event)) return;
                    event.preventDefault();
                    const el = event.currentTarget;
                    const { top, height } = el.getBoundingClientRect();
                    // Enter on the keyboard has no position of its own
                    const y = event.detail ? event.clientY : top + height / 2;
                    void open(project, el, y);
                  }}
                  onPointerEnter={load}
                  onPointerDown={load}
                  onFocus={load}
                />
              );
            })}
            {projects.map(({ slug, palette }) => (
              <ProjectStrips key={slug} palette={palette} />
            ))}
          </CursorArea>
        </div>
      </section>

      {shown && (
        <CaseStudyModal
          slug={shown}
          closing={!urlSlug}
          curtain={curtain}
          onRequestClose={requestClose}
          onClosed={() => {
            setShown(null);
            curtain.current = null;
            link.current?.focus({ preventScroll: true });
          }}
        />
      )}
    </>
  );
}
