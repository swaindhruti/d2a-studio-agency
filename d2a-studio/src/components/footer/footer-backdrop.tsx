import type { CSSProperties } from "react";
import { strips } from "@/lib/strips";

/** The hero's moving strips again, as a sunset that keeps the text readable. */
export function FooterBackdrop() {
  return (
    <>
      <div className="absolute inset-0 flex overflow-hidden" aria-hidden="true">
        {strips.map((strip) => (
          <div key={strip.position} className="foot-strip">
            <div className="foot-sunset">
              <div
                className="foot-wave"
                style={{ animationDelay: strip.waveDelay }}
              />
            </div>
          </div>
        ))}
      </div>
      <div className="foot-glow" aria-hidden="true" />
      <div className="grain [--grain:0.5]" aria-hidden="true" />
    </>
  );
}

/** The same strips, rising over the section before it as you scroll. */
export function FooterEdge() {
  return (
    <div className="sv-strips sv-edge foot-edge" aria-hidden="true">
      {strips.map((strip, i) => (
        <span
          key={strip.position}
          style={
            {
              // How far the light at its top reaches down
              "--tip": `${(66 + Math.sin(i * 1.7) * 16 + Math.sin(i * 0.6) * 12).toFixed(0)}%`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
