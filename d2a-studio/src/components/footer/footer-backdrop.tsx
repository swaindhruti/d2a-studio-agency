import { strips } from "@/lib/strips";

/** The hero's moving strips again, as a sunset that keeps the text readable. */
export function FooterBackdrop() {
  return (
    <>
      <div className="absolute inset-0 flex overflow-hidden" aria-hidden="true">
        {strips.map((strip) => (
          <div key={strip.position} className="foot-strip">
            <div
              className="foot-wave"
              style={{ animationDelay: strip.waveDelay }}
            />
          </div>
        ))}
      </div>
      <div className="foot-glow" aria-hidden="true" />
      <div className="grain [--grain:0.5]" aria-hidden="true" />
    </>
  );
}
