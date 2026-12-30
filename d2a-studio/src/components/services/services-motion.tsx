"use client";

import { type ReactNode, useRef } from "react";
import { gsap, MEDIA, useGSAP } from "@/lib/gsap";
import { movePanels } from "@/lib/service-panels";

/** Everything that moves in the services section (lib/service-panels.ts). */
export function ServicesMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = root.current;
      if (!section) return;
      gsap
        .matchMedia()
        .add(
          { motion: MEDIA.motion, reduced: MEDIA.reduced },
          ({ conditions }) => movePanels(section, conditions?.motion ?? false),
        );
    },
    // Builds it again when the content is replaced, as happens while editing.
    // Otherwise the new strips would have nothing to move them.
    { dependencies: [children], scope: root, revertOnUpdate: true },
  );

  return (
    <section ref={root} id="services" className="sv">
      {children}
    </section>
  );
}
