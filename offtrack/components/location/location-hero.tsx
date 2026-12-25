"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { Logo } from "@/components/ui/logo";
import type { Place } from "@/lib/places";

const layerClass = "absolute inset-0 will-change-transform";
const pictureClass = "object-cover object-[50%_62%]";

/**
 * The title sits between the sky and the hero's cut-out subject. On scroll the
 * three layers drift apart.
 */
export function LocationHero({ place }: { place: Place }) {
  const heroRef = useRef<HTMLElement>(null);
  const backRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const frontRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const layers = [
      [backRef, 0.22],
      [titleRef, 0.5],
      [frontRef, 0.22],
    ] as const;

    const update = () => {
      const hero = heroRef.current;
      if (!hero) return;
      const y = reducedMotion.matches
        ? 0
        : Math.min(window.scrollY, hero.offsetHeight);
      for (const [ref, speed] of layers) {
        if (!ref.current) continue;
        ref.current.style.transform = y
          ? `translate3d(0,${(y * speed).toFixed(1)}px,0)`
          : "";
      }
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    reducedMotion.addEventListener("change", update);
    return () => {
      window.removeEventListener("scroll", update);
      reducedMotion.removeEventListener("change", update);
    };
  }, []);

  return (
    <header
      ref={heroRef}
      style={{ backgroundImage: `url(${place.heroBlur})` }}
      className="relative h-screen max-h-[1100px] min-h-[560px] overflow-hidden bg-cover bg-position-[50%_62%] max-[640px]:max-h-[760px]"
    >
      <div ref={backRef} data-vt="hero-back" className={layerClass}>
        <Image
          src={place.hero}
          alt=""
          fill
          preload
          sizes="100vw"
          className={pictureClass}
        />
      </div>
      <div
        ref={titleRef}
        data-vt="hero-title"
        style={{ top: place.titleTop }}
        className="absolute inset-x-0 flex flex-col items-center px-[4vw] text-center text-white will-change-transform max-[640px]:mt-11"
      >
        <h1
          style={{ fontSize: place.titleSize }}
          className="font-serif leading-[0.86] tracking-[-0.03em] whitespace-nowrap [text-shadow:0_6px_44px_rgb(58_14_40/0.42),0_1px_3px_rgb(58_14_40/0.25)]"
        >
          {place.name}
        </h1>
      </div>
      <div
        ref={frontRef}
        data-vt="hero-front"
        aria-hidden
        className={layerClass}
      >
        <Image
          src={place.heroFront}
          alt=""
          fill
          preload
          sizes="100vw"
          className={pictureClass}
        />
      </div>
      <div
        data-vt="hero-nav"
        className="absolute inset-x-0 top-6 z-3 flex items-start justify-between px-gutter"
      >
        <Logo className="text-white [text-shadow:0_1px_12px_rgb(40_16_40/0.55)]" />
        <Link
          href="/"
          className="flex min-h-11 items-center gap-[9px] rounded-full bg-white/90 px-[18px] text-[15px] font-semibold whitespace-nowrap transition-colors duration-200 hover:bg-white"
        >
          <span aria-hidden>←</span>All destinations
        </Link>
      </div>
    </header>
  );
}
