import { EASE, gsap } from "@/lib/gsap";
import { ScrollTrigger } from "@/lib/scroll-trigger";
import {
  FLAT,
  hideCovered,
  lightWords,
  riseEdge,
  trackHeights,
} from "@/lib/panels";
import { layoutBars, UNITS, VOICE } from "@/lib/service-shapes";

/** Brings the service panels to life. Returns a cleanup. */
export function movePanels(section: HTMLElement, motion: boolean) {
  const q = gsap.utils.selector(section);
  const panels: HTMLElement[] = q(".sv-panel");
  // Panels stick to the screen, so positions are measured on their markers
  const marks: HTMLElement[] = q(".sv-mark");
  // What slides over each panel. After the last one, that's the next section.
  const after = section.closest(".overlap")?.nextElementSibling;
  const covers = [...marks.slice(1), after as HTMLElement | null | undefined];
  const cleanups: (() => void)[] = [];

  panels.forEach((panel, i) => {
    cleanups.push(buildPicture(panel, marks[i], i, motion));
  });

  // How tall each screen is decides where it sticks (services.css)
  const screens = [
    section.previousElementSibling,
    q(".sv-intro")[0],
    ...panels,
  ].filter((el): el is HTMLElement => el instanceof HTMLElement);
  cleanups.push(trackHeights(screens));

  // Tabbing back to a panel that others have covered has to uncover it
  const onFocus = ({ target }: FocusEvent) => {
    if (!(target instanceof Element) || !target.matches(":focus-visible"))
      return;
    const index = panels.findIndex((panel) => panel.contains(target));
    if (index === -1) return;
    if (Math.abs(marks[index].getBoundingClientRect().top) > 8)
      marks[index].scrollIntoView();
  };
  section.addEventListener("focusin", onFocus);
  cleanups.push(() => section.removeEventListener("focusin", onFocus));

  if (motion) {
    const intro = q(".sv-intro")[0];
    riseEdge(intro, section);
    lightWords(section);
    panels.forEach((panel, i) => {
      riseEdge(panel, marks[i]);
      enterCopy(panel, marks[i]);
      if (covers[i]) sinkUnder(panel, covers[i]);
    });
    // The hero is left alone: taking its many layers away and back makes
    // scrolling stutter.
    hideCovered(intro, marks[0]);
    panels.forEach((panel, i) => {
      if (covers[i]) hideCovered(panel, covers[i]);
    });
  }

  return () => cleanups.forEach((cleanup) => cleanup());
}

/** While the next panel covers this one, it drifts up and goes dark. */
function sinkUnder(panel: HTMLElement, next: HTMLElement) {
  gsap
    .timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: next,
        start: "top bottom",
        end: "top top",
        scrub: true,
      },
    })
    .fromTo(panel.querySelector(".sv-in"), { yPercent: 0 }, { yPercent: -22 }, 0)
    .fromTo(panel.querySelector(".sv-shade"), { opacity: 0 }, { opacity: 0.72 }, 0);
}

/** The name rises letter by letter, and the rest of the text follows. */
function enterCopy(panel: HTMLElement, mark: HTMLElement) {
  gsap
    .timeline({
      scrollTrigger: { trigger: mark, start: "top 48%", end: "max", once: true },
    })
    .fromTo(
      panel.querySelectorAll(".lt"),
      { yPercent: 118 },
      {
        yPercent: 0,
        duration: 1,
        ease: EASE.line,
        stagger: { amount: 0.28 },
      },
      0,
    )
    .fromTo(
      panel.querySelectorAll(".sv-line"),
      { opacity: 0, y: 26 },
      {
        opacity: 1,
        y: 0,
        duration: 0.9,
        ease: EASE.settle,
        stagger: 0.06,
        clearProps: "transform,opacity",
      },
      0.2,
    );
}

/** The picture of a service: a flat line of bars that stands up on arrival. */
function buildPicture(
  panel: HTMLElement,
  mark: HTMLElement,
  index: number,
  motion: boolean,
) {
  const stage = panel.querySelector<HTMLElement>(".sv-stage")!;
  const bars = stage.querySelectorAll(".sv-bar");
  const drawing = stage.querySelector(".sv-drawing");
  let standing = !motion;

  const arrange = (animate: boolean) => {
    const layout = layoutBars(index, stage.clientWidth, stage.clientHeight, {
      flat: !standing,
    });
    gsap.to(bars, {
      y: (i: number) => layout[i].y,
      scaleY: (i: number) => layout[i].scaleY,
      duration: animate ? 0.9 : 0,
      ...FLAT,
      ease: EASE.swing,
      stagger: animate ? { each: 0.007, from: "center" } : 0,
      overwrite: true,
    });
  };
  arrange(false);

  let width = stage.clientWidth;
  let height = stage.clientHeight;
  const resize = new ResizeObserver(() => {
    if (width === stage.clientWidth && height === stage.clientHeight) return;
    width = stage.clientWidth;
    height = stage.clientHeight;
    arrange(false);
  });
  resize.observe(stage);

  const loop = motion ? pictureLoop(stage, index) : null;
  if (motion) {
    if (drawing) gsap.set(drawing, { opacity: 0 });
    ScrollTrigger.create({
      trigger: mark,
      start: "top 55%",
      end: "max",
      once: true,
      onEnter: () => {
        standing = true;
        arrange(true);
        // AI agents is only its bars
        if (!drawing) return;
        gsap.to(drawing, {
          opacity: 1,
          duration: 0.5,
          delay: 0.75,
          ease: EASE.css,
        });
      },
    });
    // Moves only while its panel can be seen
    ScrollTrigger.create({
      trigger: mark,
      start: "top 55%",
      end: "+=155%",
      onToggle: ({ isActive }) => loop?.paused(!isActive),
    });
  }

  return () => resize.disconnect();
}

/** The voice speaks, and work runs through the automation. */
function pictureLoop(stage: HTMLElement, index: number) {
  if (index === VOICE) {
    const loop = gsap.timeline({ paused: true });
    stage.querySelectorAll(".sv-wave").forEach((wave) => {
      loop.to(
        wave,
        {
          scaleY: gsap.utils.random(0.35, 0.8),
          duration: gsap.utils.random(0.35, 0.8),
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
        },
        0.9,
      );
    });
    return loop;
  }
  const pulse = stage.querySelector(".sv-pulse");
  if (!pulse) return null;
  return gsap.fromTo(
    pulse,
    { x: -UNITS.width / 2 },
    {
      x: UNITS.width / 2,
      duration: 2.6,
      ease: "none",
      repeat: -1,
      paused: true,
    },
  );
}
