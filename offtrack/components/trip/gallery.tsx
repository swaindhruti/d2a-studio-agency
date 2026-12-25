"use client";

import Image from "next/image";
import { useRef, ViewTransition } from "react";

/** Size props of a gallery picture, shared with whoever warms it up. */
export const PICTURE_SIZE = {
  width: 1600,
  height: 1067,
  sizes: "(max-width: 700px) 84vw, 930px",
};

const gutter = "max(clamp(20px, 5vw, 64px), calc((100vw - 1320px) / 2 + 64px))";
const buttonClass =
  "size-[46px] cursor-pointer rounded-full bg-mist text-[18px] transition-colors duration-200 hover:bg-brand hover:text-white";

export function Gallery({
  coverName,
  pictures,
}: {
  /** Pairs the first picture with the trip's card on the place page. */
  coverName: string;
  pictures: { src: string; caption: string }[];
}) {
  const reelRef = useRef<HTMLDivElement>(null);

  const slide = (direction: 1 | -1) => {
    const reel = reelRef.current;
    const picture = reel?.querySelector("figure");
    if (!reel || !picture) return;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    reel.scrollBy({
      left: direction * (picture.offsetWidth + 14),
      behavior: reducedMotion ? "auto" : "smooth",
    });
  };

  return (
    <section
      aria-label="Pictures from this trip"
      className="relative before:absolute before:inset-[0_0_50%] before:bg-(--tint)"
    >
      <div
        ref={reelRef}
        tabIndex={0}
        role="group"
        aria-label="Picture strip, scroll sideways"
        style={{ paddingInline: gutter, scrollPaddingLeft: gutter }}
        className="relative flex snap-x snap-mandatory gap-[clamp(10px,1.2vw,18px)] overflow-x-auto scrollbar-none"
      >
        {pictures.map((picture, index) => (
          <figure key={picture.src} className="flex-none snap-start">
            <ViewTransition
              name={index === 0 ? coverName : undefined}
              share={{ "to-trip": "cover", default: "none" }}
              default="none"
            >
              <Image
                data-vt={index === 0 ? "trip-cover" : undefined}
                src={picture.src}
                alt={picture.caption}
                {...PICTURE_SIZE}
                preload={index === 0}
                draggable={false}
                className="aspect-3/2 h-[clamp(260px,64vh,620px)] w-auto max-w-[86vw] rounded-[28px] bg-haze object-cover max-[700px]:h-auto max-[700px]:w-[84vw] max-[700px]:rounded-[22px]"
              />
            </ViewTransition>
            <figcaption
              aria-hidden
              className="px-1 pt-3 text-[15px] text-muted"
            >
              {picture.caption}
            </figcaption>
          </figure>
        ))}
      </div>
      <div className="mx-auto max-w-[1320px] px-gutter">
        <div className="mt-2.5 flex items-center justify-end gap-2">
          <button
            type="button"
            aria-label="Previous picture"
            onClick={() => slide(-1)}
            className={buttonClass}
          >
            ←
          </button>
          <button
            type="button"
            aria-label="Next picture"
            onClick={() => slide(1)}
            className={buttonClass}
          >
            →
          </button>
        </div>
      </div>
    </section>
  );
}
