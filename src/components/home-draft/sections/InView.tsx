"use client";

import { useEffect, useRef } from "react";
import { PHONE_QUERY } from "./phone";

/**
 * Wraps a picture that plays its story once, when most of it is on screen. The server HTML is the
 * finished picture (no attribute). Once the page script has run, the wrapper reads
 * `data-inview="false"` until the block is seen, then `"true"` for good; the stylesheet draws the
 * "before" state only for the first value, so with no script, or for someone who asked for less
 * motion, the finished picture is all there is.
 *
 * With `replayOnPhone` a card in the phone carousel plays again every time it snaps back into view
 * (it goes back to "false" once it has mostly left), because a card that is off to the side is not
 * "seen" until it arrives.
 */
export function InView({
  children,
  className,
  threshold = 0.5,
  replayOnPhone = false,
}: {
  children: React.ReactNode;
  className?: string;
  threshold?: number;
  replayOnPhone?: boolean;
}) {
  const node = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = node.current;
    if (!element) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const replay = replayOnPhone && window.matchMedia(PHONE_QUERY).matches;
    if (calm || !("IntersectionObserver" in window)) {
      element.setAttribute("data-inview", "seen");
      return;
    }
    if (replay) {
      element.setAttribute("data-inview", "false");
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.intersectionRatio >= threshold) element.setAttribute("data-inview", "true");
            else if (entry.intersectionRatio < 0.2) element.setAttribute("data-inview", "false");
          }
        },
        { threshold: [0, 0.2, threshold] },
      );
      observer.observe(element);
      return () => observer.disconnect();
    }
    const box = element.getBoundingClientRect();
    // Already in view, or above it after a reload: leave it finished, never blink it out and back.
    if (box.top < window.innerHeight * 0.55) {
      element.setAttribute("data-inview", "seen");
      return;
    }
    element.setAttribute("data-inview", "false");
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        element.setAttribute("data-inview", "true");
        observer.disconnect();
      },
      { threshold },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [threshold, replayOnPhone]);

  return (
    <div ref={node} className={className}>
      {children}
    </div>
  );
}
