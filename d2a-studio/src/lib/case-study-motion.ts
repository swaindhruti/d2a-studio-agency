import { EASE, gsap, MEDIA } from "@/lib/gsap";
import { ScrollTrigger } from "@/lib/scroll-trigger";

/** Longest wait for a screenshot before its strips lift anyway, in seconds */
const PATIENCE = 1.2;

const SOFT = { opacity: 0, y: 30 };
const SETTLED = {
  opacity: 1,
  y: 0,
  duration: 1,
  ease: EASE.settle,
  clearProps: "transform,opacity",
};
const LETTERS_DOWN = { yPercent: 118 };
const LETTERS_UP = { yPercent: 0, duration: 1.05, ease: EASE.line };

/** The first screen: the title rises letter by letter, the rest follows. */
export function enterCaseStudy(root: HTMLElement) {
  gsap.matchMedia().add(MEDIA.motion, () => {
    const q = gsap.utils.selector(root);
    q("[data-enter]").forEach((el: HTMLElement) => {
      gsap.fromTo(
        el,
        // The buttons' CSS transitions would fight the tween
        { ...SOFT, transition: "none" },
        {
          ...SETTLED,
          delay: Number(el.dataset.enter),
          clearProps: "transform,opacity,transition",
        },
      );
    });
    gsap.fromTo(q(".cs-title .lt"), LETTERS_DOWN, {
      ...LETTERS_UP,
      duration: 1.2,
      stagger: { amount: 0.32 },
      delay: 0.35,
    });
  });
}

/**
 * Everything that happens while scrolling down a case study. `scroller` is the
 * modal, which has to be open already so that positions can be measured; a
 * project's own page scrolls the window instead.
 */
