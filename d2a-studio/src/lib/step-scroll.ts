import { ScrollTrigger } from "@/lib/scroll-trigger";
import { COOLDOWN, createWheelGate, GAP } from "@/lib/wheel-gate";

type StepScrollOptions = {
  /** A tall section whose content is sticky, so scrolling inside is unseen */
  section: HTMLElement;
  count: number;
  current: () => number;
  show: (index: number) => void;
};

type Direction = 1 | -1;

/** How far into the section the first and last steps are held. The space
    around them absorbs a fast swipe before it can escape. */
const FIRST = 0.35;
const LAST = 0.65;
/** Scroll events this soon after a wheel event were caused by it */
const WHEEL_WINDOW = 300;
/** Pixels from the section's edge that still count as resting on it */
const EDGE = 24;

const KEYS: Record<string, Direction> = {
  ArrowDown: 1,
  PageDown: 1,
  " ": 1,
  ArrowUp: -1,
  PageUp: -1,
};

/**
 * One scroll, one step. While the section fills the screen, each swipe, wheel
 * turn or key press moves a single step, however fast it is.
 *
 * Browsers often don't let a page cancel a swipe, so the page position is held
 * by undoing the movement, which can't be seen because the content is sticky.
 * Leaving must not depend on that. Once the first or last step has settled, the
 * page is parked on the section's edge, where scrolling out is ordinary
 * scrolling.
 */
export function stepScroll({
  section,
  count,
  current,
  show,
}: StepScrollOptions) {
  const last = count - 1;
  const gate = createWheelGate();
  let lastWheel = -Infinity;
  let lastKey = -Infinity;
  let lastStep = -Infinity;
  /** Steps are being taken, so the page position is held */
  let inside = false;
  /** The way out, while a scroll is carrying the page out of the section */
  let leaving: Direction | null = null;
  let settleTimer: number | undefined;

  const scrollTo = (y: number) => {
    if (Math.abs(window.scrollY - y) > 1) window.scrollTo(0, y);
  };
  const position = (index: number) =>
    Math.round(
      trigger.start +
        (trigger.end - trigger.start) *
          (FIRST + (LAST - FIRST) * (index / last)),
    );
  const edge = (direction: Direction) =>
    direction === 1 ? Math.ceil(trigger.end) : Math.floor(trigger.start);
  const nearest = (progress: number) => {
    const along = (progress - FIRST) / (LAST - FIRST);
    return Math.round(Math.min(1, Math.max(0, along)) * last);
  };

  /** Runs once scrolling has stopped and the picture has had its time. */
  const settle = () => {
    if (leaving) {
      if (trigger.isActive) scrollTo(edge(leaving));
      leaving = null;
      return;
    }
    if (!inside || (current() !== 0 && current() !== last)) return;
    inside = false;
    scrollTo(edge(current() === 0 ? -1 : 1));
  };
  const settleLater = () => {
    window.clearTimeout(settleTimer);
    const cooldown = lastStep + COOLDOWN - performance.now();
    settleTimer = window.setTimeout(settle, Math.max(GAP + 20, cooldown));
  };

  const follow = (self: ScrollTrigger) => {
    if (leaving) {
      // The browser may put the page back where the scroll began
      if (self.isActive) scrollTo(edge(leaving));
      return;
    }
    const wheeling = performance.now() - lastWheel < WHEEL_WINDOW;
    if (wheeling && (inside || self.isActive)) {
      if (!inside) {
        // The swipe that arrives here shows the nearest picture and stops
        inside = true;
        lastStep = performance.now();
        gate.spend(lastStep);
        show(self.direction === 1 ? 0 : last);
        settleLater();
      }
      scrollTo(position(current()));
      return;
    }
    // Scrollbar, links, find in page: show whatever matches the position
    inside = self.isActive;
    show(nearest(self.progress));
  };

  const trigger = ScrollTrigger.create({
    trigger: section,
    start: "top top",
    end: "bottom bottom",
    onUpdate: follow,
    onRefresh: follow,
  });

  const goTo = (index: number) => {
    leaving = null;
    inside = true;
    lastStep = performance.now();
    show(index);
    scrollTo(position(index));
    settleLater();
  };

  /** Moves one step, or out of the section after the first or last one. */
  const step = (direction: Direction) => {
    const next = current() + direction;
    if (next >= 0 && next <= last) {
      goTo(next);
      return;
    }
    inside = false;
    leaving = direction;
    scrollTo(edge(direction));
    settleLater();
  };

  /** Whether a scroll this way starts on the section's edge and goes in. */
  const entersFromEdge = (direction: Direction) =>
    Math.abs(window.scrollY - edge(direction === 1 ? -1 : 1)) <= EDGE;

  const onWheel = (event: WheelEvent) => {
    // Leave pinch zoom and sideways scrolling alone
    if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY))
      return;
    if (!event.deltaY) return;

    const now = performance.now();
    const direction = event.deltaY > 0 ? 1 : -1;
    const pixels = event.deltaMode === 1 ? event.deltaY * 20 : event.deltaY;
    lastWheel = now;

    // Always feed the gate, so it knows about swipes that start elsewhere
    const accepted = gate.accepts(now, pixels);
    if (leaving === direction) {
      settleLater();
      return;
    }
    leaving = null;
    if (!inside && entersFromEdge(direction)) inside = true;
    if (!inside) return;

    if (accepted) step(direction);
    else settleLater();
    if (event.cancelable) event.preventDefault();
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const key = KEYS[event.key];
    if (!key || event.metaKey || event.ctrlKey || event.altKey) return;
    // Space presses a focused button or link
    if (event.key === " " && (event.target as Element).closest("a, button"))
      return;

    const direction = event.key === " " && event.shiftKey ? -1 : key;
    if (!inside && !entersFromEdge(direction)) return;
    event.preventDefault();

    const now = performance.now();
    if (now - lastKey < 600) return;
    lastKey = now;
    step(direction);
  };

  // Listening for cancellable wheel events can slow scrolling, so only do it
  // while the section is close
  const listen = (on: boolean) => {
    window.removeEventListener("wheel", onWheel);
    window.removeEventListener("keydown", onKeyDown);
    if (!on) return;
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKeyDown);
  };
  ScrollTrigger.create({
    trigger: section,
    start: "top bottom",
    end: "bottom top",
    onToggle: ({ isActive }) => listen(isActive),
  });

  return {
    goTo,
    stop: () => {
      listen(false);
      window.clearTimeout(settleTimer);
    },
  };
}
