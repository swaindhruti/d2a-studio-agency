import { EASE, gsap } from "@/lib/gsap";
import { ScrollTrigger } from "@/lib/scroll-trigger";

/**
 * Projects: strips in the project's own colours cover each row, then lift away
 * while its name rolls up.
 */
export function enterProjects(rows: HTMLElement[]) {
  const parts = rows.map((row) => ({
    strips: row.querySelectorAll(".live-strips > span"),
    name: row.querySelector(".live-name-in"),
    description: row.querySelector(".live-desc"),
  }));
  parts.forEach(({ name, description }) => {
    gsap.set(name, { yPercent: 135 });
    gsap.set(description, { visibility: "hidden" });
  });

  const play = (row: HTMLElement, delay: number) => {
    const { strips, name, description } = parts[rows.indexOf(row)];
    gsap
      .timeline({ delay })
      .fromTo(
        strips,
        { scaleY: 0, transformOrigin: "50% 100%" },
        {
          scaleY: 1,
          duration: 0.55,
          ease: EASE.swing,
          stagger: 0.011,
        },
      )
      // Hidden behind the strips when it changes
      .set(description, { clearProps: "visibility" }, 0.66)
      .fromTo(
        strips,
        { scaleY: 1, transformOrigin: "50% 0%" },
        {
          scaleY: 0,
          duration: 0.6,
          ease: EASE.swing,
          stagger: 0.011,
          immediateRender: false,
        },
        0.72,
      )
      .to(
        name,
        { yPercent: 0, duration: 1, ease: EASE.line, clearProps: "transform" },
        0.86,
      );
  };

  ScrollTrigger.batch(rows, {
    start: "top 86%",
    end: "max",
    once: true,
    onEnter: (batch) =>
      batch.forEach((row, i) => play(row as HTMLElement, i * 0.13)),
  });
}

/**
 * Footer: the strips rise from the middle like a sunrise, then the heading,
 * the links and the big name follow as they come into view.
 */
export function enterFooter(foot: HTMLElement) {
  const q = gsap.utils.selector(foot);
  const once = (trigger: Element, start: string, onEnter: () => void) =>
    ScrollTrigger.create({ trigger, start, end: "max", once: true, onEnter });
  const soft = { opacity: 0, y: 28, filter: "blur(6px)" };
  const settled = {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    duration: 1,
    ease: EASE.settle,
    clearProps: "transform,opacity,filter",
  };

  // The page shows through until the strips have covered it
  gsap.set(foot, { backgroundColor: "transparent" });

  const rise = gsap
    .timeline({ paused: true })
    .fromTo(
      q(".foot-strip"),
      { yPercent: 101 },
      {
        yPercent: 0,
        duration: 1.25,
        ease: EASE.line,
        stagger: { each: 0.012, from: "center" },
      },
      0,
    )
    .from(q(".foot-glow, .grain"), { opacity: 0, duration: 1.2 }, 0.5)
    .fromTo(
      q(".foot-word > span"),
      { yPercent: 115 },
      { yPercent: 0, duration: 1.05, ease: EASE.line, stagger: 0.07 },
      0.95,
    )
    .fromTo(q(".foot-soft"), soft, { ...settled, stagger: 0.1 }, 1.2)
    .set(foot, { clearProps: "backgroundColor" });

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

  // After a jump straight to the footer, wait for the strips to get there
  const afterStrips = (part: gsap.core.Timeline, at: number) => () => {
    gsap.delayedCall(Math.max(0, at - rise.time()), () => part.play());
  };

  once(foot, "top 80%", () => rise.play());
  once(q(".foot-links")[0], "top 92%", afterStrips(links, 1.1));
  once(q(".wordmark")[0], "clamp(top 90%)", afterStrips(name, 1));
}
