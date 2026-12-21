import { homeFaqs } from "@/content/home-faq";
import { homeHeroContent } from "@/content/site-studio/home";

/**
 * Every word below the hero on the homepage. The section components only lay
 * it out. House rules: a headline is under ten words, a line of body copy under fifteen, and each
 * section makes one point the others do not. The businesses and figures are examples.
 */

/** The id of the phase story section: the hero's "See how it works" link goes there. */
export const HOW_IT_WORKS_ID = "how-it-works";

/** The one label every call to action carries, and where it leads. */
export const GET_STARTED = homeHeroContent.ctaLabel;
export const GET_STARTED_HREF = homeHeroContent.ctaHref;

export type ToolIcon = "books" | "sheet" | "texts" | "email" | "receipts" | "voicemail" | "notes";

export type PointIcon = "lease" | "rent" | "repair";

export interface BeforeAfterPoint {
  icon: PointIcon;
  title: string;
  text: string;
}

export interface BeforeAfterTool {
  icon: ToolIcon;
  label: string;
  /** What the tool becomes in one place. */
  lands: string;
}

export type PhaseKey = "acquire" | "execute" | "manage" | "grow";
export type RowIcon =
  "deal" | "offer" | "roofer" | "rehab" | "rent" | "leak" | "lease" | "value" | "cash";

export interface PhaseRow {
  icon: RowIcon;
  title: string;
  detail: string;
  badge?: string;
}

export type PhaseMetric =
  | { kind: "count"; label: string; value: number; prefix?: string; suffix?: string }
  | {
      kind: "bar";
      label: string;
      value: number;
      prefix?: string;
      suffix?: string;
      /** 0 to 1: how full the bar is. */
      fill: number;
      caption: string;
    }
  | {
      kind: "spark";
      label: string;
      /** The figure the line ends on, and the words under its two ends. */
      value: string;
      start: string;
      end: string;
    };

export interface Phase {
  key: PhaseKey;
  name: string;
  headline: string;
  place: { title: string; detail: string };
  rows: PhaseRow[];
  metric: PhaseMetric;
}

export interface ApprovalCard {
  icon: "bell" | "wrench" | "lease";
  title: string;
  detail: string;
  draft: string;
}

