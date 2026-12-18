/** The live window on the docs front page: a first workflow, start to finish. Fictional. */
import type { LiveScene } from "@/components/cc-skin/LiveWindow";

export const docsLiveWindow: {
  title: string;
  tag: string;
  label: string;
  legend: { system: string; person: string };
  scenes: LiveScene[];
} = {
  title: "Your first workflow",
  tag: "Example",
  label: "An example first workflow from the docs, from an inquiry to a saved result",
  legend: { system: "The system", person: "You and your team" },
  scenes: [
    {
      tab: "Inquiry",
      rows: [
        {
          label: "9:02",
          text: "New inquiry from Dana Reyes · kitchen remodel",
          by: "system",
          meta: "Logged",
        },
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
