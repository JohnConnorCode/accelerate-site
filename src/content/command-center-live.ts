import type { LiveScene } from "@/components/cc-skin/LiveWindow";

/** The product doing work, for the Command Center page. Fictional example business throughout. */
export const commandCenterLiveWindow = {
  title: "Northline Roofing",
  tag: "Example",
  label: "An example day in Command Center: Today, Customers, Billing and Ask AI",
  legend: { system: "Command Center", person: "Your team" },
  scenes: [
    {
      tab: "Today",
      message: {
        from: "Dana Reyes",
        via: "Website form · 8:02 am",
        text: "We had some shingles come off in the storm. Can someone take a look this week?",
      },
      rows: [
        {
          label: "8:02",
          text: "Dana Reyes asked for a roof inspection",
          by: "system",
          meta: "Logged",
        },
        {
          label: "8:03",
          text: "Request qualified and a time proposed",
          by: "system",
          meta: "Ready",
        },
        {
          label: "8:40",
          text: "Crew lead checks the Thursday route",
          by: "person",
          meta: "Checked",
        },
      ],
      approval: {
        title: "Send Dana the inspection offer",
        detail: "Thursday 9am · free inspection",
        action: "Send offer",
        result: "Offer sent",
      },
    },
    {
      tab: "Customers",
      message: {
        from: "Office",
        via: "Note on Dana's record · 10:15 am",
        text: "Dana opened the estimate twice but hasn't replied. Worth a nudge?",
      },
      rows: [
        { label: "Note", text: "Dana Reyes opened the estimate twice", by: "system", meta: "Seen" },
        {
          label: "Task",
          text: "Follow-up drafted after three quiet days",
          by: "system",
          meta: "Drafted",
        },
        { label: "Call", text: "Office confirms the crew start date", by: "person", meta: "Done" },
      ],
      approval: {
        title: "Send the follow-up to Dana",
        detail: "Short, plain, from the office",
        action: "Send follow-up",
        result: "Follow-up sent",
      },
    },
    {
      tab: "Billing",
      message: {
        from: "Luis Ortega",
        via: "Text from the crew · 3:40 pm",
        text: "Roof repair at 22 Elm is done. Photos are in the job.",
      },
      rows: [
        {
          label: "Job",
          text: "Roof repair marked complete by the crew",
          by: "person",
          meta: "Done",
        },
        {
          label: "#1038",
          text: "Invoice prepared from the signed estimate",
          by: "system",
          meta: "Prepared",
        },
        {
          label: "#1031",
          text: "Reminder drafted for an invoice 9 days late",
          by: "system",
          meta: "Drafted",
        },
      ],
      approval: {
        title: "Send invoice #1038",
        detail: "$4,280 · due in 14 days",
        action: "Send invoice",
        result: "Invoice sent",
      },
    },
    {
      tab: "Ask AI",
      message: {
        from: "You",
        via: "Asked in Command Center · Friday 9:00 am",
        text: "Which customers have gone quiet this week?",
      },
      rows: [
        {
          label: "Found",
          text: "Four customers, each linked to its record",
          by: "system",
          meta: "Found",
        },
        {
          label: "Plan",
          text: "Four replies and four follow-up tasks proposed",
          by: "system",
          meta: "Proposed",
        },
      ],
      approval: {
        title: "Create the four follow-up tasks",
        detail: "Assigned to the office, due Friday",
        action: "Create tasks",
        result: "Tasks created",
      },
    },
  ] satisfies LiveScene[],
};

export const featuresLiveWindow = {
  title: "Connected work",
  tag: "Example",
  label: "One customer's work moving across sales, delivery and billing",
  legend: { system: "Command Center", person: "Your team" },
  scenes: [
    {
      tab: "Sales",
      rows: [
        {
          label: "Lead",
          text: "Dana Reyes · kitchen remodel inquiry",
          by: "system",
          meta: "Logged",
        },
        { label: "Reply", text: "Reply drafted from her request", by: "system", meta: "Drafted" },
        { label: "Call", text: "Owner reviews the scope", by: "person", meta: "Done" },
      ],
      approval: {
        title: "Send the estimate to Dana",
        detail: "Kitchen remodel · $18,400",
        action: "Send estimate",
        result: "Estimate sent",
      },
    },
    {
      tab: "Delivery",
      rows: [
        { label: "Won", text: "Estimate accepted by Dana Reyes", by: "person", meta: "Won" },
        {
          label: "Tasks",
          text: "Seven delivery tasks created from the job",
          by: "system",
          meta: "Created",
        },
        {
          label: "Crew",
          text: "Crew lead assigned for the first week",
          by: "system",
          meta: "Assigned",
        },
      ],
      approval: {
        title: "Confirm the start date",
        detail: "Monday 7am · crew of three",
        action: "Confirm date",
        result: "Date confirmed",
      },
    },
    {
      tab: "Billing",
      rows: [
        { label: "#1038", text: "Deposit invoice prepared", by: "system", meta: "Prepared" },
        { label: "#1038", text: "Payment received", by: "system", meta: "Paid" },
        { label: "Books", text: "Bookkeeper reviews the month", by: "person", meta: "Reviewed" },
      ],
      approval: {
        title: "Send the final invoice",
        detail: "Balance $9,200 · due in 14 days",
        action: "Send invoice",
        result: "Invoice sent",
      },
    },
  ] satisfies LiveScene[],
};

export const compareLiveWindow = {
  title: "Your test job",
  tag: "Example",
  label: "A test job to run against every candidate: capture, assign, hand over and bill",
  legend: { system: "The product", person: "Your team" },
  scenes: [
    {
      tab: "Capture",
      rows: [
        {
          label: "Step 1",
          text: "An inquiry arrives from Dana Reyes",
          by: "system",
          meta: "Captured",
        },
        {
          label: "Step 2",
          text: "Its next step is assigned to someone",
          by: "system",
          meta: "Assigned",
        },
        {
          label: "Check",
          text: "Is the record saved where you can see it?",
          by: "person",
          meta: "Checked",
        },
      ],
      approval: {
        title: "Record the result",
        detail: "Write down what you saw before moving on",
        action: "Record result",
        result: "Result recorded",
      },
    },
    {
      tab: "Hand over",
      rows: [
        {
          label: "Step 3",
          text: "The won job becomes delivery work",
          by: "system",
          meta: "Created",
        },
        {
          label: "Step 4",
          text: "Billing is prepared for invoice #1038",
          by: "system",
          meta: "Prepared",
        },
        {
          label: "Check",
          text: "What did each connection need to set up?",
          by: "person",
          meta: "Checked",
        },
      ],
      approval: {
        title: "Score the effort",
        detail: "Setup, connections and time to adapt",
        action: "Score effort",
        result: "Effort scored",
      },
    },
  ] satisfies LiveScene[],
};
