import type { SeasonalHub } from "../types";

export const hub: SeasonalHub = {
  slug: "advent",
  path: "/advent/2026",
  title: "December Advent of Good News",
  description:
    "A door a day from December 1 through December 24. Each open door pairs one real kid-friendly story with one free act of kindness for a family or a class.",
  eventDate: "2026-12-01",
  callout: {
    start: "2026-11-30",
    end: "2026-12-24",
    timeZone: "America/Denver",
    surfaces: ["home"],
    text: "One real story and a free kind act each day, through December 24.",
    priority: 10,
    placement: "alongside",
    bannerId: "advent",
  },
  sitemap: { changeFrequency: "daily", priority: 0.7, extras: "advent-doors" },
  llms: false,
  calendar: { id: "advent", label: "Advent of Good News" },
};
