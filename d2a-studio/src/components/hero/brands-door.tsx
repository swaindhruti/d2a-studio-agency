import type { CSSProperties } from "react";
import { BrandsLink } from "@/components/ui/brands-link";
import { brands } from "@/content/site";

/** Strips that always show at the screen edge, and those behind them */
const EDGE = 2;
const PANEL = 12;

const shift = (i: number) =>
  `0 0, 0 ${(50 + Math.sin(i * 1.7) * 34).toFixed(1)}%`;

/**
 * The other studio, showing at the edge of the hero: the last two strips are
 * already in its colours. Reaching for them opens the rest.
 */
export function BrandsDoor() {
  return (
    <BrandsLink className="door h-door">
      <span className="door-edge">
        {Array.from({ length: EDGE }, (_, i) => (
          <span key={i} className="door-strip" aria-hidden="true">
            <span
              className="door-wave"
              style={{ animationDelay: `${-i * 1.9}s` }}
            />
          </span>
        ))}
        <span className="door-label eyebrow" aria-hidden="true">
          {brands.doorLabel}
        </span>
      </span>
      <span className="door-panel">
        {Array.from({ length: PANEL }, (_, i) => (
          <span
            key={i}
            aria-hidden="true"
            className="bs-strip"
            style={
              {
                "--from-edge": PANEL - 1 - i,
                backgroundPosition: shift(i),
              } as CSSProperties
            }
          />
        ))}
        <span className="grain door-grain [--grain:0.55]" aria-hidden="true" />
        <span className="door-open">
          <span className="door-line text-[1.75rem] leading-[1.08] tracking-[-0.035em] text-balance">
            {brands.question}
          </span>
          <span className="door-line text-[0.9375rem] font-medium">
            {brands.visit} <span aria-hidden="true">↗</span>
          </span>
        </span>
      </span>
    </BrandsLink>
  );
}
