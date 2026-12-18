import Link from "next/link";
import {
  commandCenterComparisons,
  comparisonReviewedAt,
} from "@/content/command-center-comparisons";
import { seoMetadata } from "@/lib/og";
import { publishedWebsiteOverride, publishedWebsiteMetadata } from "@/lib/site-studio/website-page";
import { CcHero } from "@/components/cc-skin/CcHero";
import { CcReveal } from "@/components/cc-skin/CcReveal";
import { CcPrimaryLink } from "@/components/cc-skin/CcPrimaryLink";
import { LiveWindow } from "@/components/cc-skin/LiveWindow";
import { compareLiveWindow } from "@/content/command-center-live";
import "@/components/cc-skin/pages/product.css";

const metadata = seoMetadata({
  title: "Compare Command Center and alternatives",
  description:
    "Choose between Command Center, CRM platforms, business suites and app builders based on the workflows, ownership and implementation your business needs.",
  path: "/command-center/compare",
});
export async function generateMetadata() {
  return (await publishedWebsiteMetadata("/command-center/compare")) ?? metadata;
}
export default async function ComparePage() {
  const published = await publishedWebsiteOverride("/command-center/compare");
  if (published) return published;
  return (
    <div className="ccs-skin">
      <CcHero
        id="compare-hero"
        eyebrow="Command Center · Compare"
        lines={["Match the platform", "to the work you need."]}
        sub="Start with a complete business workflow, the systems it needs to reach and who will operate it. A CRM, an ERP, an automation builder and a custom business platform solve overlapping needs with different starting points."
        primary={{
          label: "Book a free strategy session",
          href: "/contact",
          track: "command_center_compare_hero",
        }}
        secondary={{ label: "Explore current capabilities", href: "/command-center/features" }}
        titleFit={12}
      >
        <LiveWindow {...compareLiveWindow} minRows={3} />
        <p className="ccs-product-note" style={{ margin: "20px auto 0", textAlign: "center" }}>
          Reviewed {comparisonReviewedAt}. Competitor descriptions come from their official pages.
          Recommendations are our assessment of fit; evaluate current capabilities in your own
          trial.
        </p>
      </CcHero>
      <section className="ccs-section">
        <div className="ccs-inner">
          <CcReveal>
            <div className="ccs-section-head">
              <p className="ccs-label">
                <span className="ccs-num">01 </span>Where we fit
              </p>
              <h2 className="ccs-h2">Where Command Center fits</h2>
              <p className="ccs-lead">
                Choose it when you want connected customer operations and the ability to adapt the
                application: contacts, sales, delivery, billing and marketing provide a base for
                your own workflows and Apps. The MIT-licensed source lets your team control the
                deployment and implementation.
              </p>
            </div>
          </CcReveal>
          <div className="ccs-product-grid">
            <CcReveal>
              <article
                className="ccs-card ccs-card--rail ccs-product-card"
                style={{ height: "100%" }}
              >
                <h3 className="ccs-h3">Start with working business capabilities</h3>
                <p>
                  Combine core records with optional Apps and configured providers. Verify one
                  useful workflow, then extend it around your process.
                </p>
                <Link href="/command-center/features" className="ccs-product-link">
                  Explore current capabilities
                </Link>
              </article>
            </CcReveal>
            <CcReveal delay={100}>
              <article
                className="ccs-card ccs-card--rail ccs-product-card"
                style={{ height: "100%" }}
              >
                <h3 className="ccs-h3">Plan who will build and operate it</h3>
                <p>
                  Self-hosting needs technical ownership of setup, updates, providers and recovery.
                  Accelerate can implement and operate an agreed solution. Hosting and provider
                  usage remain part of the scope.
                </p>
                <Link href="/docs/self-hosting" className="ccs-product-link">
                  Understand implementation requirements
                </Link>
              </article>
            </CcReveal>
          </div>
        </div>
      </section>
      <section className="ccs-section">
        <div className="ccs-inner">
          <CcReveal>
            <div className="ccs-section-head">
              <p className="ccs-label">
                <span className="ccs-num">02 </span>Alternatives
              </p>
              <h2 className="ccs-h2">Consider the alternatives by their strengths.</h2>
            </div>
          </CcReveal>
          <div className="ccs-product-grid">
            {commandCenterComparisons.map((item, i) => (
              <CcReveal key={item.name} delay={(i % 3) * 80}>
                <article className="ccs-card ccs-product-card" style={{ height: "100%" }}>
                  <p className="ccs-label">{item.category}</p>
                  <h3 className="ccs-h3">{item.name}</h3>
                  <p>{item.strength}</p>
                  <p>{item.choose}</p>
                  <p>{item.fit}</p>
                  {item.sources.map((source) => (
                    <a
                      key={source.href}
                      href={source.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ccs-product-link"
                    >
                      {source.title}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  ))}
                </article>
              </CcReveal>
            ))}
          </div>
        </div>
      </section>
      <section className="ccs-section">
        <div className="ccs-inner">
          <CcReveal>
            <div className="ccs-section-head">
              <p className="ccs-label">
                <span className="ccs-num">03 </span>Your test
              </p>
              <h2 className="ccs-h2">Test the job that matters to your team.</h2>
              <p className="ccs-lead">
                Use the same example with each candidate: capture an inquiry, assign its next step,
                hand over won work and prepare billing. Inspect the saved records, connection
                requirements and effort needed to adapt it. For builders, also implement one useful
                change and review the extension path.
              </p>
            </div>
          </CcReveal>
          <div className="ccs-product-actions">
            <CcPrimaryLink
              label="Book a free strategy session"
              href="/contact"
              track="command_center_compare_footer"
            />
            <Link
              href="/demo/command-center/northline-roofing/today?workflow=client"
              className="ccs-btn ccs-btn--secondary"
            >
              Try the client lifecycle
            </Link>
            <Link href="/docs/extend/first-change" className="ccs-btn ccs-btn--secondary">
              Adapt the follow-up report
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
