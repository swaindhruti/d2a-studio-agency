import { clamp01, easeOutCubic, offsetWithin, partsOf } from "./motion";

interface Reveal {
  element: HTMLElement;
  top: number;
  /** Extra scroll before it starts, so neighbours in a row follow each other. */
  stagger: number;
  progress: number;
}

/** The footer rises over the pinned stage, which sinks back behind it. */
export function startFooterReveal(
  root: HTMLElement,
  stage: HTMLElement,
  reducedMotion: boolean,
) {
  const { part, parts } = partsOf(root);
  const footer = part("footer");
  const wash = part("wash");
  const word = part("footer-word");
  const letters = parts('[data-part="footer-letter"]').map((element) => ({
    element,
    progress: -1,
  }));

  let items: Reveal[] = [];
  let wordTop = 0;
  let height = 0;

  const measure = () => {
    const perRow = new Map<number, number>();
    items = Array.from(
      footer.querySelectorAll<HTMLElement>("[data-rise]"),
      (element) => {
        const { top } = offsetWithin(element, footer);
        const row = Math.round(top / 8);
        const column = perRow.get(row) ?? 0;
        perRow.set(row, column + 1);
        return { element, top, stagger: column * 0.035, progress: -1 };
      },
    );
    wordTop = offsetWithin(word, footer).top;
    height = footer.offsetHeight;
  };
  measure();

  return {
    measure,

    render() {
      const viewport = window.innerHeight;
      const footerTop = footer.getBoundingClientRect().top;
      const rise = clamp01(1 - footerTop / viewport);

      const sink = 1 - (1 - rise) * (1 - rise);
      const sinking = rise > 0.0005 && rise < 1;
      stage.style.transform = sinking
        ? `scale(${(1 - sink * 0.07).toFixed(4)})`
        : "";
      stage.style.borderRadius = sinking ? `${(sink * 28).toFixed(1)}px` : "";
      wash.style.opacity = (Math.min(1, rise * 1.15) * 0.9).toFixed(3);

      const curve = 24 * Math.pow(1 - rise, 1.5);
      const radius = curve > 0.05 ? `50% ${curve.toFixed(2)}vh` : "0";
      footer.style.borderTopLeftRadius = radius;
      footer.style.borderTopRightRadius = radius;

      const reveal = (top: number, lag: number) => {
        if (reducedMotion) return 1;
        const travel = Math.max(viewport, height) - top;
        const distance = Math.max(
          30,
          Math.min(viewport * 0.34, travel * 0.9 - lag),
        );
        return clamp01((viewport - (footerTop + top) - lag) / distance);
      };

      for (const item of items) {
        const progress = reveal(item.top, item.stagger * viewport);
        if (Math.abs(progress - item.progress) < 0.002) continue;
        item.progress = progress;
        const eased = easeOutCubic(progress);
        const { style } = item.element;
        if (item.element.dataset.rise === "line") {
          style.transform = `scaleX(${eased.toFixed(4)})`;
        } else {
          style.opacity = eased.toFixed(3);
          style.transform =
            progress >= 1
              ? ""
              : `translate3d(0,${((1 - eased) * 44).toFixed(1)}px,0)`;
        }
      }

      const overlap = 0.08;
      const wordProgress =
        reveal(wordTop, 0) * (1 + overlap * (letters.length - 1));
      letters.forEach((letter, index) => {
        const progress = clamp01(wordProgress - overlap * index);
        if (Math.abs(progress - letter.progress) < 0.002) return;
        letter.progress = progress;
        const hidden = 1 - easeOutCubic(progress);
        letter.element.style.transform =
          progress >= 1
            ? ""
            : `translate3d(0,${(hidden * 110).toFixed(1)}%,0) rotate(${(hidden * 7).toFixed(2)}deg)`;
      });
    },
  };
}
