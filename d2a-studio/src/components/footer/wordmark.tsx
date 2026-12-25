import type { CSSProperties } from "react";
import { BrandsLink } from "@/components/ui/brands-link";
import { brands, site } from "@/content/site";

function Letters({ word, className }: { word: string; className: string }) {
  return (
    <span className={className}>
      {[...word].map((letter, i) => (
        <span key={i} className="wm-letter">
          <span style={{ "--i": i } as CSSProperties}>{letter}</span>
        </span>
      ))}
    </span>
  );
}

/** The big name. Its second word rolls over to the other studio's. */
export function Wordmark() {
  const [first, ours] = site.name.split(" ");
  const theirs = brands.name.split(" ")[1];

  return (
    <BrandsLink className="wm">
      <span className="wm-ask">
        {brands.question}{" "}
        <span className="wm-visit">
          {brands.visit} <span aria-hidden="true">↗</span>
        </span>
      </span>
      <span className="wordmark" aria-hidden="true">
        <span className="wm-name">
          <Letters word={first} className="wm-first" />{" "}
          <span className="wm-roll">
            <Letters word={ours} className="wm-ours" />
            <Letters word={theirs} className="wm-theirs" />
          </span>
        </span>
      </span>
    </BrandsLink>
  );
}
