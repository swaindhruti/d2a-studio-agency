"use client";

import { useEffect, useRef, useState } from "react";
import { PLACE_LIST, type PlaceId } from "@/lib/places";
import { warmImage } from "@/lib/warm-image";
import { HeroStage } from "./hero-stage";
import { IntroLoader } from "./intro-loader";
import { startLanding } from "./landing-controller";

// The intro plays once per visit, not each time someone comes back home.
let introPlayed = false;

export function Landing({ children }: { children: React.ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [showIntro, setShowIntro] = useState(() => !introPlayed);
  const [destination, setDestination] = useState<PlaceId>("paris");

  useEffect(() => {
    if (!rootRef.current) return;
    return startLanding(rootRef.current, {
      onDestination: setDestination,
      onIntroDone: () => {
        introPlayed = true;
        setShowIntro(false);
      },
    });
  }, []);

  // Have the hero of this chapter and the next ready for the hand-over to the
  // place page. Wait for the intro, which is busy building the scene.
  useEffect(() => {
    if (showIntro) return;
    const chapter = PLACE_LIST.findIndex(({ id }) => id === destination);
    for (const place of PLACE_LIST.slice(chapter, chapter + 2)) {
      warmImage({ src: place.hero, fill: true, sizes: "100vw" });
      warmImage({ src: place.heroFront, fill: true, sizes: "100vw" });
    }
  }, [destination, showIntro]);

  return (
    <div ref={rootRef} className="bg-sky-soft leading-[normal]">
      {showIntro && <IntroLoader />}
      <HeroStage destination={destination} />
      {children}
    </div>
  );
}
