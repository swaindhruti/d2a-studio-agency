import { gsap } from "@/lib/gsap";
import { ScrollTrigger } from "@/lib/scroll-trigger";

/** What the landing page's full screens share as they slide over each other. */

/**
 * For rows of many small bars. By default GSAP gives each one its own layer on
 * the graphics card, and handing dozens over and back makes scrolling stutter.
 */
export const FLAT = { force3D: false } as const;

/** Strips in a screen's colours surge ahead of it, the middle ones first. */
export function riseEdge(screen: HTMLElement, mark: HTMLElement) {
  gsap.fromTo(
    screen.querySelectorAll(".sv-edge > span"),
    { scaleY: 0 },
    {
      scaleY: 1,
      duration: 1,
      ease: "sine.inOut",
      ...FLAT,
      stagger: { amount: 1.1, from: "center" },
      scrollTrigger: {
        trigger: mark,
        start: "clamp(top 118%)",
        end: "top 34%",
        // Follows the scroll exactly: easing after it would feel like lag
        scrub: true,
      },
    },
  );
}

/** A statement's words light up one by one as it slides in. */
export function lightWords(section: HTMLElement) {
  gsap.fromTo(
    section.querySelectorAll(".sv-word"),
    { opacity: 0.12 },
    {
      opacity: 1,
      ease: "none",
      stagger: 0.4,
      scrollTrigger: {
        trigger: section,
        start: "top 62%",
        end: "top 5%",
        scrub: true,
      },
    },
  );
}

/**
 * Stops drawing a screen once the next one covers it. A little late, so that
 * it's back in time when someone quickly scrolls up.
 */
export function hideCovered(screen: HTMLElement, next: HTMLElement) {
  ScrollTrigger.create({
    trigger: next,
    start: "top -12%",
    end: "max",
    toggleClass: { targets: screen, className: "is-covered" },
  });
}

/** Keeps --h, which decides where a tall screen sticks. Returns a cleanup. */
export function trackHeights(screens: HTMLElement[]) {
  const measure = new ResizeObserver(() =>
    screens.forEach((el) => el.style.setProperty("--h", `${el.offsetHeight}px`)),
  );
  screens.forEach((el) => measure.observe(el));
  return () => measure.disconnect();
}
