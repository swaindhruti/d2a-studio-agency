import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";

/** The design's easing curves. */
export const EASE = {
  /** cubic-bezier(.2,.9,.25,1): most entrances */
  settle: "d2a-settle",
  /** cubic-bezier(.19,.9,.22,1): text lines and strips rising in */
  line: "d2a-line",
  /** cubic-bezier(.7,0,.2,1): rolls, wipes and the logo flight */
  swing: "d2a-swing",
  /** cubic-bezier(.25,.6,.3,1): slow push on the hero background */
  push: "d2a-push",
  /** The CSS "ease" keyword */
  css: "d2a-css",
} as const;

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP, CustomEase);
  CustomEase.create(EASE.settle, "0.2,0.9,0.25,1");
  CustomEase.create(EASE.line, "0.19,0.9,0.22,1");
  CustomEase.create(EASE.swing, "0.7,0,0.2,1");
  CustomEase.create(EASE.push, "0.25,0.6,0.3,1");
  CustomEase.create(EASE.css, "0.25,0.1,0.25,1");
}

export const MEDIA = {
  motion: "(prefers-reduced-motion: no-preference)",
  reduced: "(prefers-reduced-motion: reduce)",
  hover: "(hover: hover)",
  /** Where services stay put while scrolling. Same query as services.css. */
  pinned:
    "(prefers-reduced-motion: no-preference) and (hover: hover) and (min-width: 821px) and (min-height: 620px)",
} as const;

export const prefersReducedMotion = () =>
  window.matchMedia(MEDIA.reduced).matches;

export { gsap, useGSAP };
