import type { SeasonalHub } from "../types";

export const hub: SeasonalHub = {
  slug: "giving-tuesday",
  path: "/giving-tuesday",
  title: "50 states, 50 ways to help",
  description:
    "Reported ways to help for Giving Tuesday on December 1, 2026, one per state that already has a published how-to-help link, each with its original source.",
  eventDate: "2026-12-01",
  callout: {
    start: "2026-11-24",
    end: "2026-12-02",
    timeZone: "America/New_York",
    surfaces: ["home"],
    text: "Giving Tuesday is December 1. 50 states, 50 ways to help, taken from stories already reported.",
    priority: 50,
    placement: "exclusive",
    bannerId: "giving-tuesday",
  },
  sitemap: { changeFrequency: "weekly", priority: 0.6 },
  llms: false,
  calendar: { id: "giving", label: "50 states, 50 ways to help" },
  audit: {
    kind: "giving-tuesday",
    schema: "listing",
    file: "app/(site)/giving-tuesday/page.tsx",
    sourceFile: "app/(site)/giving-tuesday/page.tsx",
  },
};
