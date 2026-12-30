/**
 * Stops the page scrolling. Returns a function that restores it. Only <html>
 * is locked: with <body> as well, screens that stick would come loose.
 */
export function lockScroll(): () => void {
  const { style } = document.documentElement;
  const previous = style.overflow;
  style.overflow = "hidden";

  return () => {
    style.overflow = previous;
  };
}
