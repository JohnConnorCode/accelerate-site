import { publicWorkProjects } from "./work";

/** The /work hero: a live index of what was built in each case, one tab per case. */
export const workLiveWindow = {
  title: "Selected work",
  tag: "Index",
  label: "A live index of the systems built across the case studies",
  legend: { system: "Built", person: "Role" },
  scenes: publicWorkProjects.slice(0, 4).map((project) => ({
    tab: project.name,
    rows: [
      { label: "Case", text: project.cardHeadline, by: "person" as const },
      ...project.capabilities.slice(0, 3).map((item, index) => ({
        label: `0${index + 1}`,
        text: item,
        by: "system" as const,
        meta: "Built",
      })),
    ],
    approval: {
      title: `${project.name} handed over`,
      detail: project.category,
      action: "Hand over",
      result: "Running in the business",
    },
  })),
};
