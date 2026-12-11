import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CapabilityCatalog } from "@/components/command-center/CapabilityCatalog";
import { CommandCenterNav } from "@/components/command-center/CommandCenterNav";
import { BusinessAreaCards } from "@/components/command-center/BusinessAreaCards";
import { ClientLifecycle } from "@/components/command-center/ClientLifecycle";
import { WorkflowShowcase } from "@/components/command-center/WorkflowShowcase";
import { RecipeCards } from "@/components/command-center/WorkflowRecipes";
import { ProductSlider } from "@/components/media/ProductSlider";
import { ActivityStream } from "@/components/ui/ActivityStream";
import { commandCenterActivity } from "@/content/home-activity";
import { PRODUCT_SCREENSHOTS } from "@/content/product-screenshots";
import { commandCenterPositioning } from "@/content/command-center-business";
import { workflowRecipes } from "@/content/workflow-recipes";
import { productFaqs } from "@/content/command-center-faq";
import { CcHero } from "@/components/cc-skin/CcHero";
import { CcPrimaryLink } from "@/components/cc-skin/CcPrimaryLink";
import { CcReveal } from "@/components/cc-skin/CcReveal";
import { LiveWindow } from "@/components/cc-skin/LiveWindow";
import { commandCenterLiveWindow } from "@/content/command-center-live";
import "@/components/cc-skin/pages/product.css";

function Head({ label, title, lead, num }: { label?: string; title: string; lead?: string; num?: string }) {
  return (
    <div className="ccs-section-head">
      {label ? (
        <p className="ccs-label">
          {num ? <span className="ccs-num">{num} </span> : null}
          {label}
        </p>
      ) : null}
      <h2 className="ccs-h2">{title}</h2>
      {lead ? <p className="ccs-lead">{lead}</p> : null}
    </div>
  );
}

function More({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="ccs-product-link">
      {children} <ArrowRight size={14} aria-hidden="true" />
    </Link>
  );
}

