import { ArrowDown, Bell, CalendarCheck, Check, FileText, Send } from "lucide-react";
import type { ComponentType } from "react";
import { sections } from "@/content/home-draft-sections";
import { GsCarousel } from "./GsCarousel";
import { InView } from "./InView";
import { reveal, revealAt, step } from "./reveal";

type Glyph = ComponentType<{ className?: string; "aria-hidden"?: boolean }>;

/** The three outgoing items, in order: a reminder, a booking, a renewal. */
const followIcons: Glyph[] = [Send, CalendarCheck, Bell];

/** Step 1: a spreadsheet of three rows becomes three tidy property cards. */
function ImportVignette() {
  const copy = sections.steps.importing;
  return (
    <div className="gs-card gs-import" aria-hidden="true">
      <div className="gs-sheet">
        <p className="gs-sheet-row gs-sheet-row--head">
          {copy.columns.map((column) => (
            <span key={column}>{column}</span>
          ))}
        </p>
        {copy.rows.map((row, index) => (
          <p key={row.address} className="gs-sheet-row" style={step("n", index)}>
            <span>{row.address}</span>
            <span>{row.units}</span>
            <span>{row.rent}</span>
          </p>
        ))}
      </div>
      <span className="gs-down">
        <ArrowDown className="gs-down-icon" aria-hidden />
      </span>
      <div className="gs-props">
        {copy.cards.map((card, index) => (
          <div key={card.name} className="gs-prop" style={step("n", index)}>
            <span className="gs-prop-icon">
              <FileText className="gs-prop-glyph" aria-hidden />
            </span>
            <span className="gs-prop-name">{card.name}</span>
            <span className="gs-prop-detail">{card.detail}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Step 2: one property, and its four parts fill in and check off. */
function OrganizeVignette() {
  const copy = sections.steps.organized;
  return (
    <div className="gs-card gs-organized" aria-hidden="true">
      <div className="gs-org-head">
        <span className="gs-prop-icon">
          <FileText className="gs-prop-glyph" aria-hidden />
        </span>
        <span className="gs-org-name">{copy.name}</span>
        <span className="gs-org-detail">{copy.detail}</span>
      </div>
      <div className="gs-org-rows">
        {copy.rows.map((row, index) => (
          <div key={row.label} className="gs-org-row" style={step("n", index)}>
            <span className="gs-org-label">{row.label}</span>
            <span className="gs-org-text">{row.detail}</span>
            <span className="gs-org-check">
              <Check className="gs-org-check-icon" aria-hidden />
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Step 3: three follow-ups appear one by one, and each is sent once it has been approved. */
function FollowUpVignette() {
  const copy = sections.steps.followUps;
  return (
    <div className="gs-card gs-follow" aria-hidden="true">
      {copy.items.map((item, index) => {
        const Icon = followIcons[index] ?? Bell;
        return (
          <div key={item.title} className="gs-out" style={step("n", index)}>
            <span className="gs-out-icon">
              <Icon className="gs-out-glyph" aria-hidden />
            </span>
            <span className="gs-out-text">
              <span className="gs-out-title">{item.title}</span>
              <span className="gs-out-detail">{item.detail}</span>
            </span>
            <span className="gs-out-end">
              <span className="gs-out-ok">{copy.approve}</span>
              <span className="gs-out-sent">
                <Check className="gs-out-sent-icon" aria-hidden />
                {copy.sent}
              </span>
            </span>
          </div>
        );
      })}
    </div>
  );
}

const vignettes = [ImportVignette, OrganizeVignette, FollowUpVignette];

/** How it works, in three steps. Each step's picture plays once as it scrolls into view; on a phone
 * the steps are one row you swipe (GsCarousel), and each picture plays when its card arrives. */
export function GetStarted() {
  const copy = sections.steps;
  const total = copy.items.length;
  return (
    <section className="ls ls--subtle ls-gs" aria-labelledby="gs-title">
      <div className="landing-inner ls-stack">
        <div className="gs-intro">
          <h2 id="gs-title" className="ls-h2" {...reveal()}>
            {copy.title}
          </h2>
          <p className="gs-lead" {...reveal(1)}>
            {copy.lead}
          </p>
        </div>
        <GsCarousel
          groupLabel={copy.carouselLabel}
          labels={copy.items.map((_, index) => copy.dotLabel(index + 1, total))}
        >
          <ol className="gs-steps">
            {copy.items.map((item, index) => {
              const Vignette = vignettes[index] ?? ImportVignette;
              return (
                <li key={item.title} className="gs-step">
                  <InView className="gs-inview" threshold={0.6} replayOnPhone>
                    <div className="gs-head" {...revealAt(0, index)}>
                      <span className="gs-num" aria-hidden="true">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="gs-link" aria-hidden="true">
                        <span className="gs-link-fill" />
                      </span>
                    </div>
                    <h3 className="gs-title" {...revealAt(1, index)}>
                      {item.title}
                    </h3>
                    <p className="gs-line" {...revealAt(2, index)}>
                      {item.line}
                    </p>
                    <div className="gs-vis" {...revealAt(3, index)}>
                      <p className="ls-sr">{item.summary}</p>
                      <Vignette />
                    </div>
                  </InView>
                </li>
              );
            })}
          </ol>
        </GsCarousel>
      </div>
    </section>
  );
}
