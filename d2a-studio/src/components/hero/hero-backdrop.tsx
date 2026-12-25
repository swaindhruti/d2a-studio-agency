import { strips } from "@/lib/strips";

/** Grain, gradient strips, blobs and shading behind the hero text. */
export function HeroBackdrop() {
  return (
    <>
      <div className="hero-base-grain" aria-hidden="true" />
      <div className="hero-bg" aria-hidden="true">
        <div className="absolute inset-x-0 inset-y-[-6%] flex">
          {strips.map((strip) => (
            <div key={strip.position} className="strip">
              <div
                className="strip-in"
                style={{
                  backgroundPosition: strip.position,
                  animationDelay: strip.waveDelay,
                }}
              />
            </div>
          ))}
        </div>
        <div className="h-blobs pointer-events-none absolute inset-0 overflow-hidden">
          <div className="blob blob-1" />
          <div className="blob blob-2" />
          <div className="blob blob-3" />
        </div>
        <div className="ribs h-ribs" />
      </div>
      <div className="spot" aria-hidden="true">
        <div className="spot-light" />
      </div>
      <div className="hero-shade" aria-hidden="true" />
      <div className="grain [--grain:0.55]" aria-hidden="true" />
    </>
  );
}
