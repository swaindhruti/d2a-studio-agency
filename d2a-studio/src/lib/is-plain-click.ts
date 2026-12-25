import type { MouseEvent } from "react";

/** False for clicks that ask for a new tab or window, which we leave alone. */
export const isPlainClick = (event: MouseEvent) =>
  event.button === 0 &&
  !event.metaKey &&
  !event.ctrlKey &&
  !event.shiftKey &&
  !event.altKey;
