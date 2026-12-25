import { EASE, gsap } from "@/lib/gsap";
import { INTRO_STORAGE_KEY } from "@/lib/intro-script";
import { lockScroll } from "@/lib/scroll-lock";
import { strips } from "@/lib/strips";

const SKIP_EVENTS = ["wheel", "touchmove", "keydown", "pointerdown"] as const;
/** Scroll distance that counts as skipping. A resting finger sends less. */
const SKIP_SCROLL = 60;
const MODIFIER_KEYS = ["Meta", "Control", "Alt", "Shift", "CapsLock"];

export const introPending = () =>
  document.documentElement.dataset.intro === "play";

/** Drops the mark, which leaves the hero in its finished state. */
export const clearIntro = () => {
  delete document.documentElement.dataset.intro;
};

/** Plays the intro. Returns a cleanup that stops it without finishing it. */
export function playIntro(hero: HTMLElement, onReady: () => void) {
  const q = gsap.utils.selector(hero);
  const wrap = q(".il-wrap")[0];
  const text = q(".il-text")[0];
  const logo = q(".logo")[0];
  const logoText = q(".logo-text")[0];
  const animated = q(
    ".hero-bg, .strip, .h-ribs, .h-blobs, .hero-shade, .il-wrap, .il-text, .il-eye, .logo, .h-door, .h-pill, .h-book, .h-line, .h-copy, .h-buttons",
  );

  try {
    sessionStorage.setItem(INTRO_STORAGE_KEY, "1");
  } catch {
    // Storage is blocked, so the intro may play again. That's fine.
  }

  const unlockScroll = lockScroll();
  let ready = false;

  const release = () => {
    if (ready) return;
    ready = true;
    unlockScroll();
    onReady();
  };

  const land = () => {
    gsap.set(wrap, { visibility: "hidden" });
    gsap.set(logo, { opacity: 1 });
  };

  /** Where the big name has to move and shrink to so it covers the nav logo. */
  const flight = () => {
    const from = wrap.getBoundingClientRect();
    const name = text.getBoundingClientRect();
    const to = logoText.getBoundingClientRect();
    const scaleX = to.width / name.width;
    const scaleY = to.height / name.height;
    return {
      x: to.left - from.left - scaleX * (name.left - from.left),
      y: to.top - from.top - scaleY * (name.top - from.top),
      scaleX,
      scaleY,
    };
  };

  let scrolled = 0;
  const onInput = (event: Event) => {
    if (event instanceof WheelEvent) {
      scrolled += Math.abs(event.deltaY);
      if (scrolled < SKIP_SCROLL) return;
    }
    if (event instanceof KeyboardEvent && MODIFIER_KEYS.includes(event.key))
      return;
    finish();
  };

  const stop = () => {
    SKIP_EVENTS.forEach((name) => window.removeEventListener(name, onInput));
    tl.kill();
  };

  function finish() {
    stop();
    clearIntro();
    gsap.set(animated, { clearProps: "all" });
    release();
  }

  const fadeIn = { opacity: 0 };
  const rise = { opacity: 0, y: 20, filter: "blur(6px)" };
  const risen = {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    duration: 0.9,
    ease: EASE.settle,
  };
  const drop = { opacity: 0, y: -14 };
  const dropped = { opacity: 1, y: 0, duration: 0.8, ease: EASE.settle };
  const lineUp = { yPercent: 110, y: 0 };
  const lineIn = { yPercent: 0, y: 0, duration: 1.05, ease: EASE.line };

  const tl = gsap.timeline({ onComplete: finish });

  // Charcoal base, then the strips rise and the colour settles in
  tl.fromTo(
    q(".hero-bg"),
    { scale: 1 },
    { scale: 1.035, duration: 7, ease: EASE.push },
    0,
  );
  q(".strip").forEach((strip, i) => {
    tl.fromTo(
      strip,
      { yPercent: 112, y: 0 },
      { yPercent: 0, y: 0, duration: 1.1, ease: EASE.line },
      strips[i].riseAt,
    );
  });
  tl.fromTo(q(".h-ribs"), fadeIn, { opacity: 1, duration: 1, ease: EASE.css }, 0.5)
    .fromTo(
      q(".h-blobs, .hero-shade"),
      fadeIn,
      { opacity: 1, duration: 1.6, ease: EASE.css },
      1.1,
    )
    // The name appears, then flies into the nav
    .fromTo(text, lineUp, lineIn, 1.75)
    .fromTo(q(".il-eye"), { ...rise, y: 16 }, risen, 2.45)
    .to(q(".il-eye"), { opacity: 0, duration: 0.4, ease: EASE.css }, 4.3)
    .fromTo(
      wrap,
      { x: 0, y: 0, scaleX: 1, scaleY: 1, transformOrigin: "0 0" },
      {
        // Measured when the flight starts, so fonts and resizes are settled
        x: () => flight().x,
        y: () => flight().y,
        scaleX: () => flight().scaleX,
        scaleY: () => flight().scaleY,
        duration: 1,
        ease: EASE.swing,
        immediateRender: false,
      },
      4.6,
    )
    .call(land, [], 5.6)
    // Nav, headline, paragraph, buttons
    .fromTo(q(".h-pill"), drop, dropped, 5.35)
    .fromTo(q(".h-book"), drop, dropped, 5.45)
    .fromTo(q(".h-line-1"), lineUp, lineIn, 5.75)
    .fromTo(q(".h-line-2"), lineUp, lineIn, 5.9)
    .fromTo(q(".h-copy"), rise, risen, 6.3)
    .fromTo(q(".h-buttons"), rise, risen, 6.45)
    .fromTo(
      q(".h-door"),
      { opacity: 0, x: 120 },
      { opacity: 1, x: 0, duration: 1.1, ease: EASE.settle },
      6.3,
    )
    .call(release, [], 6.5);

  SKIP_EVENTS.forEach((name) =>
    window.addEventListener(name, onInput, { passive: true }),
  );

  return () => {
    stop();
    if (!ready) unlockScroll();
  };
}
