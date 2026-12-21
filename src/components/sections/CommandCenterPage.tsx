import Link from "next/link";
import {
  ArrowRight,
  Code2,
  FileText,
  Megaphone,
  MessagesSquare,
  Receipt,
  Sparkles,
  Target,
  Truck,
  Github,
  type LucideIcon,
} from "lucide-react";
import { ProductSlider } from "@/components/media/ProductSlider";
import { PRODUCT_SCREENSHOTS } from "@/content/product-screenshots";
import { businessAreas, commandCenterPositioning } from "@/content/command-center-business";
import type { BusinessAreaId } from "@/content/command-center-contract";
import { productFaqs } from "@/content/command-center-faq";
import { CcHero } from "@/components/cc-skin/CcHero";
import { CcPrimaryLink } from "@/components/cc-skin/CcPrimaryLink";
import { CcReveal } from "@/components/cc-skin/CcReveal";
import { LiveWindow } from "@/components/cc-skin/LiveWindow";
import { commandCenterLiveWindow } from "@/content/command-center-live";
import "@/components/cc-skin/pages/product.css";

const areaIcons: Record<BusinessAreaId, LucideIcon> = {
  "customer-context": MessagesSquare,
  sales: Target,
  delivery: Truck,
  billing: Receipt,
  marketing: Megaphone,
  "custom-apps": Code2,
};

/** How one roofing job moves through the system. People and configured workflows do these steps. */
const steps = [
  {
    title: "An inquiry arrives",
    detail: "The request, the customer and where it came from land in one record.",
  },
  {
    title: "The offer goes out",
    detail: "Command Center prepares the reply and the inspection offer for your OK.",
  },
  {
    title: "The crew gets the job",
    detail: "A won job becomes a scheduled visit with its notes and tasks attached.",
  },
  {
    title: "The invoice follows",
    detail: "Billing is prepared from the signed estimate, with reminders set.",
  },
  {
    title: "Nothing slips",
    detail: "Quiet customers and late invoices come back with a drafted next step.",
  },
];

function Head({
  label,
  title,
  lead,
  center,
}: {
  label: string;
  title: string;
  lead?: string;
  center?: boolean;
}) {
  return (
    <CcReveal>
      <div className={`ccs-section-head${center ? " ccs-section-head--center" : ""}`}>
        <p className="ccs-label ccs-label--accent">{label}</p>
        <h2 className="ccs-h2">{title}</h2>
        {lead ? <p className="ccs-lead">{lead}</p> : null}
      </div>
    </CcReveal>
  );
}

function More({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="ccs-product-link">
      {children} <ArrowRight size={15} aria-hidden="true" />
    </Link>
  );
}

