"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { useCalm, useOnScreen, usePhone } from "./phone";

/** How long a step rests before the carousel moves to the next, while it is on screen. */
const DWELL_MS = 4800;

/**
 * The phone's "How it works": the three steps are one row you swipe (native scroll with snap, so it
 * works with no script at all), with a dot under it for each step. The dots track the scroll
 * position and are buttons, so the swipe always has an alternative. While the row is on screen and
 * the visitor has not touched it, it moves on to the next step on its own, once through, and it
 * never moves again after a touch, a wheel, a key or a dot. Under reduced motion it never moves.
 * The picture inside each card plays when its card snaps into view (see InView).
 */
export function GsCarousel({
  children,
  labels,
  groupLabel,
}: {
  children: ReactNode;
  /** The accessible name of each dot, in order. */
  labels: string[];
  groupLabel: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const phone = usePhone();
  const calm = useCalm();
  const onScreen = useOnScreen(root, 0.6);
  const [index, setIndex] = useState(0);
  const [auto, setAuto] = useState(true);
  const last = labels.length - 1;

  const scroller = useCallback(
    () => root.current?.querySelector<HTMLElement>(".gs-steps") ?? null,
    [],
  );

  const goTo = useCallback(
    (target: number, smooth: boolean) => {
      const list = scroller();
      const card = list?.children[target] as HTMLElement | undefined;
      const first = list?.children[0] as HTMLElement | undefined;
      if (!list || !card || !first) return;
      list.scrollTo({
        left: card.offsetLeft - first.offsetLeft,
        behavior: smooth ? "smooth" : "auto",
      });
    },
    [scroller],
  );

  // The dots follow the scroll position, whoever moves it; a touch, wheel or key stops the auto-advance.
  useEffect(() => {
    const list = scroller();
    if (!list || !phone) return;
    let frame = 0;
    const read = () => {
      frame = 0;
      const first = list.children[0] as HTMLElement | undefined;
      const second = list.children[1] as HTMLElement | undefined;
      if (!first || !second) return;
      const stride = second.offsetLeft - first.offsetLeft;
      const next = Math.min(last, Math.max(0, Math.round(list.scrollLeft / Math.max(stride, 1))));
      setIndex(next);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    const stop = () => setAuto(false);
    list.addEventListener("scroll", onScroll, { passive: true });
    list.addEventListener("pointerdown", stop, { passive: true });
    list.addEventListener("wheel", stop, { passive: true });
    list.addEventListener("keydown", stop);
    read();
    return () => {
      if (frame) cancelAnimationFrame(frame);
      list.removeEventListener("scroll", onScroll);
      list.removeEventListener("pointerdown", stop);
      list.removeEventListener("wheel", stop);
      list.removeEventListener("keydown", stop);
    };
  }, [scroller, phone, last]);

  // Auto-advance: once through while on screen, then it rests on the last step.
  useEffect(() => {
    if (!phone || calm || !auto || !onScreen) return;
    if (index >= last) return;
    const timer = window.setTimeout(() => goTo(index + 1, true), DWELL_MS);
    return () => window.clearTimeout(timer);
  }, [phone, calm, auto, onScreen, index, last, goTo]);

  return (
    <div ref={root} className="gs-carousel">
      {children}
      {phone && (
        <div className="gs-dots" role="group" aria-label={groupLabel}>
          {labels.map((label, position) => (
            <button
              key={label}
              type="button"
              className="gs-dot"
              aria-label={label}
              aria-current={position === index ? "step" : undefined}
              onClick={() => {
                setAuto(false);
                goTo(position, !calm);
              }}
            >
              <span className="gs-dot-mark" aria-hidden="true" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
