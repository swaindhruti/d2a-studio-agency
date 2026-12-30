import { faqColors } from "@/lib/faq-colors";
import { EASE, gsap } from "@/lib/gsap";
import { FLAT, hideCovered, riseEdge, trackHeights } from "@/lib/panels";

/**
 * Moves the FAQ. `recolour` sweeps a question's colours over the whole screen,
 * starting from that question.
 */
export function moveFaq(section: HTMLElement, motion: boolean) {
  const q = gsap.utils.selector(section);
  const screen: HTMLElement = q(".fq-screen")[0];
  // From back to front. The one that shows first has to be the frontmost.
  const [shown, ...spare]: HTMLElement[] = q(".fq-strips");
  const layers = [...spare, shown];
  const stopTracking = trackHeights([screen]);

  if (motion) {
    riseEdge(screen, section);
    gsap
      .timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 45%",
          end: "max",
          once: true,
        },
      })
      .fromTo(
        q(".fq-h .lt"),
        { yPercent: 118 },
        {
          yPercent: 0,
          duration: 1.1,
          ease: EASE.line,
          stagger: { amount: 0.4 },
        },
        0,
      )
      .fromTo(
        q(".fq-item"),
        { opacity: 0, y: 26 },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          ease: EASE.settle,
          stagger: 0.05,
          // A leftover transform would move the answers, which are placed
          // against the list
          clearProps: "transform,opacity",
        },
        0.25,
      );
    const footer = section.closest("main")?.nextElementSibling;
    if (footer instanceof HTMLElement) hideCovered(screen, footer);
  }

  const paint = (el: HTMLElement, question: number) =>
    Object.entries(faqColors(question)).forEach(([name, colour]) =>
      el.style.setProperty(name, colour),
    );

  return {
    recolour(question: number, row: HTMLElement) {
      // The strips that rise ahead of the screen should match it
      paint(screen, question);
      // The layer that was painted longest ago goes on top of the others
      layers.push(layers.shift()!);
      layers.forEach((layer, i) => (layer.style.zIndex = `${i}`));
      const next = layers[layers.length - 1];
      paint(next, question);

      const strips = next.children;
      gsap.killTweensOf(strips);
      if (!motion) {
        gsap.set(strips, { scaleY: 1 });
        return;
      }
      const from = row.getBoundingClientRect();
      const y = from.top + from.height / 2 - next.getBoundingClientRect().top;
      gsap.fromTo(
        strips,
        { scaleY: 0, transformOrigin: `50% ${Math.round(y)}px` },
        {
          scaleY: 1,
          duration: 0.7,
          ease: EASE.swing,
          ...FLAT,
          stagger: { amount: 0.35, from: "start" },
        },
      );
    },
    destroy: stopTracking,
  };
}

export type FaqScreen = ReturnType<typeof moveFaq>;