export interface GetStartedStep {
  title: string;
  line: string;
  /** What the decorative picture shows, for a screen reader. */
  summary: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const sections = {
  beforeAfter: {
    title: "Your business runs in seven places.",
    tools: [
      { icon: "email", label: "Email", lands: "Inquiries" },
      { icon: "sheet", label: "Spreadsheets", lands: "Customers" },
      { icon: "texts", label: "Texts", lands: "Messages" },
      { icon: "books", label: "QuickBooks", lands: "Invoices" },
      { icon: "receipts", label: "Paper forms", lands: "Jobs" },
      { icon: "voicemail", label: "Voicemails", lands: "Follow-ups" },
      { icon: "notes", label: "Sticky notes", lands: "Tasks" },
    ] as BeforeAfterTool[],
    /** The line under the arrow. It rests on `rest` and shows "tool, arrow, what it became" while a
     * pair is lit; `become` is the word a screen reader hears between the two names. */
    link: { rest: "Each one finds its place.", become: "becomes" },
    /** The two-way switch on a phone, named for a screen reader. */
    switchLabel: "Your tools, before and after",
    today: {
      tag: "Today",
      caption: "Seven places to check.",
      label: "The seven places an owner looks",
    },
    after: {
      tag: "With Accelerate",
      caption: "One place for the whole business.",
      label: "What each one became",
      address: "Command Center",
      detail: "Live",
      ok: "Up to date",
    },
    points: [
      {
        icon: "lease",
        title: "Stop digging through inboxes.",
        text: "Every inquiry matched to a customer and a next step.",
      },
      {
        icon: "rent",
        title: "Stop chasing invoices by text.",
        text: "Reminders go out on time. You see who paid.",
      },
      {
        icon: "repair",
        title: "Stop being the bottleneck.",
        text: "Routine follow-ups are drafted and wait for your OK.",
      },
    ] as BeforeAfterPoint[],
  },
  story: {
    title: "From first inquiry to paid invoice",
    phases: [
      {
        key: "acquire",
        name: "Win work",
        headline: "Every inquiry answered in minutes.",
        place: { title: "Inquiries", detail: "Newest first" },
        rows: [
          {
            icon: "deal",
            title: "Dana Reyes",
            detail: "Kitchen remodel · photos in",
            badge: "New",
          },
          { icon: "offer", title: "Estimate sent", detail: "$18,500", badge: "Sent" },
        ],
        metric: { kind: "count", label: "Booked this week", value: 9 },
      },
      {
        key: "execute",
        name: "Do the work",
        headline: "Jobs scheduled, crews in the loop.",
        place: { title: "14 Oak St", detail: "Tuesday" },
        rows: [
          { icon: "roofer", title: "Crew confirmed", detail: "Tue 8am", badge: "Booked" },
          { icon: "rehab", title: "Site notes to tasks", detail: "4 next steps", badge: "Done" },
        ],
        metric: {
          kind: "bar",
          label: "Week booked",
          value: 82,
          suffix: "%",
          fill: 0.82,
          caption: "of crew hours scheduled",
        },
      },
      {
        key: "manage",
        name: "Get paid",
        headline: "Invoices out the same day. Reminders on time.",
        place: { title: "November", detail: "Billing" },
        rows: [
          { icon: "rent", title: "Payment received", detail: "#1042 · $2,400", badge: "Paid" },
          { icon: "leak", title: "Reminder sent", detail: "#1038 · 7 days late", badge: "Sent" },
          { icon: "lease", title: "Invoice sent", detail: "#1045 · $3,200", badge: "Sent" },
        ],
        metric: {
          kind: "bar",
          label: "Collected this month",
          value: 18400,
          prefix: "$",
          fill: 0.8,
          caption: "22 of 27 invoices paid",
        },
      },
      {
        key: "grow",
        name: "Grow",
        headline: "Know what is working and what to do next.",
        place: { title: "This month", detail: "Every service" },
        rows: [
          { icon: "value", title: "Revenue up 12%", detail: "Against last month" },
          { icon: "cash", title: "46 hours saved", detail: "This month" },
        ],
        metric: {
          kind: "spark",
          label: "Monthly revenue",
          value: "$42.8k",
          start: "Jan",
          end: "Now",
        },
      },
    ] as Phase[],
    parts: {
      title: "Start where you are",
      line: "Start with the job that costs you the most time. Add the rest later.",
    },
  },
  approvals: {
    title: "You approve. It handles the rest.",
    stackLabel: "Work waiting for your approval",
    /** Said once to a screen reader: the swipe is a shortcut for the button. */
    swipeNote: "On a touch screen you can also swipe a card to the right.",
    counter: "Done today",
    approve: "Approve",
    approved: "Approved",
    draftLabel: "Drafted for you",
    empty: { title: "All caught up", detail: "Nothing is waiting on you." },
    announce: (done: number) => `Approved. ${done} done today.`,
    cards: [
      {
        icon: "bell",
        title: "Send a reminder for invoice #1038",
        detail: "Email · $1,250 · 7 days late",
        draft: "Hi, a friendly reminder that invoice #1038 is past due. The payment link is below.",
      },
      {
        icon: "wrench",
        title: "Book the estimate for Thu 10am",
        detail: "Dana Reyes · kitchen remodel",
        draft: "You're booked for Thursday at 10am. We'll text you when we're on the way.",
      },
      {
        icon: "lease",
        title: "Send the $18,500 estimate",
        detail: "Drafted from the site visit",
        draft: "Here is your estimate for the kitchen remodel. Reply with any questions.",
      },
    ] as ApprovalCard[],
  },
  steps: {
    title: "How we work",
    lead: "The session and the written plan cost nothing.",
    /** The step dots under the phone carousel: each one is a button that jumps to its step. */
    carouselLabel: "The three steps",
    dotLabel: (step: number, total: number) => `Step ${step} of ${total}`,
    items: [
      {
        title: "A free strategy session",
        line: "Thirty minutes on how the business runs and where the time goes.",
        summary:
          "A list of three tools and the hours each costs a week (email for inquiries, QuickBooks for invoices and a spreadsheet for scheduling) becomes three cards: inquiries, invoices and scheduling.",
      },
      {
        title: "A written plan",
        line: "Where AI fits, what to build first and why. Yours to keep either way.",
        summary:
          "One plan card with four rows checked off: first, inquiry replies; then, invoice reminders; later, a weekly report; and a fixed price.",
      },
      {
        title: "We build it and run it",
        line: "Built around the tools you use, with your team trained on it.",
        summary:
          "Three follow-ups marked Sent after one tap each: an inquiry reply to Dana Reyes, a job confirmed for Tuesday at 8am and a reminder for invoice #1038.",
      },
    ] as GetStartedStep[],
    importing: {
      columns: ["Tool", "Used for", "Hours"],
      rows: [
        { address: "Email", units: "Inquiries", rent: "6" },
        { address: "QuickBooks", units: "Invoices", rent: "4" },
        { address: "Spreadsheet", units: "Scheduling", rent: "5" },
      ],
      cards: [
        { name: "Inquiries", detail: "6 hrs" },
        { name: "Invoices", detail: "4 hrs" },
        { name: "Scheduling", detail: "5 hrs" },
      ],
    },
    organized: {
      name: "Your plan",
      detail: "Written, yours to keep",
      rows: [
        { label: "First", detail: "Inquiry replies" },
        { label: "Then", detail: "Invoice reminders" },
        { label: "Later", detail: "Weekly report" },
        { label: "Price", detail: "Fixed, agreed first" },
      ],
    },
    followUps: {
      approve: "OK",
      sent: "Sent",
      items: [
        { title: "Inquiry reply", detail: "Dana Reyes" },
        { title: "Job confirmed", detail: "Tue 8am" },
        { title: "Reminder", detail: "Invoice #1038" },
      ],
    },
  },
  faq: {
    title: "Questions",
    items: homeFaqs.slice(0, 5) as FaqItem[],
  },
  closing: {
    title: "Get your time back.",
  },
};
