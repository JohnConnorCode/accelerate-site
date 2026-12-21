import { chicagoHeadquarters } from "@/content/chicago";
import { distributionProfile } from "@/lib/distribution/profile";
import { notFound } from "next/navigation";
import Link from "next/link";
import { publishedWebsiteOverride, publishedWebsiteMetadata } from "@/lib/site-studio/website-page";
import { seoMetadata } from "@/lib/og";
import { generateBreadcrumbJsonLd } from "@/lib/seo";
import { tenant } from "@/config/tenant";
import { verticals } from "@/content/verticals";
import { workflowRecipes } from "@/content/workflow-recipes";
import { ChicagoHeadquarters } from "@/components/sections/ChicagoHeadquarters";
import { CompanyCta } from "@/components/sections/CompanyCta";
import { CcHero } from "@/components/cc-skin/CcHero";
import { CcReveal } from "@/components/cc-skin/CcReveal";
import { LiveWindow } from "@/components/cc-skin/LiveWindow";
import { chicagoLiveWindow } from "@/content/company-page";
import "@/components/cc-skin/pages/company.css";
import { PageEngagementTracker } from "@/components/layout/PageEngagementTracker";

const description =
  "Chicago AI consulting and business automation for small businesses. Strategy, custom integrations, managed execution and training, based at Ferris in downtown Chicago.";
const bundledMetadata = seoMetadata({
  title: "Chicago AI Consulting & Small Business Automation",
  description,
  path: "/chicago",
});
const projects = [
  {
    title: "Catering inquiries",
    text: "Capture guest count, delivery needs and dietary requirements, then give the quote review an owner.",
    slug: "restaurants-catering",
  },
  {
    title: "Property engagements",
    text: "Keep owner inquiries and property context together, then assign the agreed onboarding work.",
    slug: "property-management",
  },
  {
    title: "Professional follow-up",
    text: "Prepare for client conversations and make agreed commitments visible to the people responsible.",
    slug: "professional-services",
  },
  {
    title: "Recurring field work",
    text: "Review cleaning scope and site access before handing a recurring engagement to operations.",
    slug: "cleaning-companies",
  },
];

const services = [
  [
    "Strategy & consulting",
    "Identify a specific business problem, the information it needs and how to measure an improvement.",
  ],
  [
    "Custom systems & integrations",
    "Build a workflow, AI agent, internal tool or connection that fits the systems you already rely on.",
  ],
  [
    "Managed execution",
    "Agree on the sales, service, content or administrative work we will operate with your team.",
  ],
  [
    "Training & improvement",
    "Document responsibilities, teach the workflow and review performance against your starting point.",
  ],
];
const pilotSteps = [
  [
    "Bring a real example",
    "Show how a recent request moved through your team, where someone had to chase information and which system holds the final record. For a business serving multiple Chicago locations or suburbs, include travel, delivery windows and site access when they affect the decision.",
  ],
  [
    "Agree on the deliverable",
    "Define the workflow, the tools it touches, the decisions your team retains and the result you need to see. Include training, a written operating guide and who handles exceptions in the project scope.",
  ],
  [
    "Compare the actual work",
    "Record a starting measure such as time to prepare a quote or the number of handoffs missing details. Review the pilot against the same measure and inspect the records behind it before deciding what to expand.",
  ],
  [
    "Account for ongoing costs",
    "Separate implementation from hosting, model usage, connected software and ongoing support. The quote should make responsibilities and recurring costs clear, including what happens when a connected tool is unavailable.",
  ],
];
const faqs = [
  [
    "Do you work with businesses outside downtown?",
    "Yes. We work with small businesses across Chicago and the suburbs. Tell us where your team operates and what the work requires so we can agree on a practical delivery arrangement.",
  ],
  [
    "What should we bring to the first conversation?",
    "A recent example of the process, the tools involved, the person responsible and what happens when it goes wrong. Remove sensitive customer information from examples shared before access is agreed.",
  ],
  [
    "How do you scope cost and success?",
    "We agree on the workflow, integrations, permissions, implementation and ongoing responsibilities before setting scope. Establish a starting measure such as response time or incomplete handoffs, then compare actual results after a pilot.",
  ],
  [
    "Will AI act without our review?",
    "Decisions and permissions depend on the workflow. The platform recipes preserve the approval required by each action policy. Custom work needs explicit boundaries, failure handling and a way to verify completion.",
  ],
];

