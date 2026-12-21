import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { GET_STARTED, GET_STARTED_HREF, sections } from "@/content/home-draft-sections";
import { reveal, step } from "./reveal";

/** Connector lines behind the block: each carries a dot that travels along it. Decorative. */
const lines = [
  { top: 18, side: "left", length: 30, duration: 7, delay: 0 },
  { top: 34, side: "right", length: 24, duration: 9, delay: -3 },
  { top: 66, side: "left", length: 22, duration: 8, delay: -5 },
  { top: 82, side: "right", length: 32, duration: 10, delay: -1 },
] as const;

/** Section 7. A full-bleed inverted block with the page's last, largest button. A faint dot grid
 * drifts behind it and dots travel along connector lines. Under reduced motion it all rests. */
export function FinalCta() {
  const copy = sections.closing;
  return (
    <section
      className="ls ls--ink hd-cta"
      aria-labelledby="cta-title"
      data-live-watch=""
      data-booking-cta=""
    >
      <div className="cta-motif" aria-hidden="true">
        <span className="cta-dots" />
        {lines.map((line) => (
          <span
            key={line.top}
            className="cta-line"
            data-side={line.side}
            style={{
              ...step("top", `${line.top}%`),
              ...step("len", `${line.length}%`),
              ...step("dur", `${line.duration}s`),
              ...step("delay", `${line.delay}s`),
            }}
          >
            <span className="cta-pulse" />
          </span>
        ))}
      </div>
      <div className="landing-inner cta-inner">
        <h2 id="cta-title" className="cta-title" {...reveal()}>
          {copy.title}
        </h2>
        <div {...reveal(1)}>
          <Link href={GET_STARTED_HREF} className="hd-button cta-button">
            {GET_STARTED}
            <ArrowRight className="cta-arrow" aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}
