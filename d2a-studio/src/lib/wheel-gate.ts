/** Shortest time between two steps, so each picture can finish and be read */
export const COOLDOWN = 900;
/** A pause this long means the next wheel event is a new scroll */
export const GAP = 140;
/** Ignores a finger resting on the trackpad */
const MIN_TRAVEL = 8;
/** Small movements further apart than this don't add up to a scroll */
const FORGET_AFTER = 500;
/** Someone who just keeps scrolling moves on at this slower pace */
const SUSTAINED_AFTER = 1700;
const SUSTAINED_SIZE = 40;

/**
 * Turns a stream of wheel events into single steps. One swipe sends events for
 * a second or more while it glides to a stop; all of them count as one scroll.
 */
export function createWheelGate() {
  let lastEvent = -Infinity;
  let lastStep = -Infinity;
  let lastDirection = 0;
  let travelled = 0;
  let spent = false;

  // The speed of the current swipe: how fast it got, and once it has slowed
  // down, how slow. Speeding up again after that means a second swipe.
  let speed = 0;
  let peak = 0;
  let low = Infinity;

  const startSwipe = (size: number) => {
    speed = size;
    peak = size;
    low = Infinity;
  };

  const spedUpAgain = (size: number) => {
    speed += (size - speed) * 0.4;
    peak = Math.max(peak, speed);
    if (speed < peak * 0.6) low = Math.min(low, speed);
    if (speed < low * 1.6 + 5) return false;
    startSwipe(speed);
    return true;
  };

  const spend = (now: number) => {
    lastStep = now;
    spent = true;
    travelled = 0;
  };

  return {
    /** Uses up the current scroll without stepping. */
    spend,
    /** Whether this wheel event should move one step. */
    accepts(now: number, delta: number) {
      const size = Math.abs(delta);
      const direction = Math.sign(delta);
      const quietFor = now - lastEvent;
      const turned = direction !== lastDirection;
      const paused = quietFor > GAP || turned;
      const sinceStep = now - lastStep;

      lastEvent = now;
      lastDirection = direction;
      if (quietFor > FORGET_AFTER || turned) travelled = 0;

      if (paused) startSwipe(size);
      // Always measured, even when the answer isn't needed
      const again = !paused && spedUpAgain(size);
      const sustained = sinceStep >= SUSTAINED_AFTER && size >= SUSTAINED_SIZE;
      // A swipe made during the cooldown stays unspent, so it counts as soon
      // as the cooldown is over
      if (paused || again || sustained) spent = false;
      if (spent) return false;

      travelled += size;
      if (sinceStep < COOLDOWN || travelled < MIN_TRAVEL) return false;
      spend(now);
      return true;
    },
  };
}
