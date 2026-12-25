import { EASE, gsap, prefersReducedMotion } from "@/lib/gsap";

const STRIPS = 28;
/** If the other site hasn't opened by now, give the page back */
const GIVE_UP_AFTER = 8000;

/**
 * Leaves for the other studio: its strips rise over the page the way ours do
 * in the intro, its name appears, and then the browser goes there.
 */
export function leaveThroughCurtain(url: string, name: string) {
  if (prefersReducedMotion()) {
    window.location.assign(url);
    return;
  }
  if (document.querySelector(".curtain")) return;

  const curtain = document.createElement("div");
  curtain.className = "curtain";
  curtain.setAttribute("aria-hidden", "true");
  const strips = Array.from({ length: STRIPS }, (_, i) => {
    const strip = document.createElement("span");
    strip.className = "bs-strip";
    strip.style.backgroundPosition = `0 0, 0 ${50 + Math.sin(i * 1.7) * 34}%`;
    return strip;
  });
  const line = document.createElement("div");
  line.className = "curtain-line";
  const text = document.createElement("span");
  text.textContent = name;
  line.append(text);
  curtain.append(...strips, line);
  document.body.append(curtain);

  const remove = () => {
    window.removeEventListener("pageshow", remove);
    curtain.remove();
  };
  const go = () => {
    // Coming back with the Back button can restore this exact page
    window.addEventListener("pageshow", remove);
    window.setTimeout(remove, GIVE_UP_AFTER);
    window.location.assign(url);
  };

  gsap
    .timeline({ onComplete: go })
    .fromTo(
      strips,
      { yPercent: 101, y: 0 },
      {
        yPercent: 0,
        y: 0,
        duration: 0.85,
        ease: EASE.line,
        stagger: { each: 0.016, from: "end" },
      },
    )
    .fromTo(
      text,
      { yPercent: 115, y: 0 },
      { yPercent: 0, y: 0, duration: 0.8, ease: EASE.line },
      0.45,
    );
}