export default async function ChicagoPage() {
  const published = await publishedWebsiteOverride("/chicago");
  if (published) return published;
  if (distributionProfile() === "neutral") notFound();
  const schema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Chicago AI consulting and business automation",
    description,
    url: `${tenant.brand.siteUrl.replace(/\/$/, "")}/chicago`,
    provider: { "@id": `${tenant.brand.siteUrl.replace(/\/$/, "")}/#organization` },
    areaServed: [{ "@type": "City", name: "Chicago" }, "Chicago suburbs"],
    serviceType: ["AI consulting", "Business automation", "Custom integrations", "AI training"],
  };
  return (
    <div className="ccs-skin">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            generateBreadcrumbJsonLd([
              { name: "Home", url: "/" },
              { name: "Chicago", url: "/chicago" },
            ]),
          ),
        }}
      />
      <CcHero
        id="chicago-hero"
        layout="split"
        eyebrow="Chicago & the suburbs"
        lines={["AI consulting", "for Chicago."]}
        sub={`AI consulting and business automation for Chicago small businesses. Choose the right project, build around your existing tools, and support the team using it. Headquartered at ${chicagoHeadquarters.name}, ${chicagoHeadquarters.address}.`}
        primary={{ label: "Book a free strategy session", href: "/contact", track: "chicago_hero" }}
        secondary={{ label: "Explore practical projects", href: "#projects" }}
      >
        <LiveWindow {...chicagoLiveWindow} minRows={3} />
      </CcHero>

      <section className="ccs-section" aria-labelledby="chicago-start">
        <div className="ccs-inner">
          <div className="ccs-section-head">
            <p className="ccs-label">Start with the operation</p>
            <h2 id="chicago-start" className="ccs-h2">
              Give people time back. Make follow-through easier.
            </h2>
            <p className="ccs-lead">
              Bring us one process that takes too much attention: reviewing requests, chasing
              missing details, preparing customer work or keeping commitments visible. We map what
              happens today and agree on a useful first improvement.
            </p>
          </div>
          <CcReveal>
            <div className="ccs-cells">
              {services.map(([title, text], i) => (
                <div className="ccs-cell" key={title}>
                  <span className="ccs-num">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="ccs-h3">{title}</h3>
                  <p className="ccs-company-text">{text}</p>
                </div>
              ))}
            </div>
          </CcReveal>
          <Link className="ccs-company-link" href="/services">
            Explore the services
          </Link>
        </div>
      </section>

      <section className="ccs-section" aria-labelledby="first-project-title">
        <div className="ccs-inner">
          <div className="ccs-section-head">
            <p className="ccs-label">From a problem to a working pilot</p>
            <h2 id="first-project-title" className="ccs-h2">
              Give the first project a clear finish line.
            </h2>
            <p className="ccs-lead">
              Choose a process that happens often enough to evaluate and has someone ready to own
              it. A useful starting point is a recurring handoff that loses details between people
              or tools, such as a quote request becoming scheduled work.
            </p>
          </div>
          <div className="ccs-company-people">
            {pilotSteps.map(([title, text], i) => (
              <CcReveal key={title} delay={(i % 2) * 70}>
                <div
                  className="ccs-card ccs-card--rail ccs-company-pad"
                  style={{ display: "grid", gap: 12, height: "100%", alignContent: "start" }}
                >
                  <span className="ccs-num">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="ccs-h3">{title}</h3>
                  <p className="ccs-company-text">{text}</p>
                </div>
              </CcReveal>
            ))}
          </div>
        </div>
      </section>

      <section
        id="projects"
        className="ccs-section scroll-mt-24"
        aria-labelledby="chicago-projects"
      >
        <div className="ccs-inner">
          <div className="ccs-section-head">
            <p className="ccs-label">Useful first projects</p>
            <h2 id="chicago-projects" className="ccs-h2">
              Choose a workflow your team recognizes.
            </h2>
            <p className="ccs-lead">
              These are illustrative starting points. Each industry guide explains the decisions,
              setup and result to check, including the integrations that need separate development.
            </p>
          </div>
          <div className="ccs-company-people">
            {projects.map((project, i) => (
              <CcReveal key={project.slug} delay={(i % 2) * 70}>
                <Link
                  href={`/industries/${project.slug}`}
                  className="ccs-card ccs-company-person-card"
                >
                  <span className="ccs-num">{String(i + 1).padStart(2, "0")}</span>
                  <span className="ccs-company-name">{project.title}</span>
                  <span className="ccs-company-text">{project.text}</span>
                  <span className="ccs-label" style={{ marginTop: 8 }}>
                    Explore the workflow
                  </span>
                </Link>
              </CcReveal>
            ))}
          </div>
          <div className="ccs-actions" style={{ marginTop: 24 }}>
            <Link className="ccs-btn ccs-btn--secondary" href="/industries">
              Explore {verticals.length} industries
            </Link>
            <Link className="ccs-btn ccs-btn--secondary" href="/docs/recipes">
              Browse {workflowRecipes.length} workflow recipes
            </Link>
          </div>
        </div>
      </section>

      <section className="ccs-section" aria-labelledby="chicago-workspace">
        <div className="ccs-inner">
          <div className="ccs-section-head">
            <p className="ccs-label">When a shared workspace helps</p>
            <h2 id="chicago-workspace" className="ccs-h2">
              Connect the context behind the work.
            </h2>
            <p className="ccs-lead">
              Command Center brings contacts, pipeline, tasks and reviewed plugin actions together.
              It is one option for your business. A focused workflow or training project may be the
              better first step.
            </p>
          </div>
          <div className="ccs-actions">
            <Link className="ccs-btn ccs-btn--primary" href="/command-center">
              Explore Command Center
            </Link>
            <Link className="ccs-btn ccs-btn--secondary" href="/demo/command-center">
              Try six fictional business demos
            </Link>
          </div>
        </div>
      </section>

      <section className="ccs-section" aria-labelledby="chicago-faq">
        <div className="ccs-inner" style={{ maxWidth: 860 }}>
          <div className="ccs-section-head">
            <p className="ccs-label">Questions</p>
            <h2 id="chicago-faq" className="ccs-h2">
              Planning your first project
            </h2>
          </div>
          <div className="ccs-company-faq">
            {faqs.map(([q, a]) => (
              <details key={q} className="ccs-company-details">
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
          <Link
            className="ccs-company-link"
            href="/learn/chicago-small-businesses-ai-2026"
            style={{ marginTop: 16 }}
          >
            Read the Chicago small-business AI guide
          </Link>
        </div>
      </section>

      <CompanyCta
        label="Start"
        heading="Plan your first improvement."
        body="Thirty minutes about the process that takes too much attention, and where AI or automation may help."
        track="chicago_closing"
      />
      <ChicagoHeadquarters />
      <PageEngagementTracker />
    </div>
  );
}
export async function generateMetadata() {
  const published = await publishedWebsiteMetadata("/chicago");
  if (published) return published;
  if (distributionProfile() === "neutral")
    return { title: "Page unavailable", robots: { index: false } };
  return bundledMetadata;
}
