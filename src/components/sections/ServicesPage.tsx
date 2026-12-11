"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { CcHero } from "@/components/cc-skin/CcHero";
import { CcReveal } from "@/components/cc-skin/CcReveal";
import { LiveWindow } from "@/components/cc-skin/LiveWindow";
import "@/components/cc-skin/pages/services.css";
import { trackConversion } from "@/lib/analytics";
import { marketingPositioning } from "@/content/marketing-positioning";
import { CATEGORY_META } from "@/content/command-center";
import { workProjects } from "@/content/work";
import {
  problemRows,
  buildGroups,
  buildCapabilities,
  integrationGroups,
  integrationClosing,
  engagementShapes,
  scopingPromise,
  featuredServiceWorkSlugs,
  commandCenterFraming,
  serviceLiveWindow,
} from "@/content/services-page";

// Legacy catalog anchors the homepage modes route to: engagementModes hrefs
// (#strategy, #automation, #sales, #reporting) land on these mode cells.
const modeAnchors = ["strategy", "automation", "sales", "reporting"];

const SECTIONS = [
  { id: "start", label: "Where we start" },
  { id: "how", label: "How we help" },
  { id: "build", label: "What we build" },
  { id: "platform", label: "Command Center" },
  { id: "stack", label: "Your tools" },
  { id: "work", label: "Selected work" },
];

const STEPS = [
  {
    t: "The session",
    d: "Thirty minutes on how the business works, what the team wants to change, and where time or revenue is being lost.",
  },
  {
    t: "The recommendation",
    d: "A written view of where AI fits, the right type of solution, what should happen first, and why.",
  },
  {
    t: "The delivery",
    d: "We provide the agreed consulting, custom build, integrations, training, or managed execution against a clear scope.",
    system: "System built",
  },
  {
    t: "The improvement",
    d: "When ongoing help makes sense, we operate the work, support the team, measure what changes, and keep improving it.",
    system: "System runs",
  },
];

const num = (i: number) => String(i + 1).padStart(2, "0");

function Head({ label, title, lead }: { label: string; title: string; lead?: string }) {
  return (
    <CcReveal className="ccs-section-head">
      <p className="ccs-label">{label}</p>
      <h2 className="ccs-h2">{title}</h2>
      {lead && <p className="ccs-lead">{lead}</p>}
    </CcReveal>
  );
}

function ProblemBand() {
  return (
    <section id="start" className="ccs-section ccs-svc-section">
      <div className="ccs-inner">
        <Head
          label="01 · Where we start"
          title="Where is the business losing time or revenue?"
          lead="Every engagement opens here. We look at the operation as it actually runs before anyone talks about tools."
        />
        <CcReveal>
          <div className="ccs-cells ccs-svc-cells-4">
            {problemRows.map((row, i) => (
              <div key={row.title} className="ccs-cell ccs-svc-cell">
                <span className="ccs-num">{num(i)}</span>
                <h3 className="ccs-svc-cell-title">{row.title}</h3>
                <p className="ccs-svc-cell-body">{row.body}</p>
              </div>
            ))}
          </div>
        </CcReveal>
        <p className="ccs-svc-closing">
          Sometimes the right answer is one automation. Sometimes it is an AI coworker, an internal
          application, an integration, training for the team, or simply changing the process. We
          figure that out before we build.
        </p>
      </div>
    </section>
  );
}

function ModesBand() {
  return (
    <section id="how" className="ccs-section ccs-svc-section">
      <div className="ccs-inner">
        <Head label="02 · How we help" title="Four ways we work with a business." />
        <CcReveal>
          <div className="ccs-cells ccs-svc-cells-4">
            {marketingPositioning.engagementModes.map((mode, i) => (
              <Link
                key={mode.key}
                href={mode.href}
                id={modeAnchors[i]}
                scroll={false}
                className="ccs-cell ccs-svc-cell ccs-svc-mode ccs-svc-anchor"
              >
                <span className="ccs-svc-cell-top">
                  <span className="ccs-num">{num(i)}</span>
                  <ArrowUpRight aria-hidden width={16} height={16} />
                </span>
                <span className="ccs-label">{mode.label}</span>
                <span className="ccs-svc-cell-title">{mode.title}</span>
                <span className="ccs-svc-cell-body">{mode.description}</span>
                <span className="ccs-svc-example">{mode.example}</span>
              </Link>
            ))}
          </div>
        </CcReveal>
        <p className="ccs-svc-capabilities">{buildCapabilities}</p>
      </div>
    </section>
  );
}

