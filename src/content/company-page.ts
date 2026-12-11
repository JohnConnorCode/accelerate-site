/** Live window content for the company pages. All examples are fictional. */
import type { LiveScene } from "@/components/cc-skin/LiveWindow";

interface Win {
  title: string;
  tag: string;
  label: string;
  legend: { system: string; person: string };
  scenes: LiveScene[];
}
const legend = { system: "The system", person: "You and your team" };

export const aboutLiveWindow: Win = {
  title: "How we work",
  tag: "Example",
  label: "An example of how an engagement runs, from learning the business to staying after launch",
  legend,
  scenes: [
    {
      tab: "Learn",
      rows: [
        { label: "Mon", text: "We sit in on how Dana's remodel business runs", by: "person", meta: "Observed" },
        { label: "Mon", text: "Missed inquiries and slow follow-up mapped", by: "system", meta: "Mapped" },
        { label: "Tue", text: "One smallest fix chosen first", by: "person", meta: "Chosen" },
      ],
      approval: {
        title: "Approve the written recommendation",
        detail: "Plain language, yours to keep",
        action: "Approve",
        result: "Recommendation approved",
      },
    },
    {
      tab: "Build",
      rows: [
        { label: "Wk 1", text: "Connected to the inbox and calendar", by: "system", meta: "Connected" },
        { label: "Wk 2", text: "Replies drafted in the owner's voice", by: "system", meta: "Drafted" },
        { label: "Wk 2", text: "Team walked through the new flow", by: "person", meta: "Trained" },
      ],
      approval: {
        title: "Turn on inquiry replies",
        detail: "Every draft waits for your OK at first",
        action: "Go live",
        result: "Replies live",
      },
    },
    {
      tab: "Stay",
      rows: [
        { label: "11:04 PM", text: "A wrong answer flagged by the system", by: "system", meta: "Flagged" },
        { label: "7:30 AM", text: "We fix the answer before the day starts", by: "person", meta: "Fixed" },
        { label: "Fri", text: "Weekly review of what changed", by: "system", meta: "Sent" },
      ],
      approval: {
        title: "Keep going next month",
        detail: "Review the numbers together",
        action: "Continue",
        result: "Next month booked",
      },
    },
  ],
};

export const teamLiveWindow: Win = {
  title: "Who does what",
  tag: "Example",
  label: "An example of how the team splits the work on one engagement",
  legend,
  scenes: [
    {
      tab: "Plan",
      rows: [
        { label: "Lead", text: "John runs the strategy session", by: "person", meta: "Done" },
        { label: "Sales", text: "Follow-up process mapped with the owner", by: "person", meta: "Mapped" },
        { label: "System", text: "Written plan drafted from the notes", by: "system", meta: "Drafted" },
      ],
      approval: {
        title: "Send the written plan",
        detail: "To Dana Reyes · kitchen remodel",
        action: "Send plan",
        result: "Plan sent",
      },
    },
    {
      tab: "Build",
      rows: [
        { label: "Flow", text: "Intake form and review screens designed", by: "person", meta: "Designed" },
        { label: "System", text: "Inquiry replies and reminders built", by: "system", meta: "Built" },
        { label: "Sales", text: "Handoff to the owner tested", by: "person", meta: "Tested" },
      ],
      approval: {
        title: "Approve the build",
        detail: "Three changes, in order",
        action: "Approve",
        result: "Build approved",
      },
    },
    {
      tab: "Run",
      rows: [
        { label: "9:02", text: "New inquiry answered in 2 minutes", by: "system", meta: "Sent" },
        { label: "9:40", text: "Reminder sent for invoice #1038", by: "system", meta: "Sent" },
        { label: "Fri", text: "Partnership and growth review", by: "person", meta: "Booked" },
      ],
      approval: {
        title: "Add estimates next",
        detail: "Drafted from site-visit notes",
        action: "Add estimates",
        result: "Estimates added",
      },
    },
  ],
};

export const partnersLiveWindow: Win = {
  title: "A referral",
  tag: "Example",
  label: "An example of a referral from first introduction to a monthly commission",
  legend,
  scenes: [
    {
      tab: "Refer",
      rows: [
        { label: "Mon", text: "You introduce Northline Roofing", by: "person", meta: "Intro" },
        { label: "Mon", text: "We book the strategy session", by: "system", meta: "Booked" },
        { label: "Wed", text: "Session held, plan written", by: "person", meta: "Done" },
      ],
      approval: {
        title: "Confirm the referral is yours",
        detail: "Tracked from the first introduction",
        action: "Confirm",
        result: "Referral confirmed",
      },
    },
    {
      tab: "Deliver",
      rows: [
        { label: "Wk 1", text: "We build the follow-up system", by: "system", meta: "Built" },
        { label: "Wk 2", text: "Your name stays on the win", by: "person", meta: "Yours" },
        { label: "Wk 3", text: "System live, results tracked", by: "system", meta: "Live" },
      ],
      approval: {
        title: "Approve the client handoff",
        detail: "White-label or referral",
        action: "Hand off",
        result: "Client live",
      },
    },
    {
      tab: "Earn",
      rows: [
        { label: "Mo 1", text: "Commission statement ready", by: "system", meta: "Ready" },
        { label: "Mo 1", text: "Paid monthly with full detail", by: "system", meta: "Paid" },
        { label: "Mo 2", text: "Paid again while the client stays", by: "system", meta: "Paid" },
      ],
      approval: {
        title: "Refer the next client",
        detail: "Same simple steps",
        action: "Refer again",
        result: "Next referral open",
      },
    },
  ],
};

