"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** A block that has been on screen this long is shown whatever the observer said (a block taller
 * than the screen can never reach its ratio, a restored page can miss a callback). */
const SAFETY_MS = 1500;
const REVEAL_RATIO = 0.08;

/** The blocks that carry the hero's own entrance (the `--tl-*` timeline in landing.css). Their
 * animations are over by the time a page comes back from the back/forward cache, and a finished
 * animation cannot be restarted from script, so each block's `animation` is cleared for one frame
 * and handed back to the stylesheet, which starts it again. The board's own loops are left alone. */
const HERO_ENTRANCE = ".landing-header, .lh-line-in, .lh-sub, .lh-actions, .landing-hero .hb";

function replayHeroEntrance() {
  const hero = document.querySelector(".landing-hero");
  if (!hero || hero.getBoundingClientRect().bottom <= 0) return;
  const blocks = Array.from(document.querySelectorAll<HTMLElement>(HERO_ENTRANCE));
  for (const block of blocks) block.style.animation = "none";
  void hero.getBoundingClientRect();
  for (const block of blocks) block.style.removeProperty("animation");
}

/**
 * The page's small amount of motion logic. The page is complete without it: every block is
 * visible in the server HTML. Once this has run it adds `landing-js` to <html>, which is what lets
 * the stylesheet hide a block below the fold until it scrolls into view (and only when the visitor
 * has not asked for reduced motion). It also gives the sticky header its background and border as
 * the page scrolls: the first 24px of scroll fade them in, so a quick flick never makes them pop.
 *
 * It belongs to the page it is mounted by: it starts when the page mounts (a document load or a
 * client navigation, keyed to the path), stops everything and removes `landing-js` when the page
 * unmounts, and starts again when the browser restores the page from its back/forward cache (where
 * nothing remounts): reveals are re-armed, anything already passed is shown, and the hero's entrance
 * plays again. A block that has been on screen for 1.5s is always shown.
 */
export function LandingEffects() {
  const pathname = usePathname();
  useEffect(() => {
    const root = document.documentElement;
    let stop: (() => void) | undefined;

    const start = () => {
      const header = document.querySelector<HTMLElement>(".landing-header");
      const HEADER_FADE_PX = 24;
      let solid = -1;
      const syncHeader = () => {
        if (!header) return;
        const next = Math.min(1, Math.max(0, window.scrollY / HEADER_FADE_PX));
        if (next === solid) return;
        solid = next;
        header.style.setProperty("--header-solid", String(next));
      };
      const show = (element: Element) => element.setAttribute("data-revealed", "");

      // Anything already on screen (or above it, after a reload) is shown before the hidden state
      // exists, so nothing visible ever blinks out and back in.
      const waiting = Array.from(document.querySelectorAll("[data-reveal]")).filter((element) => {
        if (element.hasAttribute("data-revealed")) return false;
        if (element.getBoundingClientRect().top >= window.innerHeight * 0.92) return true;
        show(element);
        return false;
      });
      syncHeader();
      root.classList.add("landing-js");

      const safety = new Map<Element, number>();
      const release = (element: Element) => {
        window.clearTimeout(safety.get(element));
        safety.delete(element);
      };
      let observer: IntersectionObserver | undefined;
      const reveal = (element: Element) => {
        release(element);
        show(element);
        observer?.unobserve(element);
      };
      if ("IntersectionObserver" in window) {
        observer = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              const element = entry.target;
              if (!entry.isIntersecting) release(element);
              else if (entry.intersectionRatio >= REVEAL_RATIO) reveal(element);
              else if (!safety.has(element))
                safety.set(
                  element,
                  window.setTimeout(() => reveal(element), SAFETY_MS),
                );
            }
          },
          { rootMargin: "0px 0px -8% 0px", threshold: [0, REVEAL_RATIO] },
        );
        for (const element of waiting) observer.observe(element);
      } else {
        waiting.forEach(show);
      }

      // Loops stop while their section is off screen: `data-live` is "true" only while any of it shows.
      const watched = Array.from(document.querySelectorAll<HTMLElement>("[data-live-watch]"));
      let live: IntersectionObserver | undefined;
      if ("IntersectionObserver" in window) {
        live = new IntersectionObserver((entries) => {
          for (const entry of entries) {
            (entry.target as HTMLElement).setAttribute(
              "data-live",
              entry.isIntersecting ? "true" : "false",
            );
          }
        });
        for (const element of watched) live.observe(element);
      }

      // On a phone the board card scales up and lifts as it scrolls in. Browsers with scroll-driven
      // animation do it in CSS (animation-timeline: view()); the others get the same progress from an
      // IntersectionObserver ratio, written to --lift and read by the stylesheet (transform only).
      const lifted = Array.from(document.querySelectorAll<HTMLElement>("[data-lift]"));
      let lift: IntersectionObserver | undefined;
      const scrollDriven =
        typeof CSS !== "undefined" &&
        typeof CSS.supports === "function" &&
        CSS.supports("animation-timeline: view()");
      if (!scrollDriven && "IntersectionObserver" in window && lifted.length) {
        const steps = Array.from({ length: 21 }, (_, index) => index / 20);
        lift = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              (entry.target as HTMLElement).style.setProperty(
                "--lift",
                entry.intersectionRatio.toFixed(2),
              );
            }
          },
          { threshold: steps },
        );
        for (const element of lifted) {
          element.setAttribute("data-lift-io", "");
          lift.observe(element);
        }
      }

      window.addEventListener("scroll", syncHeader, { passive: true });
      return () => {
        for (const timer of safety.values()) window.clearTimeout(timer);
        safety.clear();
        live?.disconnect();
        lift?.disconnect();
        observer?.disconnect();
        window.removeEventListener("scroll", syncHeader);
      };
    };

    stop = start();

    // A page restored from the back/forward cache is the same document, frozen: no effect reruns.
    // Re-arm the observers (they may have missed the frames while frozen), show what has been passed
    // and let the hero arrive again.
    const restored = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      stop?.();
      stop = start();
      replayHeroEntrance();
    };
    window.addEventListener("pageshow", restored);

    return () => {
      window.removeEventListener("pageshow", restored);
      stop?.();
      root.classList.remove("landing-js");
    };
  }, [pathname]);
  return null;
}