function BuildBand() {
  return (
    <section id="build" className="ccs-section ccs-svc-section">
      <div className="ccs-inner">
        <Head
          label="03 · What we build"
          title="Systems people can picture."
          lead="Concrete examples of work we deliver. Most projects start with one of these."
        />
        <CcReveal>
          <div className="ccs-cells ccs-svc-build">
            {buildGroups.map((group, i) => (
              <div
                key={group.id}
                id={group.legacyAnchor}
                className="ccs-cell ccs-svc-cell ccs-svc-anchor"
              >
                <span className="ccs-num">{num(i)}</span>
                <h3 className="ccs-svc-cell-title">{group.title}</h3>
                <ul className="ccs-svc-list">
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </CcReveal>
      </div>
    </section>
  );
}

function PlatformBand() {
  return (
    <section id="platform" className="ccs-section ccs-svc-section">
      <div className="ccs-inner">
        <Head
          label="04 · When one workflow is not enough"
          title="Give the business an operating layer."
          lead={commandCenterFraming}
        />
        <CcReveal>
          <div className="ccs-cells ccs-svc-cells-5">
            {CATEGORY_META.map((category, i) => (
              <div key={category.id} className="ccs-cell ccs-svc-cell">
                <span className="ccs-svc-cell-top">
                  <span className="ccs-num">{num(i)}</span>
                  <span className="ccs-svc-glyph" aria-hidden>
                    {category.glyph}
                  </span>
                </span>
                <h3 className="ccs-svc-cell-title">{category.label}</h3>
                <p className="ccs-svc-cell-body">{category.blurb}</p>
              </div>
            ))}
          </div>
        </CcReveal>
        <p className="ccs-svc-closing">{marketingPositioning.commandCenter.description}</p>
        <div className="ccs-svc-links">
          <Link href="/command-center" className="ccs-btn ccs-btn--primary">
            Explore the Command Center
            <ArrowRight aria-hidden />
          </Link>
          <Link href="/demo/command-center" className="ccs-btn ccs-btn--secondary">
            Try the live demo
            <ArrowRight aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}

function StackBand() {
  return (
    <section id="stack" className="ccs-section ccs-svc-section">
      <div className="ccs-inner">
        <Head
          label="05 · Built around your tools"
          title="We connect the business before we replace anything."
          lead="Most of what a business needs already exists somewhere in its stack. The first job is to make those systems pass information to each other."
        />
        <CcReveal>
          <div className="ccs-cells ccs-svc-cells-5">
            {integrationGroups.map((group, i) => (
              <div key={group.title} className="ccs-cell ccs-svc-cell">
                <span className="ccs-num">{num(i)}</span>
                <h3 className="ccs-svc-cell-title">{group.title}</h3>
                <p className="ccs-svc-cell-body">{group.body}</p>
              </div>
            ))}
          </div>
        </CcReveal>
        <p className="ccs-svc-closing">{integrationClosing}</p>
      </div>
    </section>
  );
}

function WorkBand() {
  const featured = featuredServiceWorkSlugs
    .map((slug) => workProjects.find((project) => project.slug === slug))
    .filter((project) => project && project.visibility === "public");
  return (
    <section id="work" className="ccs-section ccs-svc-section">
      <div className="ccs-inner">
        <Head label="06 · Selected work" title="Real systems, running in real businesses." />
        <div className="ccs-svc-work-grid">
          {featured.map((project, i) => {
            if (!project) return null;
            return (
              <CcReveal key={project.slug} delay={i * 90}>
                <Link href={`/work/${project.slug}`} className="ccs-card ccs-svc-work">
                  <span className="ccs-label">{project.category}</span>
                  <span className="ccs-svc-cell-title">{project.name}</span>
                  <span className="ccs-svc-cell-body">{project.cardHeadline}</span>
                  <span className="ccs-svc-cell-body">{project.cardDescription}</span>
                  {project.proof && project.showProofOnCard !== false && (
                    <span className="ccs-svc-work-proof">{project.proof}</span>
                  )}
                  <span className="ccs-svc-work-link">
                    Read the case
                    <ArrowUpRight aria-hidden />
                  </span>
                </Link>
              </CcReveal>
            );
          })}
        </div>
        <div className="ccs-svc-links">
          <Link href="/work" className="ccs-btn ccs-btn--secondary">
            See all work
            <ArrowRight aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}

function ShapesBand() {
  return (
    <section id="shapes" className="ccs-section ccs-svc-section">
      <div className="ccs-inner">
        <Head label="07 · Engagement shapes" title="How the work gets scoped." />
        <CcReveal>
          <div className="ccs-cells ccs-svc-cells-4">
            {engagementShapes.map((shape, i) => (
              <div key={shape.title} className="ccs-cell ccs-svc-cell">
                <span className="ccs-num">{num(i)}</span>
                <h3 className="ccs-svc-cell-title">{shape.title}</h3>
                <p className="ccs-svc-cell-body">{shape.body}</p>
              </div>
            ))}
          </div>
        </CcReveal>
        <p className="ccs-svc-closing">{scopingPromise}</p>
      </div>
    </section>
  );
}

/** The four steps light up in turn as each reaches the reading line; the rail fills behind them.
 * Without script every step is simply lit. */
function ProcessBand() {
  const listRef = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const list = listRef.current;
    if (!list || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const items = Array.from(list.children) as HTMLElement[];
    items.forEach((item) => item.removeAttribute("data-lit"));
    list.style.setProperty("--fill", "0");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            (entry.target as HTMLElement).dataset.lit = "";
            observer.unobserve(entry.target);
          }
        }
        const lit = items.filter((item) => "lit" in item.dataset).length;
        list.style.setProperty("--fill", String(lit <= 1 ? 0 : (lit - 1) / (items.length - 1)));
      },
      { rootMargin: "0px 0px -35% 0px" },
    );
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);
  return (
    <section id="process" className="ccs-section ccs-svc-section">
      <div className="ccs-inner">
        <Head label="08 · The process" title="How an engagement works." />
        <ol ref={listRef} className="ccs-svc-steps" style={{ ["--fill" as string]: 1 }}>
          {STEPS.map((s, i) => (
            <li key={s.t} className="ccs-svc-step" data-lit="">
              <span className="ccs-svc-step-node">{num(i)}</span>
              <div className="ccs-svc-step-copy">
                <div className="ccs-svc-step-title">
                  <h3 className="ccs-h3">{s.t}</h3>
                  {s.system && (
                    <span className="ccs-tag ccs-tag--done">
                      <span className="ccs-mark ccs-mark--done" aria-hidden />
                      {s.system}
                    </span>
                  )}
                </div>
                <p className="ccs-svc-step-body">{s.d}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function ClosingBand() {
  return (
    <section className="ccs-section">
      <div className="ccs-inner">
        <CcReveal className="ccs-svc-close">
          <div className="ccs-section-head" style={{ marginBottom: 0 }}>
            <p className="ccs-label">Start</p>
            <h2 className="ccs-h2">Not sure what you need?</h2>
          </div>
          <div className="ccs-svc-close-copy">
            <p className="ccs-lead">
              That is the point of the first session. Thirty minutes with the engineers who would do
              the work. You leave with a written recommendation. Yours to keep either way.
            </p>
            <Link
              href="/contact"
              className="ccs-btn ccs-btn--primary"
              data-booking-cta="services_closing"
              onClick={() => trackConversion("Strategy Call CTA Clicked", { location: "services_closing" })}
            >
              Book a free strategy session
              <ArrowRight aria-hidden />
            </Link>
            <ul className="ccs-svc-terms">
              {["Free", "30 min", "You keep the written plan", "You talk to John"].map((t) => (
                <li key={t} className="ccs-label">
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </CcReveal>
      </div>
    </section>
  );
}

function ServicesQuickNav() {
  const [activeId, setActiveId] = useState<string>(SECTIONS[0]!.id);
  const quickNavRef = useRef<HTMLDivElement>(null);

  // Scrollspy tracks the reading line so the rail never goes stale on short phones.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const readingLine = Math.max(144, window.innerHeight * 0.38);
      let nextId = SECTIONS[0]!.id;
      for (const section of SECTIONS) {
        const node = document.getElementById(section.id);
        if (node && node.getBoundingClientRect().top <= readingLine) nextId = section.id;
      }
      setActiveId((current) => (current === nextId ? current : nextId));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  // Keep the selected item centered inside the rail without moving the page.
  useEffect(() => {
    const rail = quickNavRef.current;
    const activeLink = rail?.querySelector<HTMLElement>(`[data-section-id="${activeId}"]`);
    if (!rail || !activeLink) return;
    const left = activeLink.offsetLeft - (rail.clientWidth - activeLink.offsetWidth) / 2;
    rail.scrollTo({ left: Math.max(0, left), behavior: "auto" });
  }, [activeId]);

  return (
    <nav className="ccs-svc-nav" aria-label="Services page sections">
      <div className="ccs-inner">
        <div ref={quickNavRef} className="ccs-svc-nav-rail">
          {SECTIONS.map((section, i) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              data-section-id={section.id}
              onClick={() => setActiveId(section.id)}
              aria-current={activeId === section.id ? "location" : undefined}
            >
              <span className="ccs-num">{num(i)}</span>
              {section.label}
            </a>
          ))}
        </div>
      </div>
    </nav>
  );
}

export function ServicesPageContent() {
  return (
    <div className="ccs-skin">
      <CcHero
        id="services-hero"
        eyebrow="Services"
        lines={["We find the right AI solution,", "then build or run it."]}
        sub="Strategy, custom systems, managed execution, training and optimization. The work starts with how your business actually operates."
        primary={{ label: "Book a free strategy session", href: "/contact", track: "services_hero" }}
        secondary={{ label: "See what we build", href: "#build" }}
        titleFit={13.5}
      >
        <LiveWindow {...serviceLiveWindow} minRows={3} />
      </CcHero>

      <ServicesQuickNav />
      <ProblemBand />
      <ModesBand />
      <BuildBand />
      <PlatformBand />
      <StackBand />
      <WorkBand />
      <ShapesBand />
      <ProcessBand />
      <ClosingBand />
    </div>
  );
}
