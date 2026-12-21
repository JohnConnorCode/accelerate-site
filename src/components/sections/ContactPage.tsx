"use client";

import { ChicagoHeadquarters } from "@/components/sections/ChicagoHeadquarters";
import { Mail, Clock, Zap, Check } from "lucide-react";
import { CcHero } from "@/components/cc-skin/CcHero";
import { LiveWindow } from "@/components/cc-skin/LiveWindow";
import { CcReveal } from "@/components/cc-skin/CcReveal";
import { contactLiveWindow } from "@/content/company-page";
import { ContactForm } from "@/components/sections/ContactForm";
import { CalendlyEmbed } from "@/components/sections/CalendlyEmbed";
import { hasScheduler } from "@/lib/booking";
import "@/components/cc-skin/pages/company.css";

const INFO_CARDS = [
  {
    icon: Mail,
    label: "Email",
    value: "john@acceleratewith.us",
    href: "mailto:john@acceleratewith.us",
  },
  {
    icon: Clock,
    label: "Response time",
    value: "Within 1 business day",
  },
  {
    icon: Zap,
    label: "AI strategy session",
    value: "Free · directly with John",
  },
] as const;

const RISK_REVERSAL = [
  "Where AI or automation may be useful",
  "Whether the right next step is advice, a build, training, or execution",
  "A written recommendation you can use either way",
];

export function ContactPageContent() {
  return (
    <div className="ccs-skin">
      <CcHero
        id="contact-hero"
        layout="split"
        eyebrow="Contact"
        lines={["Let's talk."]}
        sub="Tell us what is breaking. We reply within one business day. The session is with John."
        primary={{ label: "Book a free strategy session", href: "#book", track: "contact_hero" }}
      >
        <LiveWindow {...contactLiveWindow} minRows={3} />
      </CcHero>

      <section id="book" className="ccs-section scroll-mt-24" aria-labelledby="contact-book">
        <div className="ccs-inner">
          <div className="ccs-company-grid ccs-company-grid--2">
            <CcReveal>
              <div className="ccs-section-head">
                <p className="ccs-label">
                  <span className="ccs-num">01</span> Start here
                </p>
                <h2 id="contact-book" className="ccs-h2">
                  Book your free AI strategy session.
                </h2>
              </div>
              <div style={{ display: "grid", gap: 12 }}>
                {INFO_CARDS.map((card) => {
                  const Icon = card.icon;
                  const href = "href" in card ? card.href : undefined;
                  const inner = (
                    <>
                      <Icon width={20} height={20} strokeWidth={1.5} aria-hidden="true" />
                      <span style={{ display: "grid", gap: 2 }}>
                        <span className="ccs-label">{card.label}</span>
                        <span style={{ color: "var(--ccs-ink)", fontWeight: 500 }}>
                          {card.value}
                        </span>
                      </span>
                    </>
                  );
                  const shell = "ccs-card ccs-company-info";
                  return href ? (
                    <a key={card.label} href={href} data-cursor="link" className={shell}>
                      {inner}
                    </a>
                  ) : (
                    <div key={card.label} className={shell}>
                      {inner}
                    </div>
                  );
                })}
              </div>
            </CcReveal>

            {/* The active booking path. The manual form stays as a fallback. */}
            <CcReveal delay={80}>
              <div className="ccs-card ccs-company-pad">
                {hasScheduler() ? (
                  <>
                    <p className="ccs-company-text" style={{ marginBottom: 20 }}>
                      Choose a time directly on John&rsquo;s calendar.
                    </p>
                    <CalendlyEmbed />
                    <details className="ccs-company-details" style={{ marginTop: 20 }}>
                      <summary>Prefer to send context first?</summary>
                      <div>
                        <ContactForm />
                      </div>
                    </details>
                  </>
                ) : (
                  <>
                    <p className="ccs-company-text" style={{ marginBottom: 20 }}>
                      Tell us what is going on and John comes back with times that work, usually the
                      same day.
                    </p>
                    <ContactForm />
                  </>
                )}
              </div>
            </CcReveal>
          </div>
        </div>
      </section>

      <section className="ccs-section" aria-labelledby="contact-walk">
        <div className="ccs-inner">
          <div className="ccs-company-grid ccs-company-grid--2">
            <div className="ccs-section-head">
              <p className="ccs-label">What you walk away with</p>
              <h2 id="contact-walk" className="ccs-h2">
                A useful next step, in writing.
              </h2>
            </div>
            <CcReveal>
              <ul className="ccs-company-list">
                {RISK_REVERSAL.map((item) => (
                  <li key={item}>
                    <Check width={18} height={18} strokeWidth={2} aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </CcReveal>
          </div>
        </div>
      </section>
      <ChicagoHeadquarters />
    </div>
  );
}
