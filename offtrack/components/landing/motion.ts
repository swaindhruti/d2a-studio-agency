export const GLIDE = "cubic-bezier(.16,.84,.24,1)";

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

export function smoothstep(from: number, to: number, x: number) {
  const t = clamp01((x - from) / (to - from));
  return t * t * (3 - 2 * t);
}

export const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);

/** Looks up the elements a landing module animates. */
export function partsOf(root: HTMLElement) {
  const parts = (selector: string) =>
    Array.from(root.querySelectorAll<HTMLElement>(selector));
  const find = (name: string) =>
    root.querySelector<HTMLElement>(`[data-part="${name}"]`);
  const part = (name: string) => {
    const element = find(name);
    if (!element) throw new Error(`Landing is missing data-part="${name}"`);
    return element;
  };
  return { part, find, parts };
}

/** Distance from an ancestor's top left corner, ignoring transforms. */
export function offsetWithin(element: HTMLElement, ancestor: HTMLElement) {
  let left = 0;
  let top = 0;
  let node: HTMLElement | null = element;
  while (node && node !== ancestor) {
    left += node.offsetLeft;
    top += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return { left, top };
}