export const contactLiveWindow: Win = {
  title: "After you book",
  tag: "Example",
  label: "What happens after you book: confirmation, prep questions, the session, the written plan",
  legend,
  scenes: [
    {
      tab: "Confirm",
      rows: [
        { label: "Now", text: "You pick a time on John's calendar", by: "person", meta: "Picked" },
        { label: "Now", text: "Confirmation email sent", by: "system", meta: "Sent" },
        { label: "Now", text: "Calendar invite added", by: "system", meta: "Added" },
      ],
      approval: {
        title: "Add to your calendar",
        detail: "Thirty minutes · free",
        action: "Add invite",
        result: "Invite added",
      },
    },
    {
      tab: "Prep",
      rows: [
        { label: "Day -1", text: "Three short prep questions arrive", by: "system", meta: "Sent" },
        { label: "Day -1", text: "You note what is breaking", by: "person", meta: "Noted" },
        { label: "Day -1", text: "John reads your answers", by: "person", meta: "Read" },
      ],
      approval: {
        title: "Send your answers",
        detail: "Two minutes, plain words",
        action: "Send answers",
        result: "Answers sent",
      },
    },
    {
      tab: "Session",
      rows: [
        { label: "0:00", text: "How the business works today", by: "person", meta: "Talked" },
        { label: "0:15", text: "Where time or revenue is lost", by: "person", meta: "Found" },
        { label: "0:25", text: "Where AI fits, and where it does not", by: "system", meta: "Noted" },
      ],
      approval: {
        title: "Agree the next step",
        detail: "Advice, a build, training or execution",
        action: "Agree",
        result: "Next step agreed",
      },
    },
    {
      tab: "Plan",
      rows: [
        { label: "Day +1", text: "Written plan drafted", by: "system", meta: "Drafted" },
        { label: "Day +1", text: "John checks every line", by: "person", meta: "Checked" },
        { label: "Day +2", text: "Plan in your inbox, yours either way", by: "system", meta: "Sent" },
      ],
      approval: {
        title: "Review the written plan",
        detail: "No obligation to build",
        action: "Open plan",
        result: "Plan opened",
      },
    },
  ],
};

export const chicagoLiveWindow: Win = {
  title: "A Chicago engagement",
  tag: "Example",
  label: "An example Chicago small business project from first session to a running workflow",
  legend,
  scenes: [
    {
      tab: "Session",
      rows: [
        { label: "Mon", text: "Catering inquiries reviewed with the owner", by: "person", meta: "Reviewed" },
        { label: "Mon", text: "Missing guest counts found in 6 of 10", by: "system", meta: "Found" },
        { label: "Mon", text: "First project agreed", by: "person", meta: "Agreed" },
      ],
      approval: {
        title: "Approve the pilot scope",
        detail: "One workflow, one owner",
        action: "Approve",
        result: "Scope approved",
      },
    },
    {
      tab: "Pilot",
      rows: [
        { label: "Wk 1", text: "Quote requests captured with all details", by: "system", meta: "Captured" },
        { label: "Wk 2", text: "Quote review assigned to an owner", by: "system", meta: "Assigned" },
        { label: "Wk 2", text: "Team trained on the review step", by: "person", meta: "Trained" },
      ],
      approval: {
        title: "Turn on the pilot",
        detail: "Compared to the starting measure",
        action: "Go live",
        result: "Pilot live",
      },
    },
    {
      tab: "Review",
      rows: [
        { label: "Wk 4", text: "Time to prepare a quote compared", by: "system", meta: "Measured" },
        { label: "Wk 4", text: "Handoffs missing details counted", by: "system", meta: "Counted" },
        { label: "Wk 4", text: "Decide what to expand", by: "person", meta: "Open" },
      ],
      approval: {
        title: "Expand to the next workflow",
        detail: "Property engagements are next",
        action: "Expand",
        result: "Next workflow planned",
      },
    },
  ],
};

export const docsLiveWindow: Win = {
  title: "Your first workflow",
  tag: "Example",
  label: "An example first workflow from the docs, from an inquiry to a saved result",
  legend,
  scenes: [
    {
      tab: "Inquiry",
      rows: [
        { label: "9:02", text: "New inquiry from Dana Reyes · kitchen remodel", by: "system", meta: "Logged" },
        { label: "9:02", text: "Contact and opportunity created", by: "system", meta: "Created" },
        { label: "9:05", text: "You read the source record", by: "person", meta: "Read" },
      ],
      approval: {
        title: "Send the reply draft",
        detail: "Drafted from the inquiry",
        action: "Send reply",
        result: "Reply sent",
      },
    },
    {
      tab: "Work",
      rows: [
        { label: "9:30", text: "Site visit task assigned", by: "system", meta: "Assigned" },
        { label: "Thu", text: "Site visit done", by: "person", meta: "Done" },
        { label: "Thu", text: "Estimate drafted from the notes", by: "system", meta: "Drafted" },
      ],
      approval: {
        title: "Send estimate #1038",
        detail: "Review before it goes out",
        action: "Send estimate",
        result: "Estimate sent",
      },
    },
  ],
};
