"use client";

import { CcReveal } from "@/components/cc-skin/CcReveal";
import { CcPrimaryLink } from "@/components/cc-skin/CcPrimaryLink";
import "@/components/cc-skin/pages/company.css";

const TERMS = ["Free", "30 min", "You keep the written plan", "You talk to John"];

/** Closing band for the company pages: heading, one sentence, the canonical booking button. */
export function CompanyCta({
  label,
  heading,
  body,
  track,
}: {
  label: string;
  heading: string;
  body: string;
  track: string;
}) {
  return (
    <section className="ccs-section" aria-labelledby={`${track}-cta`}>
      <div className="ccs-inner">
        <CcReveal className="ccs-company-grid ccs-company-grid--2">
          <div className="ccs-section-head">
            <p className="ccs-label">{label}</p>
            <h2 id={`${track}-cta`} className="ccs-h2">
              {heading}
            </h2>
          </div>
          <div className="ccs-company-cta">
            <p className="ccs-lead">{body}</p>
            <div className="ccs-actions">
              <CcPrimaryLink label="Book a free strategy session" href="/contact" track={track} />
            </div>
            <ul className="ccs-company-terms">
              {TERMS.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        </CcReveal>
      </div>
    </section>
  );
}
