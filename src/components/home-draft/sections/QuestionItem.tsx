"use client";

import { Plus } from "lucide-react";
import { useEffect, useRef } from "react";
import type { MouseEvent } from "react";
import { useCalm, usePhone } from "./phone";
import { reveal } from "./reveal";

const OPEN_MS = 320;
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

/**
 * One question. On a wide screen the stylesheet eases the answer open (::details-content); on a
 * phone the browser may not be able to, so the answer is opened and closed here by animating the
 * element's height and the answer's opacity and rise. The element is still a real <details>: with
 * no script, or under reduced motion, it simply opens and closes.
 */
export function QuestionItem({
  question,
  answer,
  index,
}: {
  question: string;
  answer: string;
  index: number;
}) {
  const node = useRef<HTMLDetailsElement>(null);
  const motion = useRef<Animation[]>([]);
  const phone = usePhone();
  const calm = useCalm();

  useEffect(
    () => () => {
      motion.current.forEach((animation) => animation.cancel());
    },
    [],
  );

  const toggle = (event: MouseEvent<HTMLElement>) => {
    const details = node.current;
    const summary = event.currentTarget;
    const text = details?.querySelector<HTMLElement>(".qa-answer");
    if (!phone || calm || !details || !text || typeof details.animate !== "function") return;
    event.preventDefault();
    motion.current.forEach((animation) => animation.cancel());
    motion.current = [];
    const opening = !details.open;
    const from = details.offsetHeight;
    if (opening) details.open = true;
    const to = opening ? details.offsetHeight : summary.offsetHeight;
    details.style.overflow = "hidden";
    const frame = details.animate(
      [{ height: `${from}px` }, { height: `${to}px` }],
      { duration: OPEN_MS, easing: EASE },
    );
    const words = text.animate(
      opening
        ? [
            { opacity: 0, transform: "translateY(-6px)" },
            { opacity: 1, transform: "none" },
          ]
        : [
            { opacity: 1, transform: "none" },
            { opacity: 0, transform: "translateY(-6px)" },
          ],
      { duration: OPEN_MS, easing: EASE, fill: "both" },
    );
    motion.current = [frame, words];
    frame.onfinish = () => {
      details.style.overflow = "";
      if (!opening) details.open = false;
      words.cancel();
    };
    frame.oncancel = () => {
      details.style.overflow = "";
    };
  };

  return (
    <details ref={node} className="qa-item" {...reveal(index + 1)}>
      <summary onClick={toggle}>
        <span className="qa-question">{question}</span>
        <span className="qa-plus" aria-hidden="true">
          <Plus className="qa-plus-icon" aria-hidden />
        </span>
      </summary>
      <p className="qa-answer">{answer}</p>
    </details>
  );
}
