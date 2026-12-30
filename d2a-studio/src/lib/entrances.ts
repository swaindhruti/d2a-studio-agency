import { EASE, gsap } from "@/lib/gsap";
import { riseEdge } from "@/lib/panels";
import { ScrollTrigger } from "@/lib/scroll-trigger";

/**
 * Footer: the strips rise from the middle like a sunrise, then the heading,
 * the links and the big name follow as they come into view. On the home page
 * its strips follow the scroll, and the sunset rises inside them.
 */
export function enterFooter(foot: HTMLElement) {
  const q = gsap.utils.selector(foot);
  const once = (trigger: Element, start: string, onEnter: () => void) =>
    ScrollTrigger.create({ trigger, start, end: "max", once: true, onEnter });
  const rising = foot.closest<HTMLElement>(".foot-rising");
  const soft = { opacity: 0, y: 28, filter: "blur(6px)" };
  const settled = {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    duration: 1,
    ease: EASE.settle,
    clearProps: "transform,opacity,filter",
  };

  const rise = gsap
    .timeline({ paused: true })
    .fromTo(
      q(rising ? ".foot-sunset" : ".foot-strip"),
      { yPercent: 101 },
      {
        yPercent: 0,
        duration: rising ? 1.6 : 1.25,
        ease: EASE.line,
        stagger: { each: 0.012, from: "center" },
      },
      0,
    )
    .from(q(".foot-glow, .grain"), { opacity: 0, duration: 1.2 }, 0.5);

  const text = gsap
    .timeline({ paused: true })
    .fromTo(
      q(".foot-word > span"),
      { yPercent: 115 },
      { yPercent: 0, duration: 1.05, ease: EASE.line, stagger: 0.07 },
      0,
    )
    .fromTo(q(".foot-soft"), soft, { ...settled, stagger: 0.1 }, 0.25);

  const links = gsap
    .timeline({ paused: true })
    .fromTo(
      q(".foot-rule"),
      { scaleX: 0 },
      { scaleX: 1, duration: 1.2, ease: EASE.swing },
      0,
    )
    .fromTo(q(".foot-col"), soft, { ...settled, stagger: 0.08 }, 0.2);

  const name = gsap
    .timeline({ paused: true })
    .fromTo(
      q(".wm-letter"),
      { yPercent: 115 },
      { yPercent: 0, duration: 1.15, ease: EASE.line, stagger: 0.045 },
      0,
    )
    .fromTo(q(".wm-ask, .foot-copy"), soft, { ...settled, stagger: 0.12 }, 0.5);

  if (rising) {
    riseEdge(rising, rising);
    once(foot, "clamp(top 58%)", () => text.play());
    once(foot, "clamp(top 42%)", () => rise.play());
    once(q(".foot-links")[0], "clamp(top 88%)", () => links.play());
    once(q(".wordmark")[0], "clamp(top 90%)", () => name.play());
    return;
  }

  // The page shows through until the strips have covered it
  gsap.set(foot, { backgroundColor: "transparent" });
  rise.set(foot, { clearProps: "backgroundColor" });
  // After a jump straight to the footer, wait for the strips to get there
  const afterStrips = (part: gsap.core.Timeline, at: number) => () => {
    gsap.delayedCall(Math.max(0, at - rise.time()), () => part.play());
  };
  once(foot, "top 80%", () => {
    rise.play();
    gsap.delayedCall(0.95, () => text.play());
  });
  once(q(".foot-links")[0], "top 92%", afterStrips(links, 1.1));
  once(q(".wordmark")[0], "clamp(top 90%)", afterStrips(name, 1));
}
