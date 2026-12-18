import type { CSSProperties } from "react";

/** Marks a block to fade and rise into view once as it scrolls on screen (LandingEffects). The
 * index staggers neighbours. Without script it is simply visible. */
export const reveal = (index = 0) => ({
  "data-reveal": "",
  style: { "--reveal-i": index } as CSSProperties,
});

/** Like `reveal`, for a block inside a row of columns: `index` is its place in its own column and
 * `column` the column's place in the row. The stylesheet decides how far a column's start is offset
 * (side by side the columns cascade; stacked, each column starts afresh). */
export const revealAt = (index: number, column = 0) => ({
  "data-reveal": "",
  style: { "--k": index, "--c": column } as CSSProperties,
});

/** A numeric custom property for the stylesheet (a stagger step, a position). */
export const step = (name: string, value: number | string) =>
  ({ [`--${name}`]: value }) as CSSProperties;
