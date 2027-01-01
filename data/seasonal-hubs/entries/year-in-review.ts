import type { SeasonalHub } from "../types";

/**
 * The promo line only. Sitemap and IndexNow stay in lib/year-in-review.ts
 * because a year becomes indexable on its publish date and stays indexable
 * after the promo ends.
 */
export const hub: SeasonalHub = {
  slug: "year-in-review",
  path: "/year-in-review/2026",
  title: "Good News Year in Review 2026",
  description: "Verified stories from the 2026 archive, for readers and classrooms.",
  eventDate: "2026-12-15",
  callout: {
    start: "2026-12-15",
    end: "2027-01-10",
    timeZone: "America/Denver",
    surfaces: ["home"],
    text: "Verified stories from the archive, for readers and classrooms.",
    priority: 12,
    placement: "alongside",
    bannerId: "year-in-review",
  },
  llms: false,
};
