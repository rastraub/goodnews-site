import type { SeasonalHub } from "../types";

export const hub: SeasonalHub = {
  slug: "first-responders-day",
  path: "/first-responders-day",
  title: "Thank you, first responders",
  description:
    "Thank you, first responders. October 28 is Honoring the Nation's First Responders Day. Verified stories of rescues, lifesaving help, reunions, and kindness from fire, police, EMS, dispatch, and search and rescue.",
  eventDate: "2026-10-28",
  callout: {
    start: "10-21",
    end: "10-29",
    recurring: true,
    timeZone: "America/New_York",
    surfaces: ["home"],
    text: "Thank you, first responders. Stories of rescues and kindness.",
    priority: 20,
    placement: "exclusive",
    bannerId: "first-responders",
  },
  sitemap: { changeFrequency: "weekly", priority: 0.7 },
  llms: true,
  llmsTitle: "Thank you, first responders",
  calendar: { id: "responders", label: "First Responders Day stories" },
  audit: {
    kind: "responders",
    schema: "listing",
    file: "app/(site)/first-responders-day/page.tsx",
    sourceFile: "app/(site)/first-responders-day/page.tsx",
  },
};
