import { GLIDE, partsOf } from "./motion";

interface IntroOptions {
  reducedMotion: boolean;
  /** The curtain is lifting: start the hero's entrance. */
  onExit: () => void;
  /** The curtain is gone and can be unmounted. */
  onDone: () => void;
}

const SKIP_KEYS = ["ArrowDown", "PageDown", " ", "Enter"];
const MIN_DURATION = 1900;
const MAX_WAIT = 15000;

/**
 * Covers the page while the 3D scene builds, then waits for the visitor to
 * scroll, click or press a key. Returns null when there is no intro to play.
 */
export function startIntro(
  root: HTMLElement,
  { reducedMotion, onExit, onDone }: IntroOptions,
) {
  const { part, find, parts } = partsOf(root);
  const curtain = find("intro");
  if (!curtain) return null;
  if (window.scrollY >= 40) {
    onDone();
    return null;
  }

  const letters = parts('[data-part="intro-letter"]');
  const eyebrow = part("intro-eyebrow");
  const bar = part("intro-bar");
  const cue = part("intro-cue");
  const startedAt = performance.now();
  const timers = new Set<ReturnType<typeof setTimeout>>();
  const animations: Animation[] = [];
  let barAnimation: Animation | undefined;
  let state: "loading" | "ready" | "armed" | "leaving" = "loading";
  let exitRequested = false;
  let locked = true;
  let disposed = false;

  const after = (delay: number, run: () => void) => {
    const timer = setTimeout(() => {
      timers.delete(timer);
      run();
    }, delay);
    timers.add(timer);
  };

  const requestExit = () => {
    if (state === "armed") leave();
    else if (state !== "leaving") exitRequested = true;
  };
  const blockScroll = (event: WheelEvent | TouchEvent) => {
    if (event.cancelable) event.preventDefault();
    if (!(event instanceof WheelEvent) || event.deltaY > 0) requestExit();
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (!SKIP_KEYS.includes(event.key)) return;
    event.preventDefault();
    requestExit();
  };

  const scrollRestoration = history.scrollRestoration;
  history.scrollRestoration = "manual";
  window.scrollTo(0, 0);
  document.documentElement.style.overflow = "hidden";
  window.addEventListener("wheel", blockScroll, { passive: false });
  window.addEventListener("touchmove", blockScroll, { passive: false });
  window.addEventListener("keydown", onKeyDown);
  curtain.addEventListener("click", requestExit);

  const unlock = () => {
    if (!locked) return;
    locked = false;
    history.scrollRestoration = scrollRestoration;
    document.documentElement.style.overflow = "";
    window.removeEventListener("wheel", blockScroll);
    window.removeEventListener("touchmove", blockScroll);
    window.removeEventListener("keydown", onKeyDown);
  };

  const sceneReady = () => {
    if (state !== "loading" || disposed) return;
    state = "ready";
    after(Math.max(0, MIN_DURATION - (performance.now() - startedAt)), arm);
  };

  const arm = () => {
    state = "armed";
    if (barAnimation) {
      barAnimation.commitStyles();
      barAnimation.cancel();
    }
    bar.style.transition = "transform 0.6s cubic-bezier(.3,.7,.2,1)";
    requestAnimationFrame(() => {
      bar.style.transform = "scaleX(1)";
    });
    cue.style.transition = "opacity 0.8s ease 0.35s";
    cue.style.opacity = "1";
    if (!reducedMotion) {
      animations.push(
        part("intro-dot").animate(
          [
            { transform: "translateY(-16px)" },
            { transform: "translateY(46px)" },
          ],
          {
            duration: 1600,
            iterations: Infinity,
            easing: "cubic-bezier(.6,0,.3,1)",
          },
        ),
      );
    }
    if (exitRequested) after(450, leave);
  };

  const leave = () => {
    if (state === "leaving") return;
    state = "leaving";
    window.scrollTo(0, 0);
    if (!reducedMotion) {
      curtain.style.pointerEvents = "none";
      letters.forEach((letter, index) =>
        letter.animate(
          [
            { transform: "translate3d(0,0,0) rotate(0deg)" },
            { transform: "translate3d(0,-108%,0) rotate(-5deg)" },
          ],
          {
            duration: 850,
            delay: index * 45,
            easing: "cubic-bezier(.65,0,.3,1)",
            fill: "forwards",
          },
        ),
      );
      for (const element of parts("[data-intro-fade]")) {
        element.animate(
          [{ opacity: getComputedStyle(element).opacity }, { opacity: 0 }],
          { duration: 380, easing: "ease", fill: "forwards" },
        );
      }
      curtain.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 1050,
        delay: 420,
        easing: "cubic-bezier(.45,0,.2,1)",
        fill: "forwards",
      });
    }
    after(reducedMotion ? 0 : 260, onExit);
    after(reducedMotion ? 0 : 1100, unlock);
    after(reducedMotion ? 0 : 1520, () => {
      dispose();
      onDone();
    });
  };

  const dispose = () => {
    disposed = true;
    timers.forEach(clearTimeout);
    timers.clear();
    animations.forEach((animation) => animation.cancel());
    curtain.removeEventListener("click", requestExit);
    unlock();
  };

  const playEntrance = async () => {
    const hidden = [...letters, eyebrow];
    for (const element of hidden) element.style.opacity = "0";
    const serif = getComputedStyle(letters[0]).fontFamily.split(",")[0];
    await Promise.race([
      Promise.all(
        [`400 120px ${serif}`, `italic 400 120px ${serif}`].map((font) =>
          document.fonts.load(font).catch(() => []),
        ),
      ),
      new Promise((resolve) => setTimeout(resolve, 1200)),
    ]);
    for (const element of hidden) element.style.opacity = "";
    if (disposed || state === "leaving") return;

    letters.forEach((letter, index) =>
      letter.animate(
        [
          { opacity: 0, transform: "translate3d(0,105%,0) rotate(8deg)" },
          { opacity: 1, transform: "translate3d(0,0,0) rotate(0deg)" },
        ],
        {
          duration: 1300,
          delay: 80 + index * 75,
          easing: GLIDE,
          fill: "backwards",
        },
      ),
    );
    eyebrow.animate(
      [
        { opacity: 0, letterSpacing: "0.9em", filter: "blur(6px)" },
        { opacity: 1, letterSpacing: "0.32em", filter: "blur(0px)" },
      ],
      { duration: 1400, delay: 650, easing: GLIDE, fill: "backwards" },
    );
    if (state === "armed") return;
    barAnimation = bar.animate(
      [{ transform: "scaleX(0)" }, { transform: "scaleX(0.82)" }],
      {
        duration: 3800,
        delay: 700,
        easing: "cubic-bezier(.25,.6,.25,1)",
        fill: "both",
      },
    );
  };

  after(MAX_WAIT, sceneReady);
  if (!reducedMotion) void playEntrance();

  return { sceneReady, dispose };
}
