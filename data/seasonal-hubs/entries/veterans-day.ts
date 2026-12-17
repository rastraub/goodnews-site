import type { SeasonalHub } from "../types";

export const hub: SeasonalHub = {
  slug: "veterans-day",
  path: "/veterans-day",
  title: "Veterans Day good news, state by state",
  description:
    "One kindness story about veterans for each state the archive can match, including Washington, D.C. Every story links to the original report.",
  eventDate: "2026-11-11",
  callout: {
    start: "11-01",
    end: "11-12",
    recurring: true,
    timeZone: "America/New_York",
    surfaces: ["home"],
    text: "Kindness stories for the people who served, one from each state we can match.",
    priority: 60,
    placement: "exclusive",
    bannerId: "veterans",
    priorityOnMonthDay: { monthDay: "11-11", priority: 100 },
  },
  sitemap: { changeFrequency: "weekly", priority: 0.7 },
  llms: false,
  calendar: { id: "veterans", label: "Veterans Day stories" },
  audit: {
    kind: "veterans",
    schema: "listing",
    file: "app/(site)/veterans-day/page.tsx",
    sourceFile: "app/(site)/veterans-day/page.tsx",
  },
};
