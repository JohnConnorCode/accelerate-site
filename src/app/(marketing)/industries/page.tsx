import Link from "next/link";
import { publishedWebsiteOverride, publishedWebsiteMetadata } from "@/lib/site-studio/website-page";
import { seoMetadata } from "@/lib/og";
import { generateBreadcrumbJsonLd } from "@/lib/seo";
import { verticals } from "@/content/verticals";
import { workflowRecipes } from "@/content/workflow-recipes";
import { industriesLiveWindow } from "@/content/industry-live-window";
import { CcHero } from "@/components/cc-skin/CcHero";
import { CcReveal } from "@/components/cc-skin/CcReveal";
import { LiveWindow } from "@/components/cc-skin/LiveWindow";
import { CcPrimaryLink } from "@/components/cc-skin/CcPrimaryLink";
import "@/components/cc-skin/pages/industries.css";

const bundledMetadata = seoMetadata({
  title: "AI & Business Automation by Industry",
  description:
    "Explore practical AI and automation workflows for small businesses, with industry-specific recipes, reviewed decisions and clear implementation boundaries.",
  path: "/industries",
});
const groups = [...new Set(verticals.map((vertical) => vertical.group))];
export default async function IndustriesPage() {
  const published = await publishedWebsiteOverride("/industries");
  if (published) return published;
  return (
    <div className="ccs-skin">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            generateBreadcrumbJsonLd([
              { name: "Home", url: "/" },
              { name: "Industries", url: "/industries" },
            ]),
          ),
        }}
      />
      <CcHero
        id="industries-hero"
        eyebrow={`${verticals.length} industries · ${workflowRecipes.length} practical recipes`}
        lines={["Start with the work", "your business does."]}
        sub="Find a workflow your team recognizes. We help choose the right AI project, build and connect the tools, and support the people doing the work."
        primary={{
          label: "Book a free strategy session",
          href: "/contact",
          track: "industries_hero",
        }}
        secondary={{ label: "Browse the recipes", href: "/docs/recipes" }}
        titleFit={11}
      >
        <LiveWindow {...industriesLiveWindow} minRows={4} />
        <nav aria-label="Industry categories" className="ccs-ind-groups">
          {groups.map((group, index) => (
            <a className="ccs-ind-chip" key={group} href={`#industry-group-${index}`}>
              {group}
            </a>
          ))}
        </nav>
      </CcHero>
      <section className="ccs-section">
        <div className="ccs-inner">
          {groups.map((group, index) => (
            <div id={`industry-group-${index}`} key={group} className="ccs-ind-group">
              <CcReveal>
                <div className="ccs-ind-group-head">
                  <span className="ccs-num">{String(index + 1).padStart(2, "0")}</span>
                  <h2 className="ccs-h3">{group}</h2>
                </div>
              </CcReveal>
              <div className="ccs-ind-grid">
                {verticals
                  .filter((vertical) => vertical.group === group)
                  .map((vertical, cardIndex) => (
                    <CcReveal key={vertical.slug} delay={(cardIndex % 3) * 70}>
                      <Link href={`/industries/${vertical.slug}`} className="ccs-card ccs-ind-card">
                        <h3 className="ccs-h3">{vertical.name}</h3>
                        <p>
                          {vertical.heroHeadlineWhite} {vertical.heroHeadlineGold}
                        </p>
                        <span className="ccs-label">
                          Explore {vertical.name.toLowerCase()} workflows
                        </span>
                      </Link>
                    </CcReveal>
                  ))}
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className="ccs-section">
        <div className="ccs-inner">
          <CcReveal>
            <div className="ccs-section-head">
              <h2 className="ccs-h2">Your workflow can be different.</h2>
              <p className="ccs-lead">
                These examples show possible starting points. We can scope a focused integration,
                custom tool, training or managed execution around your business. Command Center is
                available when a shared workspace helps.
              </p>
            </div>
            <div className="ccs-ind-close">
              <CcPrimaryLink
                label="Book a free strategy session"
                href="/contact"
                track="industries_closing"
              />
              <Link className="ccs-btn ccs-btn--secondary" href="/chicago">
                Based in Chicago, serving small businesses
              </Link>
            </div>
          </CcReveal>
        </div>
      </section>
    </div>
  );
}
export async function generateMetadata() {
  return (await publishedWebsiteMetadata("/industries")) ?? bundledMetadata;
}
