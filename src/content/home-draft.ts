import { homeHeroContent } from "@/content/site-studio/home";


/**
 * Every word in the homepage hero. The layout and motion are adapted from the
 * archived Montoya home page; the words are Accelerate's. Below the hero, see home-draft-sections.ts.
 *
 * The four phase ids keep the board engine's names; the labels are what a visitor reads.
 */
export type LandingPhaseId = "acquire" | "execute" | "manage" | "grow";
/** Where a card pops out: a phase circle, one of the two source pills, or the Messages node. */
export type LandingNodeId = LandingPhaseId | "elm" | "lake" | "talk";
export type LandingSceneIcon =
  | "search"
  | "hammer"
  | "clipboard"
  | "trend"
  | "lead"
  | "handshake"
  | "calculator"
  | "message"
  | "calendar"
  | "hardhat"
  | "permit"
  | "package"
  | "dollar"
  | "lease"
  | "bell"
  | "droplets"
  | "percent"
  | "piggy"
  | "arrowup"
  | "mail"
  | "star"
  | "users"
  | "tasks"
  | "chart"
  | "send";
export interface LandingScenePhase {
  id: LandingPhaseId;
  label: string;
  icon: LandingSceneIcon;
  /** The counter this phase moves in the stat strip. */
  statLabel: string;
}
export interface LandingSceneEvent {
  phase: LandingPhaseId;
  node: LandingNodeId;
  icon: LandingSceneIcon;
  title: string;
  value: string;
  /** What the landing of this event adds to the stat strip. */
  bumps?: Partial<Record<LandingPhaseId, number>>;
}
export interface LandingSceneApproval {
  phase: LandingPhaseId;
  title: string;
  value: string;
  action: string;
  result: string;
  receipt: string;
}
export interface LandingSceneQuestion {
  question: string;
  answer: string;
}

/** The headline, one entry per line of the display type. The words are the live homepage's,
 * broken into three even lines so the centred display size can stay large. */
const heroTitleLines = [
  "We use AI to help your",
  "business make more money",
  "while you save more time.",
] as const;

