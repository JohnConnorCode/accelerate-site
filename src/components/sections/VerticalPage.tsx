import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Vertical } from "@/lib/types";
import { distributionProfile } from "@/lib/distribution/profile";
import { workflowRecipes } from "@/content/workflow-recipes";
import { industryLiveWindow } from "@/content/industry-live-window";
import { CcHero } from "@/components/cc-skin/CcHero";
import { CcReveal } from "@/components/cc-skin/CcReveal";
import { LiveWindow } from "@/components/cc-skin/LiveWindow";
import { CcPrimaryLink } from "@/components/cc-skin/CcPrimaryLink";
import "@/components/cc-skin/pages/industries.css";

const num = (n: number) => String(n + 1).padStart(2, "0");

export function VerticalPage({ vertical }: { vertical: Vertical }) {
  const recipes = workflowRecipes.filter((item) => item.industry === vertical.slug);
  return (
    <div className="ccs-skin">
      <CcHero
        id="industry-hero"
        eyebrow={`AI & automation for ${vertical.name}`}
        lines={[vertical.heroHeadlineWhite, vertical.heroHeadlineGold]}
        sub={vertical.heroSubheadline}
        primary={{
          label: "Book a free strategy session",
          href: "/contact",
          track: `industry_${vertical.slug}_hero`,
        }}
        secondary={{ label: "Explore the recipes", href: "#workflow-recipes" }}
        titleFit={Math.ceil(
          Math.max(vertical.heroHeadlineWhite.length, vertical.heroHeadlineGold.length) * 0.5,
        )}
      >
        <LiveWindow {...industryLiveWindow(vertical)} minRows={5} />
      </CcHero>

      <section className="ccs-section" aria-labelledby="workflow-title">
        <div className="ccs-inner">
          <CcReveal>
            <div className="ccs-section-head">
              <p className="ccs-label">A workflow to start with</p>
              <h2 id="workflow-title" className="ccs-h2">
                See what changes in the day-to-day work.
              </h2>
              {vertical.workflowExample ? (
                <p className="ccs-lead">Illustrative workflow: {vertical.workflowExample}</p>
              ) : null}
            </div>
          </CcReveal>
          <div className="ccs-ind-steps">
            {vertical.painPoints.map((point, index) => (
              <CcReveal key={point.title} delay={index * 80}>
                <article className="ccs-card ccs-card--rail ccs-ind-step">
                  <span className="ccs-num">{num(index)}</span>
                  <h3 className="ccs-h3">{point.title}</h3>
                  <p>{point.description}</p>
                </article>
              </CcReveal>
            ))}
          </div>
        </div>
      </section>

      {vertical.pilot ? (
        <section className="ccs-section" aria-labelledby="pilot-title">
          <div className="ccs-inner">
            <CcReveal>
              <div className="ccs-section-head">
                <p className="ccs-label">Make the first project measurable</p>
                <h2 id="pilot-title" className="ccs-h2">
                  Decide what better looks like.
                </h2>
                <p className="ccs-lead">
                  Pick one workflow, one responsible person and a review date. Record how it works
                  today, then try the agreed change on a small set of real work before expanding it.
                </p>
              </div>
            </CcReveal>
            <dl className="ccs-ind-measure">
              <CcReveal>
                <div className="ccs-card">
                  <dt className="ccs-label">01 · Measure the starting point</dt>
                  <dd>{vertical.pilot.measure}</dd>
                </div>
              </CcReveal>
              <CcReveal delay={80}>
                <div className="ccs-card">
                  <dt className="ccs-label">02 · Check the handoff</dt>
                  <dd>{vertical.pilot.readyWhen}</dd>
                </div>
              </CcReveal>
            </dl>
            <p className="ccs-label" style={{ marginTop: 20 }}>
              Suggested evaluation criteria. Your baseline and pilot determine the result.
            </p>
          </div>
        </section>
      ) : null}

      {recipes.length ? (
        <section
          className="ccs-section"
          id="workflow-recipes"
          aria-labelledby="workflow-recipes-title"
        >
          <div className="ccs-inner">
            <CcReveal>
              <div className="ccs-section-head">
                <p className="ccs-label">Practical platform recipes</p>
                <h2 id="workflow-recipes-title" className="ccs-h2">
                  Put the pieces to work for your business.
                </h2>
                <p className="ccs-lead">
                  When a connected workspace fits your needs, combine Command Center features and
                  plugins around a specific job. These guides show the setup, the steps and the
                  result to check.
                </p>
              </div>
            </CcReveal>
            <div className="ccs-ind-steps">
              {recipes.map((recipe, index) => (
                <CcReveal key={recipe.id} delay={index * 80}>
                  <article className="ccs-card ccs-ind-step">
                    <span className="ccs-num">{num(index)}</span>
                    <h3 className="ccs-h3">{recipe.title}</h3>
                    <p>{recipe.description}</p>
                    <ul className="ccs-ind-recipe-parts" aria-label="Features and plugins combined">
                      {recipe.components.map((part) => (
                        <li key={part.href} className="ccs-tag">
                          {part.label}
                        </li>
                      ))}
                    </ul>
                    <Link className="ccs-ind-link" href={`/docs/recipes/${recipe.id}`}>
                      Follow the recipe
                    </Link>
                  </article>
                </CcReveal>
              ))}
            </div>
            <Link className="ccs-ind-link" href="/docs/recipes" style={{ marginTop: 16 }}>
              Browse all workflow recipes
            </Link>
          </div>
        </section>
      ) : null}

      <section className="ccs-section" aria-labelledby="scope-title">
        <div className="ccs-inner">
          <CcReveal>
            <div className="ccs-section-head">
              <p className="ccs-label">Choose the right scope</p>
              <h2 id="scope-title" className="ccs-h2">
                Build around the tools and people you have.
              </h2>
              <p className="ccs-lead">
                We start with your business goals, map the work, and agree on one useful
                improvement. Command Center is an option when shared customer context and reviewed
                work would help your team.
              </p>
            </div>
          </CcReveal>
          <div className="ccs-ind-steps">
            {[
              {
                title: "Available in Command Center",
                body: "Contacts, pipeline, forms and assigned work provide the shared foundation. Enable the plugins in each recipe, review the proposed action, and check its saved result.",
                href: "/command-center",
                link: "Explore platform features",
              },
              {
                title: "Scoped for your business",
                body: vertical.customBoundary,
                href: "/services",
                link: "Custom systems and integrations",
              },
              {
                title: "Supported after launch",
                body: "Agree on training, operating responsibilities and ongoing support. Measure response time, missed follow-ups or handoff completeness against your own starting point.",
                href: "/services#reporting",
                link: "Training and optimization",
              },
            ].map((item, index) => (
              <CcReveal key={item.title} delay={index * 80}>
                <article className="ccs-card ccs-ind-step">
                  <span className="ccs-num">{num(index)}</span>
                  <h3 className="ccs-h3">{item.title}</h3>
                  <p>{item.body}</p>
                  <Link className="ccs-ind-link" href={item.href}>
                    {item.link}
                  </Link>
                </article>
              </CcReveal>
            ))}
          </div>
        </div>
      </section>

      <section className="ccs-section" aria-labelledby="faq-title">
        <div className="ccs-inner">
          <CcReveal>
            <div className="ccs-section-head">
              <p className="ccs-label">Before you begin</p>
              <h2 id="faq-title" className="ccs-h2">
                Common questions
              </h2>
            </div>
          </CcReveal>
          <div className="ccs-ind-faq">
            <details>
              <summary>Do we need to replace our existing software?</summary>
              <p>
                No. We review your current tools first. A focused integration, custom workflow or
                training project may be sufficient. A shared workspace is useful when your team
                needs connected context and responsibility across tools.
              </p>
            </details>
            <details>
              <summary>What affects the scope and cost?</summary>
              <p>
                The work depends on the systems involved, the quality of the source information, who
                can approve changes and the support your team needs. We agree on those details and a
                useful first deliverable before setting the implementation scope.
              </p>
            </details>
            {distributionProfile() !== "neutral" && (
              <details>
                <summary>Can you support a Chicago business?</summary>
                <p>
                  Accelerate is headquartered in downtown Chicago and works with businesses across
                  Chicago and the suburbs.{" "}
                  <Link href="/chicago">See our Chicago services and headquarters.</Link>
                </p>
              </details>
            )}
          </div>
          <p className="ccs-lead" style={{ marginTop: 28 }}>
            Bring one recent example and the tools your team uses. We will discuss where a focused
            improvement could help.
          </p>
          <div className="ccs-ind-close">
            <CcPrimaryLink
              label="Book a free strategy session"
              href="/contact"
              track={`industry_${vertical.slug}_closing`}
            />
            <Link href="/demo/command-center" className="ccs-btn ccs-btn--secondary">
              Explore the fictional demos
              <ArrowRight aria-hidden />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
