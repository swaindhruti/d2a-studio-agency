"use client";

import { type ComponentProps, useRef } from "react";
import { PointerIcon } from "@/components/ui/icons";
import { EASE, gsap, MEDIA, useGSAP } from "@/lib/gsap";

/** Swaps the cursor for the dark "Click" pill while the mouse is inside. */
export function CursorArea({ children, ...props }: ComponentProps<"div">) {
  const area = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLSpanElement>(null);

  useGSAP(
    (_, contextSafe) => {
      const mm = gsap.matchMedia();

      mm.add(MEDIA.hover, () => {
        const el = area.current;
        if (!el || !contextSafe) return;

        const follow = { duration: 0.16, ease: EASE.settle };
        gsap.set(pill.current, { xPercent: -50, yPercent: -50, scale: 0 });
        const moveX = gsap.quickTo(pill.current, "x", follow);
        const moveY = gsap.quickTo(pill.current, "y", follow);
        let shown = false;

        const scaleTo = contextSafe((scale: number) => {
          gsap.to(pill.current, { scale, ...follow, overwrite: "auto" });
        });

        const onMove = (event: PointerEvent) => {
          if (event.pointerType === "touch") return;
          const bounds = el.getBoundingClientRect();
          const x = event.clientX - bounds.left;
          const y = event.clientY - bounds.top;

          if (shown) {
            moveX(x);
            moveY(y);
          } else {
            // Appear under the cursor instead of sliding in from the last spot
            shown = true;
            moveX(x, x);
            moveY(y, y);
            scaleTo(1);
          }
        };
        const onLeave = () => {
          shown = false;
          scaleTo(0);
        };

        el.addEventListener("pointermove", onMove);
        el.addEventListener("pointerleave", onLeave);
        return () => {
          el.removeEventListener("pointermove", onMove);
          el.removeEventListener("pointerleave", onLeave);
        };
      });
    },
    { scope: area },
  );

  return (
    <div ref={area} {...props}>
      {children}
      <span ref={pill} className="click-cursor" aria-hidden="true">
        <PointerIcon size={15} />
        Click
      </span>
    </div>
  );
}
