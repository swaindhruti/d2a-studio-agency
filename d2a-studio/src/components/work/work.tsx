"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CaseStudyModal } from "@/components/case-study/case-study-modal";
import { CursorArea } from "@/components/ui/cursor-area";
import { Section } from "@/components/ui/section";
import {
  type Project,
  projectHref,
  projects,
  slugFromPath,
} from "@/content/projects";
import { work } from "@/content/site";
import { isPlainClick } from "@/lib/is-plain-click";

const ROW_STRIPS = 44;

/** Cover the row for a moment when it first appears (lib/entrances.ts). */
function RowStrips({ palette }: { palette: Project["palette"] }) {
  const { top, warm, mid, base, cool } = palette;
  return (
    <span className="live-strips" aria-hidden="true">
      {Array.from({ length: ROW_STRIPS }, (_, i) => (
        <span
          key={i}
          style={{
            backgroundImage: `var(--rib), linear-gradient(180deg, ${top}, ${warm} 28%, ${top} 42%, ${mid} 58%, ${base} 76%, ${cool})`,
            backgroundPosition: `0 0, 0 ${(50 + Math.sin(i * 1.7) * 20 + Math.sin(i * 0.37) * 16).toFixed(1)}%`,
          }}
        />
      ))}
    </span>
  );
}

/**
 * Selected work. A click opens the case study over this page and changes the
 * URL to the project's own route, so reloading or sharing it opens the full
 * page. (Next.js intercepting routes don't work with a static export.)
 */
export function Work() {
  const urlSlug = slugFromPath(usePathname());
  // Outlives the URL while the modal animates shut
  const [shown, setShown] = useState<string | null>(null);
  if (urlSlug && urlSlug !== shown) setShown(urlSlug);

  const row = useRef<HTMLAnchorElement>(null);
  const leaving = useRef(false);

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

  return (
    <>
      <Section id="work" heading={work.heading}>
        <CursorArea className="live-list">
          <span className="rule rule-top" aria-hidden="true" />
          {projects.map((project) => (
            <Link
              key={project.slug}
              href={projectHref(project.slug)}
              prefetch={false}
              className="live-row"
              aria-haspopup="dialog"
              onClick={(event) => {
                if (!isPlainClick(event)) return;
                event.preventDefault();
                row.current = event.currentTarget;
                window.history.pushState(null, "", projectHref(project.slug));
              }}
            >
              <span className="live-name">
                <span className="live-name-in">{project.name}</span>
              </span>
              <span className="live-desc">{project.line}</span>
              <span className="rule rule-bottom" aria-hidden="true" />
              <RowStrips palette={project.palette} />
            </Link>
          ))}
        </CursorArea>
      </Section>

      {shown && (
        <CaseStudyModal
          slug={shown}
          closing={!urlSlug}
          row={row}
          onRequestClose={requestClose}
          onClosed={() => {
            setShown(null);
            row.current?.focus({ preventScroll: true });
          }}
        />
      )}
    </>
  );
}
