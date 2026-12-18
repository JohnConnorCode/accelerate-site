import type { LiveScene, LiveTally } from "@/components/cc-skin/LiveWindow";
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

/**
 * The homepage hero window: four ordinary moments in a service business. A message comes in, the
 * system does the work, and one thing waits for the owner's OK. Fictional names and numbers.
 */
export const heroLiveWindow = {
  title: "Command Center",
  tag: "Example",
  label:
    "An example of Command Center handling an inquiry, a job day, an invoice and a weekly report",
  legend: { system: "Done by Accelerate", person: "Done by your team" },
  tally: [
    { label: "done today", start: 37, step: 1 },
    { label: "hours saved this week", start: 46, step: 0.2, decimals: 1 },
  ],
  scenes: [
    {
      tab: "New inquiry",
      message: {
        from: "Dana Reyes",
        via: "Website form · 9:02 am",
        text: "Hi! We're redoing our kitchen this spring. Could someone come out and give us a quote?",
      },
      rows: [
        {
          label: "9:02",
          text: "Replied to Dana with three visit times",
          tool: "Email",
          by: "system",
          meta: "2 min",
        },
        {
          label: "9:14",
          text: "Dana picked Thursday at 10",
          tool: "Email",
          by: "person",
          meta: "Booked",
        },
        {
          label: "9:14",
          text: "Added the visit to Marco's calendar",
          tool: "Calendar",
          by: "system",
          meta: "Done",
        },
        {
          label: "Thu",
          text: "Drafted the estimate from the site notes",
          tool: "Estimates",
          by: "system",
          meta: "$18,500",
        },
      ],
      approval: {
        title: "Send the estimate to Dana?",
        detail: "$18,500 · kitchen remodel · drafted from the site visit",
        action: "Send estimate",
        result: "Estimate sent to Dana",
      },
    },
    {
      tab: "Job day",
      message: {
        from: "Marco Ruiz",
        via: "Text from the crew · 7:40 am",
        text: "Running 20 minutes behind at Oak St. Can someone let the customer know?",
      },
      rows: [
        {
          label: "7:41",
          text: "Texted the customer a new arrival time",
          tool: "Text",
          by: "system",
          meta: "Sent",
        },
        {
          label: "7:41",
          text: "Moved the 11:00 job back 20 minutes",
          tool: "Schedule",
          by: "system",
          meta: "Updated",
        },
        {
          label: "12:30",
          text: "Turned Marco's site notes into four tasks",
          tool: "Tasks",
          by: "system",
          meta: "Done",
        },
        {
          label: "12:32",
          text: "Checked the materials list against stock",
          tool: "Inventory",
          by: "system",
          meta: "2 short",
        },
      ],
      approval: {
        title: "Order the missing tile?",
        detail: "2 boxes of porcelain tile · $186 from your usual supplier",
        action: "Place order",
        result: "Tile ordered",
      },
    },
    {
      tab: "Invoice",
      message: {
        from: "Chris Patel",
        via: "Email · 4:15 pm",
        text: "Thanks for the great work on the deck. Can you send over the final bill?",
      },
      rows: [
        {
          label: "4:16",
          text: "Built the invoice from the estimate and change order",
          tool: "Invoices",
          by: "system",
          meta: "$6,240",
        },
        {
          label: "4:16",
          text: "Added a pay-by-card link",
          tool: "Stripe",
          by: "system",
          meta: "Done",
        },
        {
          label: "4:17",
          text: "Matched it to the job in QuickBooks",
          tool: "QuickBooks",
          by: "system",
          meta: "Synced",
        },
      ],
      approval: {
        title: "Send invoice #1042 to Chris?",
        detail: "$6,240 · due in 14 days · friendly reminders on",
        action: "Send invoice",
        result: "Invoice sent to Chris",
      },
    },
    {
      tab: "Weekly report",
      message: {
        from: "You",
        via: "Asked in Command Center · Monday 8:00 am",
        text: "How did last week go, and where should we focus this week?",
      },
      rows: [
        {
          label: "Mon",
          text: "Revenue up 12% on the week before",
          tool: "Reports",
          by: "system",
          meta: "$42.8k",
        },
        {
          label: "Mon",
          text: "Admin handled for the team",
          tool: "Reports",
          by: "system",
          meta: "46 hours",
        },
        {
          label: "Mon",
          text: "Three past customers due for spring maintenance",
          tool: "Customers",
          by: "system",
          meta: "Found",
        },
        {
          label: "Mon",
          text: "Tuesday afternoons were slow two weeks running",
          tool: "Schedule",
          by: "system",
          meta: "Noticed",
        },
      ],
      approval: {
        title: "Text the three past customers?",
        detail: "Drafted in your voice · sends from your business number",
        action: "Send texts",
        result: "Check-ins sent",
      },
    },
  ],
} satisfies { scenes: LiveScene[]; tally: LiveTally[] } & Record<string, unknown>;

/** The homepage hero map: where work comes in, the four kinds of work it becomes, and the counters. */
export type FlowSource = "web" | "text" | "email" | "call" | "books";
export type FlowOutcome = "win" | "work" | "paid" | "grow";
export interface FlowStat {
  label: string;
  start: number;
  decimals?: number;
  money?: boolean;
}
export interface FlowEvent {
  source: FlowSource;
  outcome: FlowOutcome;
  text: string;
  /** The tool the step used. */
  tool: string;
  /** What landing this adds to each counter, in the order of heroFlow.stats. */
  bump: number[];
  /** When present, the item waits for the owner's OK before it lands. */
  approval?: { title: string; detail: string; action: string; result: string };
}

