import Link from "next/link";
import { seoMetadata } from "@/lib/og";
import { publishedWebsiteOverride, publishedWebsiteMetadata } from "@/lib/site-studio/website-page";
import { BusinessAreaCards } from "@/components/command-center/BusinessAreaCards";
import { CcHero } from "@/components/cc-skin/CcHero";
import { CcReveal } from "@/components/cc-skin/CcReveal";
import { CcPrimaryLink } from "@/components/cc-skin/CcPrimaryLink";
import { LiveWindow } from "@/components/cc-skin/LiveWindow";
import { featuresLiveWindow } from "@/content/command-center-live";
import "@/components/cc-skin/pages/product.css";

const metadata = seoMetadata({
  title: "Command Center features",
  description:
    "Customers, sales, delivery, billing, marketing and custom Apps. Explore what Command Center does, the business work it supports and how to adapt it.",
  path: "/command-center/features",
});
export async function generateMetadata() {
  return (await publishedWebsiteMetadata("/command-center/features")) ?? metadata;
}
export default async function FeaturesPage() {
  const published = await publishedWebsiteOverride("/command-center/features");
  if (published) return published;
  return (
    <div className="ccs-skin">
      <CcHero
        id="features-hero"
        eyebrow="Command Center · Features"
        lines={["Customer work,", "connected across the business."]}
        sub="Start with the work your team needs to do. Each area combines useful capabilities, a practical example and a path to adapt the platform."
        primary={{
          label: "Book a free strategy session",
          href: "/contact",
          track: "command_center_features_hero",
        }}
        secondary={{ label: "Try a connected workflow", href: "/demo/command-center#workflows" }}
        titleFit={13}
      >
        <LiveWindow {...featuresLiveWindow} minRows={3} />
      </CcHero>
      <section className="ccs-section">
        <div className="ccs-inner">
          <CcReveal>
            <div className="ccs-section-head">
              <p className="ccs-label">
                <span className="ccs-num">01 </span>Business areas
              </p>
              <h2 className="ccs-h2">Find the tools for the work your team does.</h2>
            </div>
          </CcReveal>
          <div className="ccs-product-embed">
            <BusinessAreaCards />
          </div>
        </div>
      </section>
      <section className="ccs-section">
        <div className="ccs-inner">
          <CcReveal>
            <div className="ccs-section-head">
              <p className="ccs-label">
                <span className="ccs-num">02 </span>One foundation
              </p>
              <h2 className="ccs-h2">Use the same foundation across the workflow.</h2>
              <p className="ccs-lead">
                A customer can have conversations, opportunities, proposals, delivery tasks and
                billing records. The shared identity and services let people, AI and custom Apps
                work with those records instead of maintaining separate copies.
              </p>
            </div>
          </CcReveal>
          <div className="ccs-product-actions">
            <CcPrimaryLink
              label="Book a free strategy session"
              href="/contact"
              track="command_center_features_footer"
            />
            <Link href="/demo/command-center#workflows" className="ccs-btn ccs-btn--secondary">
              Try a connected workflow
            </Link>
            <Link href="/command-center/compare" className="ccs-btn ccs-btn--secondary">
              Compare your options
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
