"use client";

import {
  Fragment,
  useCallback,
  useEffect,
  useRef,
  type CSSProperties,
  type PointerEvent,
} from "react";

/**
 * The hero headline. Each line is a mask over the line that rises into it (the entrance), and the
 * ink of the text carries one soft highlight band (the sheen, all in landing.css): it sweeps once
 * when the entrance ends and again every 9s, and on a desktop it follows the cursor along the
 * headline. The server renders the finished headline; this component only reports where the
 * pointer is, as one number (--sheen-px, a percentage of the copy column), and whether it is there
 * (data-follow). The stylesheet decides whether that does anything: fine pointers only, and never
 * under reduced motion.
 */
export function HeroTitle({ lines }: { lines: readonly string[] }) {
  const title = useRef<HTMLHeadingElement>(null);
  const frame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const onMove = useCallback((event: PointerEvent<HTMLHeadingElement>) => {
    if (event.pointerType !== "mouse") return;
    const heading = title.current;
    const column = heading?.parentElement;
    if (!heading || !column) return;
    const { clientX } = event;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const box = column.getBoundingClientRect();
      if (!box.width) return;
      const share = Math.max(0, Math.min(1, (clientX - box.left) / box.width));
      heading.style.setProperty("--sheen-px", `${(share * 100).toFixed(1)}%`);
      heading.dataset.follow = "";
    });
  }, []);

  const onLeave = useCallback(() => {
    const heading = title.current;
    if (!heading) return;
    cancelAnimationFrame(frame.current);
    delete heading.dataset.follow;
    heading.style.removeProperty("--sheen-px");
  }, []);

  return (
    <h1
      ref={title}
      id="landing-hero-title"
      className="lh-title"
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      {lines.map((line, index) => (
        <Fragment key={line}>
          <span className="lh-line" style={{ "--i": index } as CSSProperties}>
            <span className="lh-line-in">{line}</span>
          </span>
          {index < lines.length - 1 ? " " : null}
        </Fragment>
      ))}
    </h1>
  );
}