/**
 * Fictional work in a remodeling business, in the order it plays. Counters: inquiries answered,
 * jobs booked, collected this month, hours saved this week.
 */
export const heroFlow = {
  /** Questions a visitor can ask; the answers type out in the window. Fictional. */
  questions: [
    {
      question: "What needs my attention today?",
      answer:
        "Two things. Dana's $18,500 kitchen estimate is ready to send, and invoice #1038 is 7 days late. A friendly reminder is drafted for your OK.",
    },
    {
      question: "How did we do this week?",
      answer:
        "Revenue is up 12% on last week. 9 new inquiries were answered within minutes, 3 became booked jobs, and 46 hours of admin were handled for the team.",
    },
    {
      question: "Who should we follow up with?",
      answer:
        "Three past customers are due for spring maintenance: the Patels, Sam Lee and Priya Shah. Texts are drafted in your voice and ready to send.",
    },
  ],
  sources: [
    { id: "web", label: "Website" },
    { id: "text", label: "Texts" },
    { id: "email", label: "Email" },
    { id: "call", label: "Calls" },
    { id: "books", label: "QuickBooks" },
  ] satisfies { id: FlowSource; label: string }[],
  outcomes: [
    { id: "win", label: "Win work", start: 12 },
    { id: "work", label: "Do the work", start: 9 },
    { id: "paid", label: "Get paid", start: 7 },
    { id: "grow", label: "Grow", start: 5 },
  ] satisfies { id: FlowOutcome; label: string; start: number }[],
  stats: [
    { label: "Inquiries answered", start: 126 },
    { label: "Jobs booked", start: 38 },
    { label: "Collected this month", start: 18400, money: true },
    { label: "Hours saved this week", start: 46, decimals: 1 },
  ] satisfies FlowStat[],
  /** Already done when the page opens. */
  seed: [
    {
      source: "web",
      outcome: "win",
      text: "Replied to a new inquiry in 2 minutes",
      tool: "Email",
      bump: [],
    },
    {
      source: "books",
      outcome: "paid",
      text: "Invoice #1036 paid by card",
      tool: "Stripe",
      bump: [],
    },
    {
      source: "text",
      outcome: "work",
      text: "Crew told about tomorrow's start time",
      tool: "Text",
      bump: [],
    },
    {
      source: "email",
      outcome: "grow",
      text: "Review request sent after a finished job",
      tool: "Email",
      bump: [],
    },
  ] satisfies FlowEvent[],
  events: [
    {
      source: "web",
      outcome: "win",
      text: "New inquiry from Dana Reyes, kitchen remodel",
      tool: "Website",
      bump: [1, 0, 0, 0.1],
    },
    {
      source: "email",
      outcome: "win",
      text: "Replied to Dana with three visit times",
      tool: "Email",
      bump: [0, 0, 0, 0.2],
    },
    {
      source: "text",
      outcome: "work",
      text: "Customer told Marco is 20 minutes out",
      tool: "Text",
      bump: [0, 0, 0, 0.1],
    },
    {
      source: "books",
      outcome: "paid",
      text: "Invoice #1042 paid by Chris Patel",
      tool: "QuickBooks",
      bump: [0, 0, 6240, 0.2],
    },
    {
      source: "call",
      outcome: "win",
      text: "Missed call from Sam Lee answered by text",
      tool: "Calls",
      bump: [1, 0, 0, 0.1],
    },
    {
      source: "web",
      outcome: "win",
      text: "Dana booked a visit for Thursday at 10",
      tool: "Calendar",
      bump: [0, 1, 0, 0.2],
    },
    {
      source: "email",
      outcome: "win",
      text: "Estimate for Dana drafted from the site notes",
      tool: "Estimates",
      bump: [0, 0, 0, 0.5],
      approval: {
        title: "Send the $18,500 estimate to Dana?",
        detail: "Kitchen remodel · drafted from the site visit",
        action: "Send estimate",
        result: "Estimate sent to Dana",
      },
    },
    {
      source: "text",
      outcome: "work",
      text: "Site notes turned into four crew tasks",
      tool: "Tasks",
      bump: [0, 0, 0, 0.3],
    },
    {
      source: "books",
      outcome: "paid",
      text: "Friendly reminder sent for invoice #1038",
      tool: "Email",
      bump: [0, 0, 0, 0.1],
    },
    {
      source: "web",
      outcome: "win",
      text: "New inquiry from Priya Shah, bathroom refresh",
      tool: "Website",
      bump: [1, 0, 0, 0.1],
    },
    {
      source: "call",
      outcome: "work",
      text: "Tile order confirmed with the supplier",
      tool: "Calls",
      bump: [0, 0, 0, 0.2],
    },
    {
      source: "email",
      outcome: "grow",
      text: "Review request sent to Chris Patel",
      tool: "Email",
      bump: [0, 0, 0, 0.1],
    },
    {
      source: "books",
      outcome: "paid",
      text: "$2,400 deposit received for the Oak St job",
      tool: "Stripe",
      bump: [0, 0, 2400, 0.1],
    },
    {
      source: "email",
      outcome: "win",
      text: "Priya booked for Monday at 2pm",
      tool: "Calendar",
      bump: [0, 1, 0, 0.2],
    },
    {
      source: "text",
      outcome: "grow",
      text: "Three past customers due for spring maintenance",
      tool: "Customers",
      bump: [0, 0, 0, 0.2],
    },
    {
      source: "web",
      outcome: "grow",
      text: "Five-star review from Chris Patel",
      tool: "Reviews",
      bump: [0, 0, 0, 0],
    },
  ] satisfies FlowEvent[],
};
