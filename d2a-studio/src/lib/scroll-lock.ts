/** Stops the page scrolling. Returns a function that restores it. */
export function lockScroll(): () => void {
  const targets = [document.documentElement, document.body];
  const previous = targets.map((el) => el.style.overflow);
  targets.forEach((el) => (el.style.overflow = "hidden"));

  return () => {
    targets.forEach((el, i) => (el.style.overflow = previous[i]));
  };
}
