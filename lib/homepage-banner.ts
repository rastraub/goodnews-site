import { calloutActive, requireSeasonalHub } from "@/data/seasonal-hubs";
import { calendarDay, isNewsBreakBannerActive } from "./news-break-banner";

const veteransCallout = requireSeasonalHub("veterans-day").callout;
const kindnessCallout = requireSeasonalHub("world-kindness-day").callout;
const respondersCallout = requireSeasonalHub("first-responders-day").callout;
const thanksCallout = requireSeasonalHub("thanks").callout;
const givingCallout = requireSeasonalHub("giving-tuesday").callout;
const tableTalkCallout = requireSeasonalHub("table-talk").callout;

if (!veteransCallout || !kindnessCallout || !respondersCallout || !thanksCallout || !givingCallout || !tableTalkCallout) {
  throw new Error("A homepage banner hub is missing its callout window.");
}

/**
 * One homepage banner at a time.
 *
 * Each hub keeps its own eligible window. When two or more are eligible,
 * the homepage shows a single banner so the story of the day stays in view.
 *
 * November handoff, using each banner's own clock for eligibility and the
 * New York edition date for the Veterans Day exception:
 * - Oct 31–Nov 5: election-week news break
 * - Nov 6–10 and Nov 12–14: World Kindness Day
 * - Nov 11: Veterans Day
 * - Nov 15: 50 States of Thanks
 * - Nov 16–23: Good News Table Talk
 * - Nov 24–Dec 2: Giving Tuesday (Table Talk stays eligible through Nov 27 and does not stack)
 * A banner that is the only one in season still shows, including Veterans Day
 * on a year when the others are off.
 *
 * The December Advent line is not in this list. From November 30 through
 * December 24, 2026 it can sit under whichever banner this function picks,
 * including Giving Tuesday on December 1 and 2.
 */
export const HOMEPAGE_BANNER_IDS = [
  "news-break",
  "veterans",
  "world-kindness",
  "giving-tuesday",
  "table-talk",
  "thanks",
  "first-responders",
] as const;

export type HomepageBannerId = (typeof HOMEPAGE_BANNER_IDS)[number];

export type HomepageBannerFlags = Record<HomepageBannerId, boolean>;

/** Month-day window. `start` and `end` are MM-DD. The year does not matter. */
export const VETERANS_BANNER_WINDOW = {
  start: veteransCallout.start,
  end: veteransCallout.end,
  timeZone: veteransCallout.timeZone ?? "America/Denver",
} as const;

export const WORLD_KINDNESS_BANNER = {
  start: kindnessCallout.start,
  end: kindnessCallout.end,
  timeZone: kindnessCallout.timeZone ?? "America/Denver",
} as const;

export const FIRST_RESPONDERS_BANNER_WINDOW = {
  start: respondersCallout.start,
  end: respondersCallout.end,
  timeZone: respondersCallout.timeZone ?? "America/Denver",
} as const;

/**
 * Kept in step with `thanksSeason` and the Giving Tuesday banner constants.
 * validate-stories fails if those dates move and this copy does not.
 */
export const THANKS_BANNER_WINDOW = {
  enabled: true,
  start: thanksCallout.start,
  end: thanksCallout.end,
  timeZone: thanksCallout.timeZone ?? "America/Denver",
} as const;

export const GIVING_TUESDAY_BANNER_WINDOW = {
  start: givingCallout.start,
  end: givingCallout.end,
  timeZone: givingCallout.timeZone ?? "America/Denver",
} as const;

/** Kept in step with `TABLE_TALK_BANNER_WINDOW` in lib/table-talk.ts. */
export const TABLE_TALK_BANNER_WINDOW = {
  start: tableTalkCallout.start,
  end: tableTalkCallout.end,
  timeZone: tableTalkCallout.timeZone ?? "America/Denver",
} as const;

const NEW_YORK = "America/New_York";

export function monthDayInRange(day: string, start: string, end: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return false;
  const monthDay = day.slice(5);
  return monthDay >= start && monthDay <= end;
}

export function dateInRange(day: string, start: string, end: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(day) && day >= start && day <= end;
}

export function emptyBannerFlags(): HomepageBannerFlags {
  return {
    "news-break": false,
    veterans: false,
    "world-kindness": false,
    thanks: false,
    "giving-tuesday": false,
    "table-talk": false,
    "first-responders": false,
  };
}

/**
 * `nyDay` is the America/New_York calendar day, YYYY-MM-DD.
 * November 11 yields to Veterans Day when that banner is eligible.
 * Otherwise World Kindness Day wins inside its window, then the news break,
 * then any leftover Veterans Day days, then Giving Tuesday, then Table Talk,
 * then Thanksgiving.
 */
export function pickHomepageBanner(flags: HomepageBannerFlags, nyDay: string): HomepageBannerId | null {
  const active = HOMEPAGE_BANNER_IDS.filter((id) => flags[id]);
  if (active.length === 0) return null;
  if (active.length === 1) return active[0] ?? null;
  if (nyDay.slice(5) === "11-11" && flags.veterans) return "veterans";
  if (flags["world-kindness"]) return "world-kindness";
  if (flags["news-break"]) return "news-break";
  if (flags.veterans) return "veterans";
  if (flags["giving-tuesday"]) return "giving-tuesday";
  if (flags["table-talk"]) return "table-talk";
  if (flags.thanks) return "thanks";
  if (flags["first-responders"]) return "first-responders";
  return active[0] ?? null;
}

export function homepageBannerFlags(now = new Date()): HomepageBannerFlags {
  const denver = calendarDay(WORLD_KINDNESS_BANNER.timeZone, now);
  return {
    "news-break": isNewsBreakBannerActive(now),
    veterans: calloutActive(requireSeasonalHub("veterans-day"), now),
    "world-kindness": calloutActive(requireSeasonalHub("world-kindness-day"), now),
    thanks: THANKS_BANNER_WINDOW.enabled && calloutActive(requireSeasonalHub("thanks"), now) && dateInRange(denver, THANKS_BANNER_WINDOW.start, THANKS_BANNER_WINDOW.end),
    "giving-tuesday": calloutActive(requireSeasonalHub("giving-tuesday"), now),
    "table-talk": calloutActive(requireSeasonalHub("table-talk"), now),
    "first-responders": calloutActive(requireSeasonalHub("first-responders-day"), now),
  };
}

/** The one banner the homepage should render, or null when none are in season. */
export function activeHomepageBanner(now = new Date()): HomepageBannerId | null {
  const ny = calendarDay(NEW_YORK, now);
  return pickHomepageBanner(homepageBannerFlags(now), ny);
}
