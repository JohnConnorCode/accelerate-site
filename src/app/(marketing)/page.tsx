import { distributionProfile } from "@/lib/distribution/profile";
import { Suspense } from "react";
import { WorkshopPromotion } from "@/components/events/WorkshopPromotion";
import { neutralPublicIdentity } from "@/lib/distribution/public-identity";
import { tenant } from "@/config/tenant";
import { createNeutralWebsite } from "@/lib/site-studio/neutral-website";
import { WebsitePageContent } from "@/lib/site-studio/website-renderer";
import { renderNativeWebsiteSection } from "@/lib/site-studio/native-renderer";
import { readPublicWebsite } from "@/lib/site-studio/website-public";
import { PublishedWebsitePage, publishedWebsiteMetadata } from "@/lib/site-studio/website-page";
import { seoMetadata } from "@/lib/og";
import { generateFaqJsonLd } from "@/lib/seo";
import { homeFaqs } from "@/content/home-faq";
import { DraftHome } from "@/components/home-draft/DraftHome";
import { marketingPositioning } from "@/content/marketing-positioning";

const bundledMetadata = seoMetadata({
  title: "Accelerate | AI Strategy, Systems & Execution",
  description: marketingPositioning.shortOffer,
  ogTitle: "Find the work costing time and revenue",
  ogSubtitle: "Strategy, custom builds, execution, training, and ongoing improvement",
  path: "/",
});

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": "https://www.acceleratewith.us/#website",
  name: "Accelerate",
  url: "https://www.acceleratewith.us",
  description: marketingPositioning.coreOffer,
  publisher: { "@id": "https://www.acceleratewith.us/#organization" },
  potentialAction: {
    "@type": "SearchAction",
    target: "https://www.acceleratewith.us/learn?q={search_term_string}",
    "query-input": "required name=search_term_string",
  },
};

// The homepage shows the first five questions; the structured data matches what is on the page.
const faqJsonLd = generateFaqJsonLd(homeFaqs.slice(0, 5));

const serviceJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  "@id": "https://www.acceleratewith.us/#service",
  name: "AI Strategy & Systems for Small Business",
  description: marketingPositioning.coreOffer,
  provider: { "@id": "https://www.acceleratewith.us/#organization" },
  serviceType: [
    "AI Strategy & Roadmap",
    "Workflow Automation",
    "Sales & Marketing Automation",
    "Customer Engagement",
    "Content Creation",
    "Data & Reporting",
  ],
  areaServed: { "@type": "Country", name: "United States" },
  offers: {
    "@type": "AggregateOffer",
    lowPrice: "1500",
    highPrice: "7500",
    priceCurrency: "USD",
  },
};

export async function generateMetadata() {
  const published = await publishedWebsiteMetadata("/");
  if (published) return published;
  if (distributionProfile() === "neutral") {
    const identity = neutralPublicIdentity(tenant);
    return {
      title: { absolute: identity.title },
      description: identity.description,
      alternates: { canonical: identity.siteUrl },
    };
  }
  return bundledMetadata;
}

export default async function HomePage() {
  const website = await readPublicWebsite();
  if (website.mode !== "bootstrap") return <PublishedWebsitePage path="/" />;
  if (distributionProfile() === "neutral") {
    const starter = createNeutralWebsite();
    return (
      <WebsitePageContent
        page={starter.pages[0]!}
        assets={starter.assets}
        renderNative={renderNativeWebsiteSection}
      />
    );
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <DraftHome
        promotion={
          <Suspense fallback={null}>
            <WorkshopPromotion />
          </Suspense>
        }
      />
    </>
  );
}
