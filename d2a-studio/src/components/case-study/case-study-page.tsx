"use client";

import { usePathname } from "next/navigation";
import { useRef } from "react";
import { CaseStudy } from "@/components/case-study/case-study";
import { slugFromPath } from "@/content/projects";
import { scrollCaseStudy } from "@/lib/case-study-motion";
import { useGSAP } from "@/lib/gsap";
import { ScrollTrigger } from "@/lib/scroll-trigger";

/** A project's own route. "Next project" swaps in place and updates the URL. */
export function CaseStudyPage({ slug }: { slug: string }) {
  const current = slugFromPath(usePathname()) ?? slug;
  const main = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (main.current) scrollCaseStudy(main.current);
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    },
    { dependencies: [current], scope: main, revertOnUpdate: true },
  );

  return (
    <main ref={main} className="cs">
      <CaseStudy
        slug={current}
        mode="page"
        scrollToTop={() => window.scrollTo(0, 0)}
      />
    </main>
  );
}
