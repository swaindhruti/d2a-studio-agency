"use client";

import { type ReactNode, useRef } from "react";
import { enterFooter } from "@/lib/entrances";
import { EASE, gsap, MEDIA, useGSAP } from "@/lib/gsap";
import { ScrollTrigger } from "@/lib/scroll-trigger";

const CLEAR = "transform,opacity,filter";

/** Waits until 12% of an element is on screen, then plays it once. */
function onceInView(targets: Element[], play: (el: Element) => void) {
  if (!targets.length) return;
  ScrollTrigger.batch(targets, {
    start: "12% 94%",
    end: "max",
    once: true,
    onEnter: (batch) => batch.forEach(play),
  });
}

/**
 * Runs every scroll reveal on the page, so the sections themselves can stay
 * Server Components. Nothing is hidden until this runs, or with reduced motion.
 */
export function RevealScope({ children }: { children: ReactNode }) {
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MEDIA.motion, () => {
        const all = (selector: string) =>
          gsap.utils.toArray<HTMLElement>(
            scope.current?.querySelectorAll(selector) ?? [],
          );

        const blocks = all(".reveal");
        gsap.set(blocks, { opacity: 0, y: 44, filter: "blur(6px)" });
        onceInView(blocks, (el) =>
          gsap.to(el, {
            opacity: 1,
            y: 0,
            filter: "blur(0px)",
            duration: 1,
            ease: EASE.settle,
            delay: el.classList.contains("reveal-late") ? 0.08 : 0,
            clearProps: CLEAR,
          }),
        );

        all(".foot").forEach((foot) => {
          enterFooter(foot);
          const pauseOffscreen = ({ isActive }: ScrollTrigger) =>
            foot.classList.toggle("is-offscreen", !isActive);
          ScrollTrigger.create({
            trigger: foot,
            start: "top bottom",
            end: "bottom top",
            onToggle: pauseOffscreen,
            onRefresh: pauseOffscreen,
          });
        });
      });

      document.fonts.ready.then(() => ScrollTrigger.refresh());
    },
    { scope },
  );

  return <div ref={scope}>{children}</div>;
}