export function CommandCenterPageContent() {
  return (
    <div className="ccs-skin">
      <CcHero
        id="top"
        eyebrow={`Command Center · ${commandCenterPositioning.category}`}
        lines={["Run your business.", "Build what it needs."]}
        sub={commandCenterPositioning.description}
        primary={{ label: "Book a free strategy session", href: "/contact", track: "command_center_hero" }}
        secondary={{
          label: "Run a business workflow",
          href: "/demo/command-center/northline-roofing/today?workflow=client",
        }}
        titleFit={12}
      >
        <div id="demo">
          <div className="ccs-product-frame">
            <div className="ccs-product-bar" aria-hidden="true">
              <i />
              <i />
              <i />
              <span className="ccs-label">Command Center</span>
            </div>
            <ProductSlider slides={PRODUCT_SCREENSHOTS} groupLabel="Command Center screens" />
          </div>
          <div className="ccs-product-foot">
            <span>The actual interface with fictional business data. Enlarge a screen to inspect it.</span>
            <More href="/demo/command-center">Explore all six demo businesses</More>
            <More href="/open-source">Build on the platform</More>
          </div>
          <p className="ccs-product-note" style={{ margin: "12px auto 0", textAlign: "center" }}>
            Explore fictional records without an account. Self-host the MIT-licensed source, or have
            Accelerate implement it with your team.
          </p>
        </div>
      </CcHero>

      <section className="ccs-section" id="live">
        <div className="ccs-inner ccs-product-split">
          <CcReveal>
            <div className="ccs-section-head" style={{ marginBottom: 0 }}>
              <p className="ccs-label">
                <span className="ccs-num">01 </span>A day in the product
              </p>
              <h2 className="ccs-h2">Watch it do the work.</h2>
              <p className="ccs-lead">
                Command Center prepares the next step. You approve it with one tap. Pick a tab, or
                press the button.
              </p>
            </div>
          </CcReveal>
          <CcReveal delay={120}>
            <LiveWindow {...commandCenterLiveWindow} minRows={3} />
          </CcReveal>
        </div>
      </section>

      <section className="ccs-section" id="how">
        <div className="ccs-inner">
          <CcReveal>
            <Head
              num="02"
              label="How it works"
              title="From the first inquiry to delivery and billing."
              lead="A roofing customer asks for an inspection. The office qualifies the request, prepares the offer, hands the won job to the crew and invoices the customer. Command Center keeps the records and next steps available across that work."
            />
          </CcReveal>
          <div className="ccs-product-stack ccs-product-embed">
            <div style={{ maxWidth: 768 }}>
              <ActivityStream {...commandCenterActivity} />
            </div>
            <ClientLifecycle />
            <p className="ccs-product-note">
              People and configured workflows perform these steps. The demo simulates business
              effects; each connection has its own setup.
            </p>
            <div>
              <More href="/docs/recipes/customer-kickoff">See a practical handoff recipe</More>
            </div>
          </div>
        </div>
      </section>

      <section className="ccs-section" id="surface">
        <div className="ccs-inner">
          <CcReveal>
            <Head
              num="03"
              label="Business capabilities"
              title="Find the tools for the work your team does."
            />
          </CcReveal>
          <div className="ccs-product-embed">
            <BusinessAreaCards />
          </div>
        </div>
      </section>

      <section className="ccs-section" id="built">
        <div className="ccs-inner">
          <CcReveal>
            <Head
              num="04"
              label="A foundation for your own Apps"
              title="Build the process that makes your business different."
              lead="A coding agent can add a report, workflow or dedicated App using the customer records and business services already here. Your team defines the job; the extension supplies the fields, rules and interface it needs."
            />
          </CcReveal>
          <div className="ccs-product-grid">
            <CcReveal>
              <article className="ccs-card ccs-card--rail ccs-product-card" style={{ height: "100%" }}>
                <h3 className="ccs-h3">Reuse the common business infrastructure</h3>
                <p>
                  Customer identity, workspace access, conversations, tasks, AI tools and action
                  history give each new App a useful starting point. People and connected
                  assistants use the same supported services.
                </p>
                <More href="/docs/extend/apps">Understand App design</More>
              </article>
            </CcReveal>
            <CcReveal delay={100}>
              <article className="ccs-card ccs-card--rail ccs-product-card" style={{ height: "100%" }}>
                <h3 className="ccs-h3">Make a useful first change</h3>
                <p>
                  Adapt Pipeline follow-up to flag opportunities after three quiet days. Run the
                  report against fixed fictional records and see the difference before connecting
                  customer data.
                </p>
                <More href="/docs/extend/first-change">Build your first adaptation</More>
              </article>
            </CcReveal>
          </div>
          <p className="ccs-product-note" style={{ marginTop: 20 }}>
            Custom Apps use the source repository and an external coding agent today.
            General-purpose App creation inside Command Center remains planned.
          </p>
        </div>
      </section>

      <section className="ccs-section">
        <div className="ccs-inner">
          <CcReveal>
            <Head
              num="05"
              label="AI in the business workflow"
              title="Give the assistant a useful job and the context to do it."
              lead="Ask about a customer, prepare a reply and follow-up task, turn a won engagement into onboarding work, or investigate an outstanding invoice. AI uses the available records and registered business operations. Exact proposals, source links and results remain accessible where the work happens."
            />
          </CcReveal>
          <div className="ccs-product-embed">
            <WorkflowShowcase />
          </div>
          <div style={{ marginTop: 20 }}>
            <More href="/docs/intelligence/workspace">Learn how to work with AI</More>
          </div>
        </div>
      </section>

      <section className="ccs-section" id="recipes">
        <div className="ccs-inner">
          <CcReveal>
            <Head num="06" label="Recipes" title="Start with a workflow close to your own." />
          </CcReveal>
          <div className="ccs-product-embed">
            <RecipeCards
              recipes={workflowRecipes.filter((recipe) =>
                ["roofing-inquiry", "engagement-onboarding", "invoice-follow-up"].includes(recipe.id),
              )}
            />
          </div>
          <div style={{ marginTop: 20 }}>
            <More href="/docs/recipes">Browse the workflow recipes</More>
          </div>
        </div>
      </section>

      <section className="ccs-section" id="capabilities">
        <div className="ccs-inner">
          <CcReveal>
            <Head num="07" label="Reference" title="Find a specific capability." />
          </CcReveal>
          <details className="ccs-product-ref">
            <summary>Open the searchable reference</summary>
            <div className="ccs-product-embed">
              <CapabilityCatalog />
            </div>
          </details>
        </div>
      </section>

      <section className="ccs-section" id="who">
        <div className="ccs-inner">
          <CcReveal>
            <Head num="08" label="Where to start" title="Choose your starting path." />
          </CcReveal>
          <div className="ccs-product-grid">
            <CcReveal>
              <article className="ccs-card ccs-product-card" style={{ height: "100%" }}>
                <p className="ccs-label">For business teams</p>
                <h3 className="ccs-h3">Run an operation your team can follow.</h3>
                <p>
                  Start with a useful workflow and the connections it needs. Accelerate can
                  configure, extend and implement the platform, train your team and support the
                  agreed operation.
                </p>
                <p>Scope, costs, responsibilities and handoff are agreed before implementation.</p>
                <More href="/docs/start/business-owners">Plan your first workflow</More>
                <More href="/contact">Discuss an implementation</More>
              </article>
            </CcReveal>
            <CcReveal delay={100}>
              <article className="ccs-card ccs-product-card" style={{ height: "100%" }}>
                <p className="ccs-label">For builders and agencies</p>
                <h3 className="ccs-h3">Build business software from a working base.</h3>
                <p>
                  Run the source, adapt existing capabilities and create client Apps using shared
                  records and services. You control your deployment and can keep building around
                  the business.
                </p>
                <p>Start locally with fictional data, then connect a workspace you control.</p>
                <More href="/docs/extend/first-change">Make your first useful change</More>
                <More href="/open-source">Explore the open-source foundation</More>
              </article>
            </CcReveal>
          </div>
          <div style={{ marginTop: 24 }}>
            <More href="/command-center/compare">
              When to choose Command Center, and when another product fits
            </More>
          </div>
        </div>
      </section>

      <section className="ccs-section" id="faq">
        <div className="ccs-inner">
          <CcReveal>
            <Head num="09" label="FAQ" title="Questions about the platform." />
          </CcReveal>
          <div>
            {productFaqs.map((faq) => (
              <details className="ccs-product-faq" key={faq.question}>
                <summary>{faq.question}</summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>
          <div className="ccs-product-actions">
            <CcPrimaryLink
              label="Book a free strategy session"
              href="/contact"
              track="command_center_faq"
            />
          </div>
        </div>
      </section>
      <CommandCenterNav />
    </div>
  );
}
