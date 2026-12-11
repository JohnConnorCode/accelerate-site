import type { LiveScene } from "@/components/cc-skin/LiveWindow";
import type { Vertical } from "@/lib/types";
import { industryActivity } from "./industry-activity";

/**
 * The hero LiveWindow for an industry page, derived from that industry's own example request
 * (industry-activity.ts) and its own workflow list (the vertical's pain points). Fictional.
 */
export function industryLiveWindow(vertical: Vertical) {
  const activity = industryActivity[vertical.slug];
  const request: LiveScene | undefined = activity && {
    tab: "One request",
    rows: activity.events.slice(0, 5).map((event) => ({
      label: event.time,
      text: event.text,
      by: event.system ? ("system" as const) : ("person" as const),
      meta: event.system ? "Done" : undefined,
    })),
    approval: {
      title: "Review what was prepared",
      detail: activity.label,
      action: "Approve",
      result: "Approved",
    },
  };
  const workflows: LiveScene = {
    tab: "Workflows",
    rows: vertical.painPoints.slice(0, 4).map((point, index) => ({
      label: `Step ${index + 1}`,
      text: point.title,
      by: "system" as const,
      meta: "Ready",
    })),
    approval: {
      title: "Pick the first workflow",
      detail: "One workflow, one owner, one review date",
      action: "Start here",
      result: "First workflow chosen",
    },
  };
  return {
    title: vertical.name,
    tag: "Example",
    label: `An example ${vertical.name.toLowerCase()} request, and the workflows we start with`,
    legend: { system: "The system", person: "Your team" },
    scenes: request ? [request, workflows] : [workflows],
  };
}

/** The /industries hero: one request per trade, to show the range. */
export const industriesLiveWindow = {
  title: "Across industries",
  tag: "Example",
  label: "Example requests from different industries, each handled by the same kind of system",
  legend: { system: "The system", person: "Your team" },
  scenes: ["home-services", "law-firms", "medical-dental"].flatMap((slug) => {
    const activity = industryActivity[slug];
    if (!activity) return [];
    return {
      tab: activity.context.replace("Illustrative · ", "").replace(/^./, (c) => c.toUpperCase()),
      rows: activity.events.slice(0, 4).map((event) => ({
        label: event.time,
        text: event.text,
        by: event.system ? ("system" as const) : ("person" as const),
        meta: event.system ? "Done" : undefined,
      })),
      approval: {
        title: "Review what was prepared",
        detail: activity.label,
        action: "Approve",
        result: "Approved",
      },
    } satisfies LiveScene;
  }),
};
