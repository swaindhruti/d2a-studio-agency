"use client";

import { useLayoutEffect, useRef } from "react";

const FROM_LANDING = ":active-view-transition-type(to-place)";

/**
 * Marks the page with data-enter, which plays the hero's entrance from CSS so
 * that it starts with the first paint. The mark comes off once it has played:
 * Next.js keeps visited pages mounted, and showing one again would replay it.
 */
export function PlaceEntrance({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  const rootRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const finish = () => root.removeAttribute("data-enter");

    // The landing page brings the hero in itself, and a link to a trip further
    // down must not measure its scroll target while the page is moving.
    const fromLanding =
      CSS.supports(`selector(${FROM_LANDING})`) &&
      document.documentElement.matches(FROM_LANDING);
    if (fromLanding || window.location.hash) {
      finish();
      return;
    }

    const entrance = root
      .getAnimations({ subtree: true })
      .filter((animation) => animation instanceof CSSAnimation);
    void Promise.allSettled(entrance.map(({ finished }) => finished)).then(
      finish,
    );
  }, []);

  return (
    <div ref={rootRef} data-enter="" className={className}>
      {children}
    </div>
  );
}
