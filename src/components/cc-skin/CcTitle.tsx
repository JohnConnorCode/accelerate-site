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
 * A page hero's headline, line by line. Each line rises into its mask, and the ink carries one
 * gold highlight band that sweeps once after the entrance, again every 9s, and follows a mouse
 * along the headline (all in cc-skin.css). This component only reports where the pointer is.
 */
export function CcTitle({ lines, id }: { lines: readonly string[]; id?: string }) {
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
    <h1 ref={title} id={id} className="ccs-title" onPointerMove={onMove} onPointerLeave={onLeave}>
      {lines.map((line, index) => (
        <Fragment key={line}>
          <span className="ccs-title-line" style={{ "--i": index } as CSSProperties}>
            <span className="ccs-title-in">{line}</span>
          </span>
          {index < lines.length - 1 ? " " : null}
        </Fragment>
      ))}
    </h1>
  );
}
