import type { SeasonalHub } from "../types";

export const hub: SeasonalHub = {
  slug: "thanks",
  path: "/50-states-of-thanks",
  title: "50 States of Thanks: stories of gratitude 2026",
  description:
    "Thanksgiving good news for 2026: stories of gratitude from every state and Washington, D.C., with kindness, neighbors, veterans, and a way to help.",
  eventDate: "2026-11-26",
  callout: {
    start: "2026-11-01",
    end: "2026-11-30",
    timeZone: "America/Denver",
    surfaces: ["home"],
    text: "50 States of Thanks, a gratitude story from every state.",
    priority: 30,
    placement: "exclusive",
    bannerId: "thanks",
  },
  sitemap: { changeFrequency: "daily", priority: 0.8 },
  llms: false,
  calendar: { id: "thanks", label: "50 States of Thanks" },
  audit: {
    kind: "thanks",
    schema: "listing",
    file: "app/(site)/50-states-of-thanks/page.tsx",
    sourceFile: "app/(site)/50-states-of-thanks/page.tsx",
  },
};
