"use client";

import Image from "next/image";
import Link from "next/link";
import { ChicagoHeadquarters } from "@/components/sections/ChicagoHeadquarters";
import { CompanyCta } from "@/components/sections/CompanyCta";
import { CcHero } from "@/components/cc-skin/CcHero";
import { LiveWindow } from "@/components/cc-skin/LiveWindow";
import { CcReveal } from "@/components/cc-skin/CcReveal";
import { TEAM_MEMBERS } from "@/content/team";
import { aboutLiveWindow } from "@/content/company-page";
import "@/components/cc-skin/pages/company.css";

const VALUES = [
  {
    title: "Start with the right problem",
    description:
      "We learn the operation before recommending a tool, workflow, agent, training program, or integrated system.",
  },
  {
    title: "Build for the real business",
    description:
      "The work fits the tools, language, approvals, and people already in place, with documentation the team can use.",
  },
  {
    title: "Stay through execution",
    description:
      "We can train the team, run the agreed work, measure what changes, and improve the solution after launch.",
  },
];

export function AboutPageContent() {
  const preview = TEAM_MEMBERS.slice(0, 4);
  return (
    <div className="ccs-skin">
      <CcHero
        id="about-hero"
        layout="split"
        eyebrow="About Accelerate"
        lines={["AI that fits the way", "your business works."]}
        sub="We combine strategy, engineering, and hands-on execution. We help a team decide where AI belongs, build the right custom solution, and stay involved until it works."
        primary={{ label: "Book a free strategy session", href: "/contact", track: "about_hero" }}
        secondary={{ label: "Meet the team", href: "/team" }}
      >
        <LiveWindow {...aboutLiveWindow} minRows={3} />
      </CcHero>

      <section className="ccs-section" aria-labelledby="about-story">
        <div className="ccs-inner">
          <div className="ccs-company-grid ccs-company-grid--story">
            <CcReveal>
              <div className="ccs-section-head">
                <p className="ccs-label">
                  <span className="ccs-num">01</span> The origin story
                </p>
                <h2 id="about-story" className="ccs-h2">
                  Why Accelerate exists.
                </h2>
              </div>
              <div className="ccs-company-body">
                <p>
                  Small businesses lose revenue to slow follow-up, missed inquiries, and websites
                  that look fine but bring in nothing. I have seen that up close, and it is a real
                  problem.
                </p>
                <p>
                  So I built the systems those businesses needed, and they worked. Then other owners
                  started asking, &ldquo;Can you set that up for me too?&rdquo;
                </p>
                <p>
                  We take on a limited number of clients so we can operate alongside each one. When
                  your AI agent gives a wrong answer at 11 PM, we fix it by morning. When your
                  pipeline dips, we dig into the data before you notice.
                </p>
                <p>
                  <strong>We are on the hook after launch, which is the part that is hard.</strong>
                </p>
              </div>
            </CcReveal>
            <CcReveal delay={80}>
              <div className="ccs-card ccs-company-pad ccs-company-person">
                <div className="ccs-company-photo">
                  <Image
                    src="/images/john.jpg"
                    alt="John Connor, Founder of Accelerate"
                    width={220}
                    height={220}
                  />
                </div>
                <p className="ccs-label">Founder</p>
                <h3 className="ccs-company-name">John Connor</h3>
                <p className="ccs-company-text">Tech builder. Business owner. Operator.</p>
              </div>
            </CcReveal>
          </div>
        </div>
      </section>

      <section className="ccs-section" aria-labelledby="about-mission">
        <div className="ccs-inner">
          <CcReveal>
            <div className="ccs-card ccs-card--rail ccs-company-pad">
              <p className="ccs-label">Our mission</p>
              <h2 id="about-mission" className="ccs-h3" style={{ marginTop: 12, maxWidth: "36ch" }}>
                Useful AI starts with understanding the work.
              </h2>
              <p className="ccs-lead" style={{ marginTop: 16 }}>
                We find where time is being consumed or revenue is being missed, then choose the
                smallest solution that can make a meaningful difference.
              </p>
            </div>
          </CcReveal>
        </div>
      </section>

      <section className="ccs-section" aria-labelledby="about-values">
        <div className="ccs-inner">
          <div className="ccs-section-head">
            <p className="ccs-label">What we stand for</p>
            <h2 id="about-values" className="ccs-h2">
              Three principles, every project.
            </h2>
          </div>
          <CcReveal>
            <div className="ccs-cells">
              {VALUES.map((v, i) => (
                <div key={v.title} className="ccs-cell">
                  <span className="ccs-num">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="ccs-h3">{v.title}</h3>
                  <p className="ccs-company-text">{v.description}</p>
                </div>
              ))}
            </div>
          </CcReveal>
        </div>
      </section>

      <section className="ccs-section" aria-labelledby="about-team">
        <div className="ccs-inner">
          <div className="ccs-section-head">
            <p className="ccs-label">The team</p>
            <h2 id="about-team" className="ccs-h2">
              Operators and advisors behind the work.
            </h2>
          </div>
          <div className="ccs-company-people ccs-company-people--4">
            {preview.map((m, i) => (
              <CcReveal key={m.slug} delay={i * 60}>
                <Link
                  href={`/team/${m.slug}`}
                  className="ccs-card ccs-company-person-card"
                  aria-label={`${m.name}, ${m.role}`}
                >
                  <span className="ccs-company-photo">
                    <Image src={m.image} alt="" width={240} height={240} />
                  </span>
                  <span className="ccs-company-name" style={{ fontSize: "1.125rem" }}>
                    {m.name}
                  </span>
                  <span className="ccs-label">{m.role}</span>
                </Link>
              </CcReveal>
            ))}
          </div>
          <Link href="/team" className="ccs-company-link">
            Meet the whole team
          </Link>
        </div>
      </section>

      <CompanyCta
        label="Start"
        heading="Let's see if we fit."
        body="Thirty minutes about how the business works, what the team wants to change, and where AI or automation may be useful."
        track="about"
      />
      <ChicagoHeadquarters />
    </div>
  );
}
