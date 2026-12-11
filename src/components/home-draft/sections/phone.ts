"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import type { RefObject } from "react";

/** The phone layout: up to 899px, touch first. Every phone-only behaviour reads this one query, so
 * the script and the stylesheet agree on where a phone ends. */
export const PHONE_QUERY = "(max-width: 899px)";
const CALM_QUERY = "(prefers-reduced-motion: reduce)";

function useQuery(query: string, server: boolean) {
  return useSyncExternalStore(
    (notify) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", notify);
      return () => list.removeEventListener("change", notify);
    },
    () => window.matchMedia(query).matches,
    () => server,
  );
}

/** True on a phone-width screen. The server draws the wide layout, so a phone re-renders once. */
export const usePhone = () => useQuery(PHONE_QUERY, false);

/** True when the visitor asked for less motion. The server assumes motion is fine. */
export const useCalm = () => useQuery(CALM_QUERY, false);

/** Whether the element is on screen, and whether the browser tab is showing: loops run only then. */
export function useOnScreen(ref: RefObject<Element | null>, threshold = 0.2) {
  const [seen, setSeen] = useState(false);
  const [shown, setShown] = useState(true);
  useEffect(() => {
    const element = ref.current;
    if (!element || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) setSeen(entry.isIntersecting);
      },
      { threshold },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, threshold]);
  useEffect(() => {
    const sync = () => setShown(document.visibilityState !== "hidden");
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);
  return seen && shown;
}

/** A short tap on devices that can do it (Android; iOS Safari ignores it). */
export function haptic(ms = 10) {
  try {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(ms);
    }
  } catch {
    /* A browser that refuses a vibration is not an error. */
  }
}

/**
 * A horizontal swipe on an element: `onSwipe(-1)` for a swipe to the left (next), `1` for right.
 * Pointer events with `touch-action: pan-y` on the element (the stylesheet sets it), so a vertical
 * scroll is never blocked. All listeners are passive. A swipe is 44px or more across, mostly
 * sideways; a tap never counts. Every swipe has a button elsewhere, so this is only a shortcut.
 */
export function useSwipe(
  ref: RefObject<HTMLElement | null>,
  onSwipe: (direction: -1 | 1) => void,
  enabled: boolean,
) {
  useEffect(() => {
    const element = ref.current;
    if (!element || !enabled) return;
    let startX = 0;
    let startY = 0;
    let id = -1;
    const down = (event: PointerEvent) => {
      if (event.pointerType === "mouse") return;
      id = event.pointerId;
      startX = event.clientX;
      startY = event.clientY;
    };
    const up = (event: PointerEvent) => {
      if (event.pointerId !== id) return;
      id = -1;
      const dx = event.clientX - startX;
      const dy = event.clientY - startY;
      if (Math.abs(dx) < 44 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
      onSwipe(dx < 0 ? -1 : 1);
    };
    const cancel = () => {
      id = -1;
    };
    element.addEventListener("pointerdown", down, { passive: true });
    element.addEventListener("pointerup", up, { passive: true });
    element.addEventListener("pointercancel", cancel, { passive: true });
    return () => {
      element.removeEventListener("pointerdown", down);
      element.removeEventListener("pointerup", up);
      element.removeEventListener("pointercancel", cancel);
    };
  }, [ref, onSwipe, enabled]);
}
