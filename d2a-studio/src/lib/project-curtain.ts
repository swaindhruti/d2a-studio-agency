import type { Project } from "@/content/projects";
import { EASE, gsap } from "@/lib/gsap";

const STRIPS = 18;

/**
 * Strips in a project's colours that cover the screen, so the page behind can
 * change without being seen, and then lift away. Only transforms move, which
 * keeps it smooth however heavy that page is.
 */
export function createProjectCurtain(palette: Project["palette"]) {
  const { top, warm, mid, base, cool } = palette;
  const curtain = document.createElement("div");
  curtain.className = "cs-curtain";
  curtain.setAttribute("aria-hidden", "true");
  const strips = Array.from({ length: STRIPS }, (_, i) => {
    const strip = document.createElement("span");
    strip.style.backgroundImage = `var(--rib), linear-gradient(180deg, ${top}, ${warm} 24%, ${top} 40%, ${mid} 58%, ${base} 78%, ${cool})`;
    strip.style.backgroundPosition = `0 0, 0 ${(50 + Math.sin(i * 1.7) * 24 + Math.sin(i * 0.37) * 14).toFixed(1)}%`;
    return strip;
  });
  curtain.append(...strips);

  return {
    /** Opens from a line at height `y` until it covers everything. */
    cover(host: HTMLElement, y: number) {
      host.append(curtain);
      return new Promise<void>((resolve) => {
        gsap.fromTo(
          strips,
          { scaleY: 0, transformOrigin: `50% ${Math.round(y)}px` },
          {
            scaleY: 1,
            duration: 0.6,
            ease: EASE.swing,
            stagger: { each: 0.014, from: "center" },
            onComplete: resolve,
          },
        );
      });
    },
    /** Uncovers `host`. It has to be moved there: a modal hides what's outside. */
    lift(host: HTMLElement) {
      host.append(curtain);
      gsap.fromTo(
        strips,
        { yPercent: 0 },
        {
          yPercent: -101,
          duration: 0.85,
          ease: EASE.swing,
          stagger: { each: 0.016, from: "center" },
          // Gives the new page a moment to be painted first
          delay: 0.08,
          onComplete: () => curtain.remove(),
        },
      );
    },
    remove() {
      gsap.killTweensOf(strips);
      curtain.remove();
    },
  };
}

export type ProjectCurtain = ReturnType<typeof createProjectCurtain>;
