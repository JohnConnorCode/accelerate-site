"use client";

import Image from "next/image";
import Link from "next/link";
import { CompanyCta } from "@/components/sections/CompanyCta";
import { CcHero } from "@/components/cc-skin/CcHero";
import { LiveWindow } from "@/components/cc-skin/LiveWindow";
import { CcReveal } from "@/components/cc-skin/CcReveal";
import { TEAM_MEMBERS } from "@/content/team";
import { teamLiveWindow } from "@/content/company-page";
import "@/components/cc-skin/pages/company.css";

export function TeamPageContent() {
  return (
    <div className="ccs-skin">
      <CcHero
        id="team-hero"
        layout="split"
        eyebrow="The team"
        lines={["Operators and advisors", "behind the work."]}
        sub="Operators who build and run AI systems for real businesses, backed by advisors who have done it at serious scale."
        primary={{ label: "Book a free strategy session", href: "/contact", track: "team_hero" }}
      >
        <LiveWindow {...teamLiveWindow} minRows={3} />
      </CcHero>

      <section className="ccs-section" aria-labelledby="team-list">
        <div className="ccs-inner">
          <div className="ccs-section-head">
            <p className="ccs-label">Who you work with</p>
            <h2 id="team-list" className="ccs-h2">
              Four people, one team.
            </h2>
          </div>
          <div className="ccs-company-people">
            {TEAM_MEMBERS.map((m, i) => (
              <CcReveal key={m.slug} delay={(i % 2) * 70}>
                <Link
                  href={`/team/${m.slug}`}
                  className="ccs-card ccs-company-person-card"
                  aria-label={`${m.name}, ${m.role}. Read bio.`}
                >
                  <span className="ccs-company-photo">
                    <Image src={m.image} alt={m.imageAlt} width={480} height={480} />
                  </span>
                  <span className="ccs-num">{String(i + 1).padStart(2, "0")}</span>
                  <span className="ccs-company-name">{m.name}</span>
                  <span className="ccs-label">{m.role}</span>
                  {m.slug === "john-connor" ? null : (
                    <span className="ccs-company-text">{m.summary}</span>
                  )}
                  <span className="ccs-label" style={{ marginTop: 8 }}>
                    Read bio
                  </span>
                </Link>
              </CcReveal>
            ))}
          </div>
        </div>
      </section>

      <CompanyCta
        label="Work with us"
        heading="Meet us on a call."
        body="Thirty minutes about how the business works and where AI or automation may be useful."
        track="team"
      />
    </div>
  );
}
