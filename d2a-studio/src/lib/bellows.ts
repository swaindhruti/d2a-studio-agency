import { EASE, gsap } from "@/lib/gsap";

type Side = "left" | "right";

/** How unevenly the pleats spread: while they're pulled, and at rest */
const PULLING = 0.075;
const BREATHING = 0.024;

/**
 * The bellows of an accordion: a row of strips squeezed together at one side,
 * which can be pulled open across their container. A wave runs through the
 * pleats, so they bunch up and spread the way real ones do.
 */
export function createBellows(container: HTMLElement) {
  const pleats = [...container.children] as HTMLElement[];
  const state = { open: 0, wave: BREATHING, phase: 0 };
  let side: Side = "left";
  let width = container.clientWidth;

  const render = () => {
    const natural = width / pleats.length;
    const start = side === "left" ? 0 : width * (1 - state.open);
    const edge = (i: number) => {
      const u = i / pleats.length;
      const wave =
        state.wave *
        Math.sin(Math.PI * u) *
        Math.sin(2 * Math.PI * (1.3 * u - state.phase));
      return start + width * state.open * (u + wave);
    };
    // A pixel of overlap keeps the page from showing between pleats
    const overlap = state.open > 0.001 ? 1 : 0;
    pleats.forEach((pleat, i) => {
      const left = edge(i);
      const scale = Math.max(0, edge(i + 1) - left + overlap) / natural;
      pleat.style.transform = `translateX(${(left - i * natural).toFixed(2)}px) scaleX(${scale.toFixed(4)})`;
    });
  };

  const breathe = gsap.to(state, {
    phase: 1,
    duration: 5,
    ease: "none",
    repeat: -1,
    paused: true,
    onUpdate: render,
  });
  const resize = new ResizeObserver(() => {
    width = container.clientWidth;
    render();
  });
  resize.observe(container);
  render();

  return {
    /** Pulls the bellows to `open` (0 to 1), away from the given side. */
    pull(open: number, { from = side, duration = 1 } = {}) {
      // Changing sides halfway would make it jump
      if (state.open < 0.05 || state.open > 0.95) side = from;
      gsap.killTweensOf(state, "open,wave");
      // The wave has to run while the pleats are moving
      if (duration > 0.5) state.wave = PULLING;
      breathe.play().timeScale(4);
      gsap.to(state, { wave: BREATHING, duration: duration * 1.6 });
      return gsap.to(state, {
        open,
        duration,
        ease: open === 1 ? EASE.line : EASE.swing,
        onUpdate: render,
        onComplete: () => {
          if (open === 1) gsap.to(breathe, { timeScale: 1, duration: 1 });
          else breathe.pause();
        },
      });
    },
    /** Rests the breathing while nobody can see it. */
    rest(resting: boolean) {
      if (state.open > 0.5) breathe.paused(resting);
    },
    destroy() {
      resize.disconnect();
      gsap.killTweensOf([state, breathe]);
      breathe.kill();
      pleats.forEach((pleat) => (pleat.style.transform = ""));
    },
  };
}

export type Bellows = ReturnType<typeof createBellows>;
