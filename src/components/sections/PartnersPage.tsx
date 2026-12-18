"use client";

import { useState } from "react";
import {
  Handshake,
  DollarSign,
  Rocket,
  Check,
  ArrowRight,
  Loader2,
  Building2,
  Globe,
  Cpu,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { CompanyCta } from "@/components/sections/CompanyCta";
import { CcHero } from "@/components/cc-skin/CcHero";
import { LiveWindow } from "@/components/cc-skin/LiveWindow";
import { CcReveal } from "@/components/cc-skin/CcReveal";
import { partnersLiveWindow } from "@/content/company-page";
import "@/components/cc-skin/pages/company.css";
import { partnerTiers } from "@/content/partners";
import { trackConversion } from "@/lib/analytics";
import { getUTMParams, clearUTMParams } from "@/lib/utm";

const tierIcons: Record<string, LucideIcon> = {
  "Referral Partner": Users,
  "Agency Partner": Building2,
  "Technology Partner": Cpu,
};

const WHY = [
  {
    icon: DollarSign,
    title: "Earn commission",
    desc: "Up to 20% on every client you refer. Paid monthly with full transparency.",
  },
  {
    icon: Handshake,
    title: "White-label option",
    desc: "Deliver our services under your brand with wholesale pricing.",
  },
  {
    icon: Rocket,
    title: "Grow your business",
    desc: "Add AI solutions to your offering without building the technology yourself.",
  },
];

const TYPE_OPTIONS = [
  { value: "referral" as const, label: "Referral", icon: Users },
  { value: "agency" as const, label: "Agency", icon: Building2 },
  { value: "technology" as const, label: "Technology", icon: Globe },
];

export function PartnersPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    company: "",
    website: "",
    partnerType: "referral" as "referral" | "agency" | "technology",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!formData.name || !formData.email || !formData.company || !formData.message) {
      setError("Please fill in all required fields.");
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/partner-apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, utm: getUTMParams() }),
      });
      if (!res.ok) throw new Error("Request failed");
      trackConversion("Partner Applied", { partner_type: formData.partnerType });
      clearUTMParams();
      setSubmitted(true);
    } catch {
      setError("Something went wrong. Please try again or email us at partners@acceleratewith.us.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="ccs-skin">
      <CcHero
        id="partners-hero"
        layout="split"
        eyebrow="Partner program"
        lines={["Add AI to your offering.", "Keep the revenue."]}
        sub="Refer clients or white-label our work. We design, build, and run the AI systems, so your name stays on the win. Earn 20% recurring for as long as they stay."
        primary={{ label: "Apply to partner", href: "#apply" }}
        secondary={{ label: "Book a free strategy session", href: "/contact" }}
      >
        <LiveWindow {...partnersLiveWindow} minRows={3} />
      </CcHero>

      <section className="ccs-section" aria-labelledby="partners-why">
        <div className="ccs-inner">
          <div className="ccs-section-head">
            <p className="ccs-label">Why partner</p>
            <h2 id="partners-why" className="ccs-h2">
              A real partnership.
            </h2>
          </div>
          <CcReveal>
            <div className="ccs-cells">
              {WHY.map(({ icon: Icon, title, desc }, i) => (
                <div key={title} className="ccs-cell">
                  <span className="ccs-num">{String(i + 1).padStart(2, "0")}</span>
                  <Icon width={20} height={20} strokeWidth={1.5} aria-hidden="true" />
                  <h3 className="ccs-h3">{title}</h3>
                  <p className="ccs-company-text">{desc}</p>
                </div>
              ))}
            </div>
          </CcReveal>
        </div>
      </section>

      <section className="ccs-section" aria-labelledby="partners-tiers">
        <div className="ccs-inner">
          <div className="ccs-section-head">
            <p className="ccs-label">Partner tiers</p>
            <h2 id="partners-tiers" className="ccs-h2">
              Three ways to partner.
            </h2>
          </div>
          <div className="ccs-company-people ccs-company-people--3">
            {partnerTiers.map((tier, i) => {
              const Icon = tierIcons[tier.name] || Users;
              return (
                <CcReveal key={tier.name} delay={i * 70}>
                  <div
                    className="ccs-card ccs-company-pad"
                    style={{ display: "grid", gap: 16, height: "100%", alignContent: "start" }}
                  >
                    <span className="ccs-num">{String(i + 1).padStart(2, "0")}</span>
                    <Icon width={20} height={20} strokeWidth={1.5} aria-hidden="true" />
                    <h3 className="ccs-h3">{tier.name}</h3>
                    <p className="ccs-company-text" style={{ color: "var(--ccs-ink)" }}>
                      {tier.commission}
                    </p>
                    <div>
                      <p className="ccs-label" style={{ marginBottom: 8 }}>
                        Benefits
                      </p>
                      <ul className="ccs-company-list">
                        {tier.benefits.map((b) => (
                          <li key={b}>
                            <Check width={16} height={16} strokeWidth={2} aria-hidden="true" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="ccs-label" style={{ marginBottom: 8 }}>
                        Requirements
                      </p>
                      <ul
                        className="ccs-company-text"
                        style={{ margin: 0, paddingLeft: 0, listStyle: "none" }}
                      >
                        {tier.requirements.map((r) => (
                          <li key={r}>{r}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </CcReveal>
              );
            })}
          </div>
        </div>
      </section>

      <section className="ccs-section" aria-labelledby="partners-apply-title">
        <div className="ccs-inner" style={{ maxWidth: 760 }}>
          <div id="apply" className="ccs-card ccs-company-pad scroll-mt-28">
            {submitted ? (
              <div className="ccs-company-cta" role="status">
                <span className="ccs-mark ccs-mark--done" aria-hidden="true" />
                <h2 className="ccs-h3">Application received</h2>
                <p className="ccs-company-text">
                  Thanks for your interest. We review applications within 2 business days and will
                  be in touch soon.
                </p>
              </div>
            ) : (
              <>
                <p className="ccs-label">Apply to partner</p>
                <h2 id="partners-apply-title" className="ccs-h3" style={{ marginTop: 8 }}>
                  Tell us about your business
                </h2>
                <p className="ccs-company-text" style={{ margin: "8px 0 24px" }}>
                  A few quick details and we&apos;ll be in touch.
                </p>
                <form onSubmit={handleSubmit} className="ccs-company-form">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Input
                      label="Your name *"
                      placeholder="Jane Smith"
                      value={formData.name}
                      onChange={(e) => setFormData((d) => ({ ...d, name: e.target.value }))}
                      required
                    />
                    <Input
                      label="Email *"
                      type="email"
                      placeholder="jane@agency.com"
                      value={formData.email}
                      onChange={(e) => setFormData((d) => ({ ...d, email: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Input
                      label="Company *"
                      placeholder="Your company name"
                      value={formData.company}
                      onChange={(e) => setFormData((d) => ({ ...d, company: e.target.value }))}
                      required
                    />
                    <Input
                      label="Website"
                      placeholder="https://yourcompany.com"
                      value={formData.website}
                      onChange={(e) => setFormData((d) => ({ ...d, website: e.target.value }))}
                    />
                  </div>
                  <div>
                    <p className="ccs-label" style={{ marginBottom: 8 }}>
                      Partner type *
                    </p>
                    <div className="ccs-company-types">
                      {TYPE_OPTIONS.map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          aria-pressed={formData.partnerType === opt.value}
                          onClick={() => setFormData((d) => ({ ...d, partnerType: opt.value }))}
                          className="ccs-company-type"
                        >
                          <opt.icon width={20} height={20} strokeWidth={1.5} aria-hidden="true" />
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <Textarea
                    label="Tell us about your business and how you'd like to partner *"
                    placeholder="What services do you offer? How many clients do you work with? What excites you about partnering with Accelerate?"
                    value={formData.message}
                    onChange={(e) => setFormData((d) => ({ ...d, message: e.target.value }))}
                    className="min-h-[120px]"
                    required
                  />
                  {error && (
                    <p role="alert" className="ccs-company-error">
                      {error}
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    data-cursor="link"
                    className="ccs-btn ccs-btn--primary ccs-company-submit"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="animate-spin" aria-hidden="true" /> Submitting…
                      </>
                    ) : (
                      <>
                        Submit application <ArrowRight aria-hidden="true" />
                      </>
                    )}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </section>

      <CompanyCta
        label="Start"
        heading="Questions about partnering?"
        body="Let's talk about how we can work together to deliver AI solutions to your clients."
        track="partners"
      />
    </div>
  );
}
