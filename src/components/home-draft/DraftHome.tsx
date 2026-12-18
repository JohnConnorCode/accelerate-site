import { ArrowDown, ArrowRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import "@/components/cc-skin/cc-skin.css";
import { landing } from "@/content/home-draft";
import { HOW_IT_WORKS_ID } from "@/content/home-draft-sections";
import { LandingEffects } from "./LandingEffects";
import { ApprovalStack } from "./sections/ApprovalStack";
import { BeforeAfter } from "./sections/BeforeAfter";
import { FinalCta } from "./sections/FinalCta";
import { GetStarted } from "./sections/GetStarted";
import { PhaseStory } from "./sections/PhaseStory";
import { Questions } from "./sections/Questions";
import { HeroFlow } from "./visuals/HeroFlow";
import { HeroTitle } from "./visuals/HeroTitle";
import "./draft-home.css";

/** The hero is a centred showcase: the headline, the sentence and the two buttons on one axis, and
 * the live board below them. Its entrance is one CSS timeline (the --tl-* map in draft-home.css). */
function Hero() {
  const hero = landing.hero;
  return (
    <section
      className="landing-hero landing-sheet"
      aria-labelledby="landing-hero-title"
      data-live-watch=""
      // The site's floating booking bar stays away while the hero (its own button and the board's
      // ask bar) is on screen.
      data-booking-cta=""
    >
      <div className="landing-inner landing-hero-inner">
        <div className="landing-hero-copy">
          <HeroTitle lines={hero.titleLines} />
          <p className="lh-sub">{hero.sub}</p>
          <div className="lh-actions">
            <Link href={hero.ctaHref} className="hd-button hd-button--primary lh-cta">
              {hero.cta}
              <ArrowRight className="lh-arrow" aria-hidden />
            </Link>
            <a href={`#${HOW_IT_WORKS_ID}`} className="hd-button hd-button--secondary lh-cta">
              {hero.seeHow}
              <ArrowDown className="lh-link-icon" aria-hidden />
            </a>
          </div>
        </div>
        <div className="landing-hero-visual" data-lift="">
          <div className="ccs-skin ccs-skin--bare">
            <HeroFlow />
          </div>
        </div>
      </div>
    </section>
  );
}

/** Draft homepage adapted from the archived Montoya home page. Unlinked and not indexed. */
/** The homepage. `promotion` (the workshop banner, when one is scheduled) sits under the hero. */
export function DraftHome({ promotion }: { promotion?: ReactNode } = {}) {
  return (
    <div className="hd-home">
      <LandingEffects />
      <Hero />
      {promotion}
      <BeforeAfter />
      <PhaseStory />
      <ApprovalStack />
      <GetStarted />
      <Questions />
      <FinalCta />
    </div>
  );
}
