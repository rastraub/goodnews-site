import type { SeasonalHub } from "../types";

export const hub: SeasonalHub = {
  slug: "world-kindness-day",
  path: "/world-kindness-day",
  title: "World Kindness Day: stories and 13 free acts",
  description:
    "World Kindness Day is November 13. Verified kindness stories from the archive, one for each state we can match, plus 13 free acts of kindness and a classroom chain.",
  eventDate: "2026-11-13",
  callout: {
    start: "11-06",
    end: "11-14",
    recurring: true,
    timeZone: "America/Denver",
    surfaces: ["home"],
    text: "World Kindness Day: verified stories, and 13 free ways to be kind.",
    priority: 80,
    placement: "exclusive",
    bannerId: "world-kindness",
  },
  sitemap: { changeFrequency: "weekly", priority: 0.7 },
  llms: true,
  llmsSection: "classroom",
  llmsTitle: "World Kindness Day",
  calendar: { id: "world-kindness", label: "World Kindness Day stories" },
  audit: {
    kind: "world-kindness",
    schema: "entity",
    file: "app/(site)/world-kindness-day/page.tsx",
    sourceFile: "app/(site)/world-kindness-day/page.tsx",
  },
};