export function scrollCaseStudy(root: HTMLElement, scroller?: HTMLElement) {
  gsap.matchMedia().add(MEDIA.motion, () => {
    const q = gsap.utils.selector(root);
    const one = (selector: string): HTMLElement => q(selector)[0];
    let alive = true;

    /** A timeline that plays once, when `trigger` scrolls into view. */
    const enter = (trigger: Element, start = "top 84%", delay = 0) =>
      gsap.timeline({
        delay,
        scrollTrigger: { trigger, scroller, start, end: "max", once: true },
      });
    /** A timeline that follows the scroll position. */
    const follow = (
      trigger: Element,
      start: string,
      end: string,
      scrub: number | true = true,
    ) =>
      gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger, scroller, start, end, scrub },
      });
    /** Neighbours start one after another; stacked on a phone, they don't. */
    const fromLeft = (el: HTMLElement) =>
      (el.offsetLeft / root.offsetWidth) * 0.4;

    // Leaving the first screen: the image lags behind and the text lets go,
    // while strips of the page below rise over them
    follow(one(".cs-stage"), "top top", "bottom top")
      .fromTo(q(".cs-media"), { yPercent: 0 }, { yPercent: 24, duration: 1 }, 0)
      .fromTo(
        q(".cs-hero"),
        { y: 0, opacity: 1 },
        { y: -70, opacity: 0, duration: 0.5 },
        0,
      );
    follow(one(".cs-body"), "clamp(top bottom)", "top 42%", 0.4).fromTo(
      q(".cs-edge > span"),
      { scaleY: 0 },
      {
        scaleY: 1,
        duration: 1,
        ease: "power1.inOut",
        stagger: { amount: 0.9, from: "center" },
      },
    );

    // Client, services, stack and link
    const details = q(".cs-m");
    enter(one(".cs-meta"))
      .fromTo(
        [one(".cs-meta"), ...details],
        { "--draw": 0 },
        { "--draw": 1, duration: 1.2, ease: EASE.swing, stagger: 0.07 },
        0,
      )
      .fromTo(q(".cs-m dt"), SOFT, { ...SETTLED, stagger: 0.09 }, 0.25)
      .fromTo(q(".cs-m dd"), SOFT, { ...SETTLED, stagger: 0.09 }, 0.35);

    // The idea lights up word by word as it's read
    enter(one(".cs-idea")).fromTo(q(".cs-idea .cs-story-h"), SOFT, SETTLED);
    follow(one(".cs-idea-p"), "top 80%", "bottom 52%", 0.3).fromTo(
      q(".cs-word"),
      { opacity: 0.14 },
      { opacity: 1, duration: 1, stagger: 0.3 },
    );

    enter(one(".cs-made")).fromTo(
      q(".cs-made .cs-story-h, .cs-made p"),
      SOFT,
      { ...SETTLED, stagger: 0.12 },
    );
    enter(one(".cs-features"))
      .fromTo(
        q(".cs-features li"),
        { "--draw": 0 },
        { "--draw": 1, duration: 1.1, ease: EASE.swing, stagger: 0.12 },
        0,
      )
      .fromTo(
        q(".cs-features li > span"),
        SOFT,
        { ...SETTLED, stagger: 0.12 },
        0.2,
      );

    // Screenshots: covered by strips in the project's colours, which lift once
    // the picture behind them is ready
    const shots = one(".cs-shots");
    ScrollTrigger.create({
      trigger: shots,
      scroller,
      start: "top 220%",
      end: "max",
      once: true,
      onEnter: () =>
        shots.querySelectorAll("img").forEach((img) => {
          img.loading = "eager";
        }),
    });
    q(".cs-shot").forEach((shot: HTMLElement) => {
      const img = shot.querySelector("img")!;
      const lift = gsap
        .timeline({ paused: true, delay: fromLeft(shot) })
        .fromTo(
          shot.querySelectorAll(".cs-shot-strips > span"),
          { scaleY: 1, transformOrigin: "50% 0%" },
          {
            scaleY: 0,
            duration: 0.95,
            ease: EASE.swing,
            stagger: { amount: 0.32, from: "center" },
          },
          0,
        )
        .fromTo(
          img,
          { scale: 1.14 },
          { scale: 1, duration: 1.7, ease: EASE.settle },
          0.1,
        );
      ScrollTrigger.create({
        trigger: shot,
        scroller,
        start: "top 76%",
        end: "max",
        once: true,
        onEnter: () => {
          const ready = img.decode().catch(() => undefined);
          const enough = new Promise((resolve) =>
            setTimeout(resolve, PATIENCE * 1000),
          );
          void Promise.race([ready, enough]).then(() => {
            if (alive) lift.restart(true);
          });
        },
      });
    });
    // The big one grows to full width; the phone drifts in its frame
    follow(shots, "top bottom", "top 18%").fromTo(
      q(".cs-shot-home"),
      { scale: 0.88 },
      { scale: 1 },
    );
    follow(one(".cs-shot-phone"), "top bottom", "bottom top").fromTo(
      q(".cs-shot-phone img"),
      { yPercent: 7 },
      { yPercent: -7 },
    );

    // Results: the figures roll up
    q(".cs-res").forEach((result: HTMLElement) => {
      enter(result, "top 88%", fromLeft(result))
        .fromTo(
          result,
          { "--draw": 0 },
          { "--draw": 1, duration: 1.1, ease: EASE.swing },
          0,
        )
        .fromTo(
          result.querySelectorAll(".lt"),
          LETTERS_DOWN,
          { ...LETTERS_UP, stagger: 0.05 },
          0.2,
        )
        .fromTo(result.querySelector(".cs-res-l"), SOFT, SETTLED, 0.45);
    });

    // The next project's name, over a skyline in its colours
    enter(one(".cs-next"), "top 90%")
      .fromTo(
        q(".cs-next"),
        { "--draw": 0 },
        { "--draw": 1, duration: 1.2, ease: EASE.swing },
        0,
      )
      .fromTo(q(".cs-next-k"), SOFT, SETTLED, 0.15)
      .fromTo(
        q(".cs-next .lt"),
        LETTERS_DOWN,
        { ...LETTERS_UP, stagger: { amount: 0.3 } },
        0.2,
      )
      .fromTo(
        q(".cs-next-a > span"),
        { x: -50, opacity: 0 },
        { x: 0, opacity: 1, duration: 1, ease: EASE.settle },
        0.5,
      );
    follow(one(".cs-horizon"), "top bottom", "max", 0.4).fromTo(
      q(".cs-horizon > span"),
      { scaleY: 0 },
      {
        scaleY: (_: number, strip: HTMLElement) => Number(strip.dataset.height),
        duration: 1,
        ease: "power1.out",
        stagger: { amount: 0.6, from: "center" },
      },
    );

    return () => {
      alive = false;
    };
  });
}
