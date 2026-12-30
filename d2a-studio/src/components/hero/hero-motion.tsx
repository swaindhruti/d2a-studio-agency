"use client";

import { type ReactNode, useRef } from "react";
import {
  EASE,
  gsap,
  MEDIA,
  prefersReducedMotion,
  useGSAP,
} from "@/lib/gsap";
import { clearIntro, introPending, playIntro } from "@/lib/intro";
import { ScrollTrigger } from "@/lib/scroll-trigger";

const ROTATE_EVERY = 2.6;

/** All hero motion: the intro, the rolling headline word and the spotlight. */
export function HeroMotion({ children }: { children: ReactNode }) {
  const hero = useRef<HTMLElement>(null);

  useGSAP(
    (_, contextSafe) => {
      const el = hero.current;
      if (!el || !contextSafe) return;
      const q = gsap.utils.selector(el);
      const mm = gsap.matchMedia();

      const pauseOffscreen = ({ isActive }: ScrollTrigger) =>
        el.classList.toggle("is-offscreen", !isActive);
      const onScreen = ScrollTrigger.create({
        trigger: el,
        start: "top bottom",
        // Rests as soon as the page starts to slide over it
        end: "bottom 88%",
        onToggle: pauseOffscreen,
        onRefresh: pauseOffscreen,
      });

      mm.add(MEDIA.motion, () => {
        const column = q(".rot-col")[0];
        const last = column.children.length - 1;
        const step = 100 / column.children.length;
        let word = 0;

        // The last word repeats the first, so leaving from it as if it were the
        // first keeps the roll moving upward forever.
        const rotate = contextSafe(() => {
          if (onScreen.isActive) {
            const from = word === last ? 0 : word;
            word = from + 1;
            gsap.fromTo(
              column,
              { yPercent: -step * from },
              { yPercent: -step * word, duration: 0.8, ease: EASE.swing },
            );
          }
          timer.restart(true);
        });
        const timer = gsap.delayedCall(ROTATE_EVERY, rotate).pause();
        const start = () => timer.restart(true);

        const stopIntro = introPending() ? playIntro(el, start) : null;
        if (!stopIntro) start();

        return () => {
          stopIntro?.();
          timer.kill();
          if (prefersReducedMotion()) clearIntro();
        };
      });

      mm.add(MEDIA.hover, () => {
        const spot = q(".spot")[0];
        const light = q(".spot-light")[0];
        const follow = { duration: 0.2, ease: "power2.out" };
        const moveX = gsap.quickTo(light, "x", follow);
        const moveY = gsap.quickTo(light, "y", follow);
        let lit = false;

        const fade = contextSafe((opacity: number) => {
          gsap.to(spot, {
            opacity,
            duration: 0.6,
            ease: EASE.css,
            overwrite: "auto",
          });
        });

        const onMove = (event: PointerEvent) => {
          if (event.pointerType === "touch") return;
          const bounds = el.getBoundingClientRect();
          const x = event.clientX - bounds.left;
          const y = event.clientY - bounds.top;

          if (lit) {
            moveX(x);
            moveY(y);
          } else {
            lit = true;
            moveX(x, x);
            moveY(y, y);
            fade(1);
          }
        };
        const onLeave = () => {
          lit = false;
          fade(0);
        };

        el.addEventListener("pointermove", onMove);
        el.addEventListener("pointerleave", onLeave);
        return () => {
          el.removeEventListener("pointermove", onMove);
          el.removeEventListener("pointerleave", onLeave);
        };
      });
    },
    { scope: hero },
  );

  return (
    <header
      ref={hero}
      id="top"
      className="hero flex flex-col overflow-hidden"
    >
      {children}
    </header>
  );
}
