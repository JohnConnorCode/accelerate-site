import { publishedWebsiteOverride, publishedWebsiteMetadata } from "@/lib/site-studio/website-page";
import type { Metadata } from "next";
import { WorkIndex } from "@/components/work/WorkIndex";
import { CcHero } from "@/components/cc-skin/CcHero";
import { LiveWindow } from "@/components/cc-skin/LiveWindow";
import { workLiveWindow } from "@/content/work-live-window";
import { generateBreadcrumbJsonLd } from "@/lib/seo";

const bundledMetadata: Metadata = {
  title: "Selected Work",
  description:
    "Selected work showing how Accelerate identifies business constraints, builds custom AI and automation systems, and improves the work around them.",
  alternates: { canonical: "/work" },
  openGraph: {
    title: "Selected Work | Accelerate",
    description:
      "Strategy, custom systems, and execution built around how the business actually works.",
    url: "/work",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Selected Work | Accelerate",
    description:
      "Strategy, custom systems, and execution built around how the business actually works.",
  },
};

export default async function WorkPage() {
  const published = await publishedWebsiteOverride("/work");
  if (published) return published;
  const breadcrumb = generateBreadcrumbJsonLd([
    { name: "Home", url: "/" },
    { name: "Work", url: "/work" },
  ]);
  return (
    <div className="ccs-skin">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      <CcHero
        id="work-hero"
        eyebrow="Selected work"
        lines={["Built for the work", "behind the business."]}
        sub="We start with the business, find where time or revenue is being lost, and build the right-sized answer. Every case below shows that capability in practice."
        primary={{
          label: "Book a free strategy session",
          href: "/contact",
          track: "work_index_hero",
        }}
        secondary={{ label: "See the cases", href: "#cases" }}
        titleFit={11}
      >
        <LiveWindow {...workLiveWindow} minRows={4} />
      </CcHero>
      <WorkIndex />
    </div>
  );
}

export async function generateMetadata() {
  return (await publishedWebsiteMetadata("/work")) ?? bundledMetadata;
}
