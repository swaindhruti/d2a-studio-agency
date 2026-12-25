"use client";

import type { ComponentProps } from "react";
import { brands } from "@/content/site";
import { leaveThroughCurtain } from "@/lib/curtain";
import { isPlainClick } from "@/lib/is-plain-click";

/** A link to the agency's other site that leaves through its curtain. */
export function BrandsLink(props: Omit<ComponentProps<"a">, "href">) {
  return (
    <a
      {...props}
      href={brands.url}
      onClick={(event) => {
        if (!isPlainClick(event)) return;
        event.preventDefault();
        leaveThroughCurtain(brands.url, brands.name);
      }}
    />
  );
}
