"use client";

import { usePathname } from "next/navigation";
import { CaseStudy } from "@/components/case-study/case-study";
import { slugFromPath } from "@/content/projects";

/** A project's own route. "Next project" swaps in place and updates the URL. */
export function CaseStudyPage({ slug }: { slug: string }) {
  const current = slugFromPath(usePathname()) ?? slug;

  return (
    <main className="cs">
      <CaseStudy
        slug={current}
        mode="page"
        scrollToTop={() => window.scrollTo(0, 0)}
      />
    </main>
  );
}
