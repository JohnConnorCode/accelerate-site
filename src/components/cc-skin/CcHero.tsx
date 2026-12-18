import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import { CcPrimaryLink } from "./CcPrimaryLink";
import { CcTitle } from "./CcTitle";
import "./cc-skin.css";

export interface CcHeroAction {
  label: string;
  href: string;
  /** The placement name for the strategy-call conversion event (primary button only). */
  track?: string;
}

/**
 * A page hero in the Command Center skin: the blueprint sheet, a mono eyebrow, the headline with
 * its sheen, one sentence, a primary and a quiet secondary button, and a live visual (usually a
 * LiveWindow). "center" stacks the visual under the copy, as on the draft homepage; "split" puts it
 * beside the copy on a wide screen. Its entrance is one CSS timeline. The floating booking bar
 * stays away while the hero is on screen.
 */
export function CcHero({
  id,
  eyebrow,
  lines,
  sub,
  primary,
  secondary,
  layout = "center",
  titleFit,
  children,
}: {
  id: string;
  eyebrow?: string;
  /** The headline, one entry per line. Keep each line short enough to fit a phone. */
  lines: readonly string[];
  sub?: ReactNode;
  primary?: CcHeroAction;
  secondary?: CcHeroAction;
  layout?: "center" | "split";
  /** Roughly the longest line's width in ems; the headline shrinks to fit its column. */
  titleFit?: number;
  children?: ReactNode;
}) {
  const titleId = `${id}-title`;
  const copy = (
    <div
      className="ccs-hero-copy"
      style={titleFit ? ({ "--ccs-title-fit": titleFit } as CSSProperties) : undefined}
    >
      {eyebrow ? <p className="ccs-label ccs-hero-eyebrow">{eyebrow}</p> : null}
      <CcTitle lines={lines} id={titleId} />
      {sub ? <p className="ccs-sub">{sub}</p> : null}
      {primary || secondary ? (
        <div className="ccs-actions">
          {primary ? (
            <CcPrimaryLink label={primary.label} href={primary.href} track={primary.track} />
          ) : null}
          {secondary ? (
            <Link href={secondary.href} className="ccs-btn ccs-btn--secondary">
              {secondary.label}
            </Link>
          ) : null}
        </div>
      ) : null}
    </div>
  );
  return (
    <section
      id={id}
      className={`ccs-hero ${layout === "split" ? "ccs-hero--split" : ""}`}
      aria-labelledby={titleId}
      data-booking-cta=""
    >
      <div className="ccs-inner">
        {layout === "split" ? (
          <div className="ccs-hero-grid">
            {copy}
            {children ? <div className="ccs-hero-visual">{children}</div> : null}
          </div>
        ) : (
          <>
            {copy}
            {children ? <div className="ccs-hero-visual">{children}</div> : null}
          </>
        )}
      </div>
    </section>
  );
}
