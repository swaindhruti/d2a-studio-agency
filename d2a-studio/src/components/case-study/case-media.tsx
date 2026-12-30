import type { Project } from "@/content/projects";
import { avifSet, TALL_SCREEN, webp } from "@/lib/project-images";

/** The full-screen image behind the title. It settles gently into place. */
export function CaseMedia({ project: { slug, palette } }: { project: Project }) {
  return (
    <div
      className="cs-media"
      aria-hidden="true"
      style={{
        // Shows until the image has loaded
        background: `linear-gradient(180deg, ${palette.mid} 0%, ${palette.base} 70%)`,
      }}
    >
      {/* Keep these sources the same as in loadCover() */}
      <picture key={slug}>
        <source
          type="image/avif"
          media={TALL_SCREEN}
          srcSet={avifSet(slug, "tall")}
          sizes="100vw"
        />
        <source type="image/avif" srcSet={avifSet(slug, "wide")} sizes="100vw" />
        <img
          src={webp(slug, "wide")}
          alt=""
          fetchPriority="high"
          decoding="sync"
        />
      </picture>
    </div>
  );
}

const SHOTS = [
  {
    name: "home",
    className: "cs-shot cs-shot-home",
    width: "92vw",
    strips: 30,
  },
  { name: "detail", className: "cs-shot", width: "61vw", strips: 20 },
  {
    name: "phone",
    className: "cs-shot cs-shot-phone",
    width: "26vw",
    strips: 10,
  },
] as const;

/** Cover a screenshot until it's scrolled to (lib/case-study-motion.ts). */
function ShotStrips({
  count,
  palette: { top, warm, mid, base, cool },
}: {
  count: number;
  palette: Project["palette"];
}) {
  return (
    <span className="cs-shot-strips" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          style={{
            backgroundImage: `var(--rib), linear-gradient(180deg, ${top}, ${warm} 26%, ${top} 42%, ${mid} 60%, ${base} 80%, ${cool})`,
            backgroundPosition: `0 0, 0 ${(50 + Math.sin(i * 1.7) * 22 + Math.sin(i * 0.37) * 16).toFixed(1)}%`,
          }}
        />
      ))}
    </span>
  );
}

/** Screenshots of the live site: two on a large screen, one on a phone. */
export function CaseShots({
  project: { slug, palette, alt },
}: {
  project: Project;
}) {
  return (
    <div className="cs-shots">
      {SHOTS.map(({ name, className, width, strips }) => (
        <div
          key={name}
          className={className}
          style={
            name === "phone"
              ? {
                  background: `linear-gradient(180deg, ${palette.warm} 0%, ${palette.top} 30%, ${palette.mid} 65%, ${palette.base} 100%)`,
                }
              : undefined
          }
        >
          <picture>
            <source
              type="image/avif"
              srcSet={avifSet(slug, name)}
              sizes={`(max-width: 820px) 92vw, ${width}`}
            />
            <img
              src={webp(slug, name)}
              alt={alt[name]}
              loading="lazy"
              decoding="async"
            />
          </picture>
          <ShotStrips count={strips} palette={palette} />
        </div>
      ))}
    </div>
  );
}
