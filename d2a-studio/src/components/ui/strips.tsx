import type { CSSProperties } from "react";

/** More makes them thinner */
export const STRIPS = 80;
/** How far across a screen its second colour starts to come in */
const SIDE_FROM = 0.42;

/**
 * The strips a screen is made of. The ones that rise over the screen before it
 * and the ones behind its text are the same, so their lines always meet.
 */
export function Strips({ className }: { className: string }) {
  return (
    <div
      className={`sv-strips ${className}`}
      style={{ "--strips": STRIPS } as CSSProperties}
      aria-hidden="true"
    >
      {Array.from({ length: STRIPS }, (_, i) => {
        const across = (i + 0.5) / STRIPS;
        const side = Math.max(0, (across - SIDE_FROM) / (1 - SIDE_FROM));
        return (
          <span
            key={i}
            style={
              {
                "--t": `${(side * 100).toFixed(1)}%`,
                // How far the light at the top of a rising strip reaches down
                "--tip": `${(58 + Math.sin(i * 1.7) * 16 + Math.sin(i * 0.6) * 10).toFixed(0)}%`,
              } as CSSProperties
            }
          />
        );
      })}
    </div>
  );
}
