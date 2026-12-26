/** Paths for the Good News Calendar. Safe for client components to import. */

import { getSeasonalHubs } from "@/data/seasonal-hubs";

export const CALENDAR_PATH = "/calendar";

export const CALENDAR_ICS_PATH = "/calendar/good-news.ics";

const PERMANENT_CALENDAR_HUBS = {
  kindness: { path: "/kindness-challenge", label: "Kindness Challenge" },
  neighbor: { path: "/good-neighbor", label: "Good Neighbor vote" },
} as const;

type CalendarHubLink = { path: string; label: string };

const registeredCalendarHubs: Record<string, CalendarHubLink> = Object.fromEntries(
  getSeasonalHubs().flatMap((hub) =>
    hub.calendar ? [[hub.calendar.id, { path: hub.path, label: hub.calendar.label }]] : [],
  ),
);

/**
 * Hubs an observance may link. Seasonal ids come from the hub registry.
 * Kindness Challenge and Good Neighbor stay here because they are not seasonal hubs.
 * The explicit keys are the ones already referenced by observance files.
 */
export const CALENDAR_HUBS = {
  ...PERMANENT_CALENDAR_HUBS,
  ...registeredCalendarHubs,
} as typeof PERMANENT_CALENDAR_HUBS & Record<string, CalendarHubLink> & {
  veterans: CalendarHubLink;
  giving: CalendarHubLink;
  thanks: CalendarHubLink;
  "table-talk": CalendarHubLink;
  "world-kindness": CalendarHubLink;
  responders: CalendarHubLink;
  advent: CalendarHubLink;
};

export type CalendarHubId = keyof typeof CALENDAR_HUBS;
