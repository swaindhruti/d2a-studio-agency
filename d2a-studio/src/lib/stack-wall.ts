import { EASE, gsap } from "@/lib/gsap";
import { ScrollTrigger } from "@/lib/scroll-trigger";

/** Seconds between two bricks closing and opening again once the wall stands */
const FLICKER_EVERY = 0.9;
/** How far above its place a brick starts, as a share of the screen height */
const DROP = 0.45;

/** Bricks fall and pile up, open into names, and then never quite sit still. */
export function buildStackWall(cloud: HTMLElement) {
  const bricks = gsap.utils.toArray<HTMLElement>(
    cloud.querySelectorAll(".tw"),
  );
  const stripsOf = (brick: HTMLElement) =>
    brick.querySelectorAll(".tw-brick > span");
  const wordOf = (brick: HTMLElement) => brick.querySelector(".tw-word");
  const standing = new Set<HTMLElement>();

  // While a brick is busy, GSAP moves its strips instead of the hover styles
  const setBusy = (brick: HTMLElement, busy: boolean) => {
    brick.classList.toggle("is-busy", busy);
    if (busy) standing.delete(brick);
    else standing.add(brick);
  };

  bricks.forEach((brick) => {
    setBusy(brick, true);
    gsap.set(brick, { opacity: 0 });
    gsap.set(wordOf(brick), { opacity: 0 });
    gsap.set(stripsOf(brick), { scaleY: 1 });
  });

  const open = (brick: HTMLElement) =>
    gsap.fromTo(
      stripsOf(brick),
      { scaleY: 1, transformOrigin: "50% 0%" },
      {
        scaleY: 0,
        duration: 0.6,
        ease: EASE.swing,
        stagger: { amount: 0.2 },
        clearProps: "transform,transformOrigin",
        immediateRender: false,
        onComplete: () => setBusy(brick, false),
      },
    );

  const drop = (brick: HTMLElement, delay: number) =>
    gsap
      .timeline({ delay })
      .fromTo(
        brick,
        { y: -window.innerHeight * DROP },
        { y: 0, duration: 0.6, ease: "power2.in" },
        0,
      )
      .to(brick, { opacity: 1, duration: 0.15, ease: "none" }, 0)
      // It squashes as it lands, then springs back
      .fromTo(
        brick,
        { scaleY: 1, transformOrigin: "50% 100%" },
        {
          scaleY: 0.72,
          duration: 0.07,
          ease: "power1.out",
          immediateRender: false,
        },
        0.6,
      )
      .to(brick, { scaleY: 1, duration: 0.5, ease: "back.out(3)" }, 0.67)
      .set(wordOf(brick), { clearProps: "opacity" }, 1.15)
      .add(() => {
        gsap.set(brick, { clearProps: "transform,transformOrigin,opacity" });
        open(brick);
      }, 1.2);

  if (cloud.offsetHeight < window.innerHeight * 0.75) {
    // It all fits on screen, so build the wall from the bottom row up
    const rows = [...new Set(bricks.map((el) => el.offsetTop + el.offsetHeight))]
      .sort((a, b) => b - a)
      // Names of different sizes share a baseline but not a bottom edge
      .filter((bottom, i, all) => i === 0 || all[i - 1] - bottom > 24);
    const rowOf = (el: HTMLElement) => {
      const bottom = el.offsetTop + el.offsetHeight;
      const row = rows.findIndex((edge) => bottom > edge - 24);
      return row === -1 ? rows.length - 1 : row;
    };
    ScrollTrigger.create({
      trigger: cloud,
      start: "center 80%",
      end: "max",
      once: true,
      onEnter: () =>
        bricks.forEach((brick) =>
          drop(brick, rowOf(brick) * 0.24 + gsap.utils.random(0, 0.26)),
        ),
    });
  } else {
    // On a phone it's taller than the screen, so bricks fall as you reach them
    ScrollTrigger.batch(bricks, {
      start: "top 88%",
      end: "max",
      once: true,
      onEnter: (batch) =>
        batch.forEach((brick, i) => drop(brick as HTMLElement, i * 0.08)),
    });
  }

  // Now and then a brick closes and opens again
  const onScreen = ScrollTrigger.create({
    trigger: cloud,
    start: "top bottom",
    end: "bottom top",
  });
  let previous: HTMLElement | null = null;
  const flicker = () => {
    timer.restart(true);
    if (!onScreen.isActive || standing.size < bricks.length * 0.8) return;
    // Leave the names alone while someone is pointing at them
    if (cloud.matches(":hover")) return;
    const choices = [...standing].filter((brick) => brick !== previous);
    const brick = gsap.utils.random(choices);
    previous = brick;
    setBusy(brick, true);
    gsap.fromTo(
      stripsOf(brick),
      { scaleY: 0, transformOrigin: "50% 100%" },
      {
        scaleY: 1,
        duration: 0.5,
        ease: EASE.swing,
        stagger: { amount: 0.2 },
        onComplete: () => {
          open(brick);
        },
      },
    );
  };
  const timer = gsap.delayedCall(FLICKER_EVERY, flicker);

  return () => {
    timer.kill();
    bricks.forEach((brick) => brick.classList.remove("is-busy"));
  };
}