export const landing = {
  hero: {
    title: heroTitleLines.join(" "),
    titleLines: heroTitleLines,
    sub: homeHeroContent.support,
    cta: homeHeroContent.ctaLabel,
    ctaHref: homeHeroContent.ctaHref,
    seeHow: "See how it works",
    /** The live board below the headline: the business, its inbox and calendar, Messages and the
     * four kinds of work, with events, one-tap approvals and a question bar. Everything is an
     * example business. Only what the visitor does is announced. */
    scene: {
      label: "An example business, running",
      description:
        "An animated picture of a business running on a system we built: a new inquiry answered, a job scheduled, an invoice collected and a weekly report. It plays on its own, and you can pick a stage or press its button to try it. Everything shown is an example.",
      company: "Your business",
      /** The window bar over the board, in the Command Center's own label face. */
      windowTitle: "Command Center",
      windowTag: "Example workspace",
      properties: [
        { id: "elm", label: "Inbox" },
        { id: "lake", label: "Calendar" },
      ] as Array<{ id: "elm" | "lake"; label: string }>,
      conversations: "Messages",
      tabsLabel: "What the business is doing",
      phases: [
        { id: "acquire", label: "Win work", icon: "lead", statLabel: "New inquiries" },
        { id: "execute", label: "Do the work", icon: "clipboard", statLabel: "Jobs scheduled" },
        { id: "manage", label: "Get paid", icon: "dollar", statLabel: "Collected this month" },
        { id: "grow", label: "Grow", icon: "trend", statLabel: "Hours saved" },
      ] as LandingScenePhase[],
      /** The numbers the board starts from. */
      stats: { acquire: 14, execute: 38, manage: 18400, grow: 46 } as Record<
        LandingPhaseId,
        number
      >,
      money: { acquire: false, execute: false, manage: true, grow: false } as Record<
        LandingPhaseId,
        boolean
      >,
      events: [
        {
          phase: "acquire",
          node: "elm",
          icon: "mail",
          title: "New inquiry",
          value: "Website form · remodel",
          bumps: { acquire: 1 },
        },
        {
          phase: "acquire",
          node: "acquire",
          icon: "send",
          title: "Replied in 2 minutes",
          value: "Dana Reyes · photos requested",
          bumps: { grow: 1 },
        },
        {
          phase: "acquire",
          node: "lake",
          icon: "calendar",
          title: "Estimate booked",
          value: "Thursday 10am",
          bumps: { acquire: 1 },
        },
        {
          phase: "acquire",
          node: "talk",
          icon: "message",
          title: "Customer replied",
          value: "Thursday works",
        },
        {
          phase: "execute",
          node: "lake",
          icon: "calendar",
          title: "Job scheduled",
          value: "14 Oak St · Tue 8am",
          bumps: { execute: 1 },
        },
        {
          phase: "execute",
          node: "execute",
          icon: "users",
          title: "Crew notified",
          value: "3 texts sent",
          bumps: { grow: 1 },
        },
        {
          phase: "execute",
          node: "execute",
          icon: "tasks",
          title: "Notes turned into tasks",
          value: "Site visit · 4 next steps",
          bumps: { execute: 1 },
        },
        {
          phase: "execute",
          node: "elm",
          icon: "package",
          title: "Materials ordered",
          value: "Arrives Monday",
        },
        {
          phase: "manage",
          node: "manage",
          icon: "lease",
          title: "Invoice sent",
          value: "#1042 · $2,400",
        },
        {
          phase: "manage",
          node: "elm",
          icon: "dollar",
          title: "Payment received",
          value: "#1042 · $2,400",
          bumps: { manage: 2400 },
        },
        {
          phase: "manage",
          node: "manage",
          icon: "bell",
          title: "Friendly reminder sent",
          value: "#1038 · 7 days late",
        },
        {
          phase: "manage",
          node: "talk",
          icon: "message",
          title: "Customer asked about a bill",
          value: "Answered",
          bumps: { grow: 1 },
        },
        {
          phase: "manage",
          node: "elm",
          icon: "dollar",
          title: "Payment received",
          value: "#1038 · $860",
          bumps: { manage: 860 },
        },
        {
          phase: "grow",
          node: "grow",
          icon: "chart",
          title: "Weekly report ready",
          value: "Revenue up 12%",
        },
        {
          phase: "grow",
          node: "talk",
          icon: "star",
          title: "Review requested",
          value: "Dana Reyes · 5 stars",
        },
        {
          phase: "grow",
          node: "grow",
          icon: "users",
          title: "Repeat customers found",
          value: "9 due for service",
          bumps: { grow: 2 },
        },
        {
          phase: "grow",
          node: "grow",
          icon: "arrowup",
          title: "Slow week spotted",
          value: "2 offers drafted",
        },
      ] as LandingSceneEvent[],
      approvals: [
        {
          phase: "acquire",
          title: "Dana Reyes · Kitchen remodel",
          value: "$18,500 estimate · drafted from the site visit",
          action: "Send estimate",
          result: "Estimate sent",
          receipt: "$18,500 · Dana gets a text and an email",
        },
        {
          phase: "execute",
          title: "14 Oak St · Tuesday 8am",
          value: "Crew of 3 · materials confirmed",
          action: "Confirm job",
          result: "Job confirmed",
          receipt: "Crew and customer notified",
        },
        {
          phase: "manage",
          title: "Invoice #1038 · 7 days late",
          value: "$1,250 · friendly reminder drafted",
          action: "Send reminder",
          result: "Reminder sent",
          receipt: "Payment link included",
        },
        {
          phase: "grow",
          title: "November report",
          value: "$42,800 revenue · 46 hours saved",
          action: "Share report",
          result: "Report shared",
          receipt: "Sent to the team",
        },
      ] as LandingSceneApproval[],
      needsApproval: "Needs your OK",
      resultLabel: "All set",
      approved: "Done",
      done: "Done",
      askPlaceholder: "Ask your business a question…",
      askButtonLabel: "Ask a question. Show the next example.",
      questions: [
        { question: "Who hasn't paid yet?", answer: "2 invoices · $3,110 · reminders scheduled" },
        {
          question: "How many new inquiries this week?",
          answer: "14 · 9 booked · average reply in 2 minutes",
        },
        { question: "What's on the schedule tomorrow?", answer: "3 jobs · every crew confirmed" },
        { question: "Which service earns the most?", answer: "Kitchen remodels · 38% of revenue" },
      ] as LandingSceneQuestion[],
      /** Read out only after something the visitor did. */
      announceShowing: "Showing",
    },
  },
};
