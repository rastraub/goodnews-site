import type { SeasonalHub } from "../types";

export const hub: SeasonalHub = {
  slug: "table-talk",
  path: "/table-talk",
  title: "Good News Table Talk",
  description:
    "Printable conversation cards from real good-news stories, for a Thanksgiving table or a classroom.",
  eventDate: "2026-11-26",
  callout: {
    start: "11-16",
    end: "11-27",
    recurring: true,
    timeZone: "America/Denver",
    surfaces: ["home"],
    text: "Good News Table Talk, printable cards from real stories.",
    priority: 40,
    placement: "exclusive",
    bannerId: "table-talk",
  },
  sitemap: { changeFrequency: "weekly", priority: 0.7 },
  llms: false,
  calendar: { id: "table-talk", label: "Good News Table Talk" },
  audit: {
    kind: "table-talk",
    schema: "listing",
    file: "app/(site)/table-talk/page.tsx",
    sourceFile: "app/(site)/table-talk/page.tsx",
  },
};
