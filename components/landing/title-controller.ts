import { GLIDE, offsetWithin, partsOf, smoothstep } from "./motion";

interface Letter {
  element: HTMLElement;
  /** Centre of the letter within the title. */
  centerX: number;
  centerY: number;
  x: number;
  y: number;
  scale: number;
}

const OFFSCREEN = -1e5;

/**
 * "Explore the world": leans toward the pointer on a spring, pulls nearby
 * letters in, and breaks apart as the page scrolls toward Paris.
 */
export function startTitle(root: HTMLElement, reducedMotion: boolean) {
  const { part, parts } = partsOf(root);
  const title = part("title");
  const lean = part("title-lean");
  const eyebrow = part("title-eyebrow");
  const [explore, the, world] = parts('[data-part="title-word"]');
  const letterElements = parts('[data-part="title-letter"]');

  let progress = 0;
  let letters: Letter[] | null = null;
  const pointer = { x: OFFSCREEN, y: OFFSCREEN };
  const target = { x: 0, y: 0 };
  const spring = { x: 0, y: 0, vx: 0, vy: 0 };

  const onPointerMove = (event: PointerEvent) => {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    target.x = (event.clientX / window.innerWidth) * 2 - 1;
    target.y = (event.clientY / window.innerHeight) * 2 - 1;
  };
  const onPointerLeave = () => {
    pointer.x = pointer.y = OFFSCREEN;
    target.x = target.y = 0;
  };
  const onResize = () => {
    letters = null;
  };

  const measureLetters = () =>
    letterElements.map((element): Letter => {
      const { left, top } = offsetWithin(element, title);
      return {
        element,
        centerX: left + element.offsetWidth / 2,
        centerY: top + element.offsetHeight / 2,
        x: 0,
        y: 0,
        scale: 1,
      };
    });

  let frame = 0;
  let last = performance.now();
  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const damping = Math.exp(-dt * 9);
    spring.vx = (spring.vx + (target.x - spring.x) * 60 * dt) * damping;
    spring.vy = (spring.vy + (target.y - spring.y) * 60 * dt) * damping;
    spring.x += spring.vx * dt;
    spring.y += spring.vy * dt;
    if (progress > 0.22) return;

    lean.style.transform = `perspective(1100px) translate3d(${(spring.x * 1.8).toFixed(3)}vw,${(spring.y * 1.4).toFixed(3)}vh,0) rotateY(${(spring.x * 7).toFixed(2)}deg) rotateX(${(-spring.y * 6).toFixed(2)}deg)`;

    letters ??= measureLetters();
    const box = title.getBoundingClientRect();
    const reach = Math.max(160, box.width * 0.16);
    const follow = Math.min(1, dt * 10);
    for (const letter of letters) {
      const dx = pointer.x - (box.left + letter.centerX);
      const dy = pointer.y - (box.top + letter.centerY);
      const pull = Math.pow(Math.max(0, 1 - Math.hypot(dx, dy) / reach), 2);
      letter.x += (dx * pull * 0.22 - letter.x) * follow;
      letter.y += (dy * pull * 0.22 - letter.y) * follow;
      letter.scale += (1 + pull * 0.08 - letter.scale) * follow;
      letter.element.style.transform = `translate3d(${letter.x.toFixed(2)}px,${letter.y.toFixed(2)}px,0) scale(${letter.scale.toFixed(4)})`;
    }
  };

  if (!reducedMotion) {
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("resize", onResize);
    frame = requestAnimationFrame(tick);
  }

  return {
    /** Letters blur and rise into place. */
    enter(afterIntro: boolean) {
      if (reducedMotion) return;
      const delay = afterIntro ? 640 : 200;
      eyebrow.animate(
        [
          { opacity: 0, letterSpacing: "0.9em", filter: "blur(8px)" },
          { opacity: 1, letterSpacing: "0.32em", filter: "blur(0px)" },
        ],
        { duration: 1600, delay, easing: GLIDE, fill: "backwards" },
      );
      letterElements.forEach((letter, index) =>
        letter.animate(
          [
            {
              opacity: 0,
              transform: "translate3d(0,0.6em,0) rotate(8deg) scale(0.86)",
              filter: "blur(16px)",
            },
            {
              opacity: 1,
              transform: "translate3d(0,0,0) rotate(0deg) scale(1)",
              filter: "blur(0px)",
            },
          ],
          {
            duration: 1400,
            delay: delay + 220 + index * 60,
            easing: GLIDE,
            fill: "backwards",
          },
        ),
      );
    },

    /** Scroll position through the Paris chapter, 0 to 1. */
    render(paris: number) {
      progress = paris;
      const t = smoothstep(0.015, 0.2, paris);
      title.style.opacity = (1 - smoothstep(0.06, 0.2, paris)).toFixed(3);
      title.style.transform = `translate3d(0,${(-t * 9).toFixed(2)}vh,0) scale(${(1 + t * 0.08).toFixed(4)})`;
      title.style.filter =
        t > 0.002 ? `blur(${(t * 10).toFixed(2)}px)` : "none";
      explore.style.transform = `translate3d(${(-t * 16).toFixed(2)}vw,${(t * 2).toFixed(2)}vh,0) rotate(${(-t * 5).toFixed(2)}deg)`;
      the.style.transform = `translate3d(0,${(-t * 7).toFixed(2)}vh,0) scale(${(1 - t * 0.25).toFixed(3)})`;
      world.style.transform = `translate3d(${(t * 16).toFixed(2)}vw,${(t * 2).toFixed(2)}vh,0) rotate(${(t * 5).toFixed(2)}deg)`;
      eyebrow.style.transform = `translate3d(0,${(-t * 5).toFixed(2)}vh,0)`;
    },

    dispose() {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("resize", onResize);
    },
  };
}
