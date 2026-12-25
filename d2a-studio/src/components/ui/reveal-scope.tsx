"use client";

import { type ReactNode, useRef } from "react";
import { enterFooter, enterProjects } from "@/lib/entrances";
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

/** Hides `items` until their `container` scrolls in, then fades them up. */
function revealGroup(
  container: Element,
  items: Element[],
  from: { y: number; blur: number; duration: number },
  delay: (item: Element, i: number) => number,
) {
  gsap.set(items, { opacity: 0, y: from.y, filter: `blur(${from.blur}px)` });
  onceInView([container], () =>
    items.forEach((item, i) =>
      gsap.to(item, {
        opacity: 1,
        y: 0,
        filter: "blur(0px)",
        duration: from.duration,
        ease: EASE.settle,
        delay: delay(item, i),
        clearProps: CLEAR,
      }),
    ),
  );
}

/** Draws a list's divider lines in, 70ms apart from top to bottom. */
function drawRules(container: Element, firstDelay: number) {
  const rules = gsap.utils.toArray<Element>(
    container.querySelectorAll(".rule"),
  );
  gsap.set(rules, { scaleX: 0 });
  onceInView([container], () =>
    rules.forEach((rule, i) =>
      gsap.to(rule, {
        scaleX: 1,
        duration: 1.2,
        ease: EASE.swing,
        delay: Math.max(0, firstDelay + i * 0.07),
      }),
    ),
  );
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

        all(".live-list").forEach((list) => {
          enterProjects(gsap.utils.toArray(list.querySelectorAll(".live-row")));
          // The list's top line and the first row's line start together
          drawRules(list, -0.07);
        });

        all(".faq-list").forEach((list) => {
          const items = gsap.utils.toArray<Element>(
            list.querySelectorAll(".faq-item"),
          );
          revealGroup(
            list,
            items,
            { y: 22, blur: 4, duration: 0.9 },
            (_, i) => i * 0.07,
          );
          drawRules(list, 0.07);
        });

        all(".tw-cloud").forEach((cloud) => {
          const words = gsap.utils.toArray<HTMLElement>(
            cloud.querySelectorAll(".tw"),
          );
          revealGroup(
            cloud,
            words,
            { y: 18, blur: 8, duration: 1.1 },
            (word) => Number((word as HTMLElement).dataset.delay),
          );
        });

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