export function CommandCenterPageContent() {
  return (
    <div className="ccs-skin">
      <CcHero
        id="top"
        eyebrow="Command Center"
        lines={["Run your business.", "Build what it needs."]}
        sub={commandCenterPositioning.description}
        primary={{
          label: "Book a free strategy session",
          href: "/contact",
          track: "command_center_hero",
        }}
        secondary={{
          label: "Try the live demo",
          href: "/demo/command-center/northline-roofing/today?workflow=client",
        }}
        titleFit={12}
      >
        <LiveWindow {...commandCenterLiveWindow} minRows={3} />
      </CcHero>

      <section className="ccs-section" id="surface">
        <div className="ccs-inner">
          <Head
            center
            label="One system"
            title="Every part of the business, in one place."
            lead="Customers, sales, delivery, billing and marketing share the same records, so the next person (or the AI) always has the full picture."
          />
          <div className="ccs-product-grid ccs-product-grid--3">
            {businessAreas.map((area, index) => {
              const Icon = areaIcons[area.id];
              return (
                <CcReveal key={area.id} delay={(index % 3) * 80}>
                  <article className="ccs-card ccs-product-card">
                    <span className="ccs-product-card-icon" aria-hidden="true">
                      <Icon />
                    </span>
                    <h3 className="ccs-h3">{area.title}</h3>
                    <p>{area.headline}</p>
                    <p className="ccs-product-outcome">{area.outcome}</p>
                    <More href={area.guideHref}>How it works</More>
                  </article>
                </CcReveal>
              );
            })}
          </div>
        </div>
      </section>

      <section className="ccs-section ccs-section--band" id="demo">
        <div className="ccs-inner">
          <Head
            center
            label="The real interface"
            title="See exactly what your team will use."
            lead="These are the actual screens, filled with a fictional roofing business. Enlarge any screen to look closer."
          />
          <CcReveal>
            <div className="ccs-product-frame">
              <div className="ccs-product-bar">
                Command Center <span>Northline Roofing, an example business</span>
              </div>
              <ProductSlider slides={PRODUCT_SCREENSHOTS} groupLabel="Command Center screens" />
            </div>
          </CcReveal>
          <div className="ccs-product-foot">
            <More href="/demo/command-center">Explore six example businesses</More>
            <More href="/command-center/features">See every feature</More>
          </div>
        </div>
      </section>

      <section className="ccs-section" id="how">
        <div className="ccs-inner">
          <Head
            label="How work moves"
            title="From the first inquiry to the paid invoice."
            lead="Follow one roofing job. Each step hands the next one everything it needs."
          />
          <CcReveal>
            <ol className="ccs-product-steps">
              {steps.map((item, index) => (
                <li key={item.title} className="ccs-product-step">
                  <span className="ccs-product-step-num" aria-hidden="true">
                    {index + 1}
                  </span>
                  <h3>{item.title}</h3>
                  <p>{item.detail}</p>
                </li>
              ))}
            </ol>
          </CcReveal>
          <p className="ccs-product-note" style={{ marginTop: 40 }}>
            People and configured workflows perform these steps. The demo simulates business
            effects; each connection has its own setup.
          </p>
        </div>
      </section>

      <section className="ccs-section" id="built">
        <div className="ccs-inner">
          <Head
            label="Make it yours"
            title="Shaped around the way your business works."
            lead="Start with what is here, then add the reports, workflows and apps that make your business different."
          />
          <div className="ccs-product-grid ccs-product-grid--3">
            <CcReveal>
              <article className="ccs-card ccs-product-card">
                <span className="ccs-product-card-icon" aria-hidden="true">
                  <Sparkles />
                </span>
                <h3 className="ccs-h3">AI that knows the business</h3>
                <p>
                  Ask about a customer, prepare a reply, or chase an unpaid invoice. AI works from
                  your records, and every proposal links back to its source.
                </p>
                <More href="/docs/intelligence/workspace">Working with AI</More>
              </article>
            </CcReveal>
            <CcReveal delay={80}>
              <article className="ccs-card ccs-product-card">
                <span className="ccs-product-card-icon" aria-hidden="true">
                  <Code2 />
                </span>
                <h3 className="ccs-h3">Your own apps</h3>
                <p>
                  Add a report, workflow or dedicated app on top of the customer records and
                  services already here. Today this uses the source code and a coding agent.
                </p>
                <More href="/docs/extend/apps">How apps are built</More>
              </article>
            </CcReveal>
            <CcReveal delay={160}>
              <article className="ccs-card ccs-product-card">
                <span className="ccs-product-card-icon" aria-hidden="true">
                  <Github />
                </span>
                <h3 className="ccs-h3">Open source, yours to run</h3>
                <p>
                  The platform is MIT-licensed. Run it yourself, or have Accelerate set it up,
                  connect your tools and train your team.
                </p>
                <More href="/open-source">The open-source foundation</More>
              </article>
            </CcReveal>
          </div>
          <div className="ccs-product-links">
            <More href="/docs/recipes">Browse workflow recipes</More>
            <More href="/command-center/compare">How it compares to other tools</More>
          </div>
        </div>
      </section>

      <section className="ccs-section" id="who">
        <div className="ccs-inner">
          <Head label="Where to start" title="Two ways in." />
          <div className="ccs-product-grid">
            <CcReveal>
              <article className="ccs-card ccs-product-card">
                <span className="ccs-product-card-icon" aria-hidden="true">
                  <FileText />
                </span>
                <h3 className="ccs-h3">For business owners</h3>
                <p>
                  Start with one useful workflow and the connections it needs. We configure it,
                  train your team and support it. Scope, costs and responsibilities are agreed up
                  front.
                </p>
                <More href="/contact">Book a free strategy session</More>
                <More href="/docs/start/business-owners">Plan your first workflow</More>
              </article>
            </CcReveal>
            <CcReveal delay={80}>
              <article className="ccs-card ccs-product-card">
                <span className="ccs-product-card-icon" aria-hidden="true">
                  <Code2 />
                </span>
                <h3 className="ccs-h3">For builders and agencies</h3>
                <p>
                  Run the source with fictional data, adapt what is there and build client apps on
                  shared records and services. Connect a real workspace when you are ready.
                </p>
                <More href="/docs/extend/first-change">Make your first change</More>
                <More href="/open-source">Get the source</More>
              </article>
            </CcReveal>
          </div>
        </div>
      </section>

      <section className="ccs-section ccs-section--band" id="faq">
        <div className="ccs-inner ccs-product-qa">
          <div className="ccs-product-qa-head">
            <p className="ccs-label ccs-label--accent">Questions</p>
            <h2 className="ccs-h2" style={{ marginTop: 14 }}>
              What people ask about Command Center.
            </h2>
            <p className="ccs-lead">
              Anything else, ask us in a free 30-minute session. You leave with a written plan.
            </p>
            <div className="ccs-product-actions">
              <CcPrimaryLink
                label="Book a free strategy session"
                href="/contact"
                track="command_center_faq"
              />
            </div>
          </div>
          <div>
            {productFaqs.map((faq) => (
              <details className="ccs-product-faq" key={faq.question}>
                <summary>{faq.question}</summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
