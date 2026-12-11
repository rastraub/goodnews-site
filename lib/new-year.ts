/**
 * New Year's Day world page at /new-year/2027.
 *
 * /new-year redirects to this edition. The timeline follows local midnight
 * west from the Line Islands. Each time is computed from that stop's IANA
 * time zone for January 1, 2027. Offsets are not hardcoded.
 *
 * Stories come from the archive. Nothing is invented, and no story file is
 * created for this page. A stop with no qualifying story is left off.
 * Drafts stay off. Russia and other conflict-zone countries stay off.
 * The news-break heavy-news filter rejects violence, use of force,
 * shootings, and politics. A pin cannot put a blocked story back.
 *
 * Editor pins, an exclude list, and stop order live in data/new-year-2027.json.
 *
 * The homepage banner is eligible December 30, 2026 through January 2, 2027,
 * America/Denver. See ADDING_STORIES.md.
 *
 * The page is static, like the other archive hubs. This site publishes on
 * deploy and does not set a time-based ISR interval (lib/http-cache.ts).
 * January 1 and January 2 stories are read from the archive at build time,
 * so the daily publishing commit shows them on the next production deploy
 * without a change to this page.
 */
import fs from "fs";
import path from "path";
import { z } from "zod";
import { getCountry } from "./countries";
import { calendarDay } from "./news-break-banner";
import { heavyNewsReason } from "./news-break";
import { absoluteUrl, publishedIso } from "./seo";
import { getPublishedStories, type Story } from "./stories";
import { MOUNTAIN_TIME_ZONE } from "./weeks";
import { siteConfig } from "@/site.config";

export { NEW_YEAR_BANNER_WINDOW, newYearBannerVisible } from "./homepage-banner";

export const NEW_YEAR_YEAR = 2027;

export const NEW_YEAR_INDEX_PATH = "/new-year";

export const NEW_YEAR_PATH = `/new-year/${NEW_YEAR_YEAR}`;

export const NEW_YEAR_TITLE = "Midnight Around the World: The First Good News of 2027";

export const NEW_YEAR_DESCRIPTION =
  "Follow the new year west from the Line Islands, with a verified archive story at each stop and the first stories of January 1 as they are published.";

export const NEW_YEAR_SHARE =
  "Follow midnight around the world into 2027, with a verified story from each stop on the way.";

export const NEW_YEAR_LIVE_NOTE = "Check back as midnight moves around the world";

export const NEW_YEAR_LIVE_EMPTY =
  "Stories dated January 1 and January 2 will appear here as they are published.";

/** Story dates the live section reads. January 2 is overflow after New Year's Day. */
export const NEW_YEAR_LIVE_DATES = ["2027-01-01", "2027-01-02"] as const;

/**
 * Armed-conflict countries left off the timeline and the live list.
 * Russia is named on purpose. The rest are places with an active war
 * or a widely recognized conflict zone.
 */
export const NEW_YEAR_CONFLICT_ZONES = [
  "AF",
  "BF",
  "CD",
  "ET",
  "HT",
  "IL",
  "IQ",
  "LB",
  "LY",
  "ML",
  "MM",
  "NE",
  "PS",
  "RU",
  "SD",
  "SO",
  "SS",
  "SY",
  "UA",
  "YE",
] as const;

const CONFLICT = new Set<string>(NEW_YEAR_CONFLICT_ZONES);

const CONFIG_PATH = path.join(process.cwd(), "data", "new-year-2027.json");

const DENVER = MOUNTAIN_TIME_ZONE;

/**
 * One clock on the way west. `cities` adds a small score bonus for the city
 * on this clock. US stops also require `states`, because one country spans
 * many time zones.
 */
export const NEW_YEAR_STOPS = [
  {
    id: "kiritimati",
    place: "Kiritimati, Kiribati",
    detail: "Line Islands",
    country: "KI",
    timeZone: "Pacific/Kiritimati",
    cities: ["Kiritimati"],
  },
  {
    id: "auckland",
    place: "New Zealand",
    country: "NZ",
    timeZone: "Pacific/Auckland",
    cities: ["Auckland"],
  },
  {
    id: "fiji",
    place: "Fiji",
    country: "FJ",
    timeZone: "Pacific/Fiji",
    cities: ["Suva", "Nadi"],
  },
  {
    id: "sydney",
    place: "Australia",
    detail: "Eastern Australia",
    country: "AU",
    timeZone: "Australia/Sydney",
    cities: ["Sydney", "Melbourne", "Canberra", "Hobart"],
    excludeCities: ["Perth", "Brisbane", "Adelaide", "Darwin", "Gold Coast", "Cairns"],
  },
  {
    id: "tokyo",
    place: "Japan",
    country: "JP",
    timeZone: "Asia/Tokyo",
    cities: ["Tokyo"],
  },
  {
    id: "singapore",
    place: "Singapore",
    country: "SG",
    timeZone: "Asia/Singapore",
    cities: ["Singapore"],
  },
  {
    id: "bangkok",
    place: "Thailand",
    country: "TH",
    timeZone: "Asia/Bangkok",
    cities: ["Bangkok"],
  },
  {
    id: "india",
    place: "India",
    country: "IN",
    timeZone: "Asia/Kolkata",
    cities: ["Kolkata", "Mumbai", "Delhi", "New Delhi"],
  },
  {
    id: "dubai",
    place: "Dubai, United Arab Emirates",
    country: "AE",
    timeZone: "Asia/Dubai",
    cities: ["Dubai"],
  },
  {
    id: "nairobi",
    place: "Kenya",
    country: "KE",
    timeZone: "Africa/Nairobi",
    cities: ["Nairobi"],
  },
  {
    id: "johannesburg",
    place: "South Africa",
    country: "ZA",
    timeZone: "Africa/Johannesburg",
    cities: ["Johannesburg", "Cape Town"],
  },
  {
    id: "paris",
    place: "France",
    country: "FR",
    timeZone: "Europe/Paris",
    cities: ["Paris"],
  },
  {
    id: "london",
    place: "United Kingdom",
    country: "GB",
    timeZone: "Europe/London",
    cities: ["London"],
  },
  {
    id: "sao-paulo",
    place: "Brazil",
    country: "BR",
    timeZone: "America/Sao_Paulo",
    cities: ["São Paulo", "Sao Paulo", "Rio de Janeiro"],
    excludeCities: ["Manaus", "Rio Branco", "Porto Velho"],
  },
  {
    id: "new-york",
    place: "New York",
    country: "US",
    timeZone: "America/New_York",
    states: ["NY"],
    cities: ["New York"],
  },
  {
    id: "california",
    place: "California",
    country: "US",
    timeZone: "America/Los_Angeles",
    states: ["CA"],
    cities: ["Los Angeles"],
  },
  {
    id: "hawaii",
    place: "Hawaii",
    country: "US",
    timeZone: "Pacific/Honolulu",
    states: ["HI"],
    cities: ["Honolulu"],
  },
  {
    id: "pago-pago",
    place: "Pago Pago, American Samoa",
    country: "AS",
    timeZone: "Pacific/Pago_Pago",
    cities: ["Pago Pago"],
  },
] as const;

export type NewYearStopId = (typeof NEW_YEAR_STOPS)[number]["id"];

type StopDef = (typeof NEW_YEAR_STOPS)[number];

const STOP_IDS = new Set<string>(NEW_YEAR_STOPS.map((stop) => stop.id));

const slugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use a story slug");

const stopIdSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use a stop id");

/**
 * Violence and force the heavy-news list does not already name in full.
 * "bomb" is omitted so a seed bomb can stay. "shot" alone is omitted so a photo credit can stay.
 */
const EXTRA_HARM =
  /\b(?:violence|violent|assault(?:ed|s)?|stab(?:bed|bing)|murder(?:ed|s)?|homicides?|tasers?|tasered|pepper[- ]spray|gunfire|gunshots?|gunmen|gunman|guns?|firearms?|shootings?|shots fired|opened fire|use of force|lethal force|excessive force)\b/i;

/** Tragedy at the center of the headline. A phone that "died" in the deck is not this phrase. */
const TITLE_TRAGEDY =
  /\b(?:killed|murdered|homicide|funeral|obituary|died|dies|death|deaths|dead|fatal|fatality|suicide|tragic|tragedy)\b/i;

/** A clear photo of people or a specific moment, from the alt text. */
const PEOPLE_MOMENT =
  /\b(?:people|person|child|children|kid|kids|boy|boys|girl|girls|student|students|teacher|teachers|family|families|volunteer|volunteers|crowd|neighbor|neighbors|neighbour|neighbours|man|woman|men|women|team|class|pupils|residents|workers|smile|smiling|celebrat\w*|portrait|group|hands)\b/i;

const editorSchema = z
  .object({
    exclude: z.array(slugSchema),
    order: z.array(stopIdSchema),
    pins: z.record(stopIdSchema, slugSchema),
  })
  .strict()
  .superRefine((config, ctx) => {
    const excludeDupes = new Set<string>();
    for (const slug of config.exclude) {
      if (excludeDupes.has(slug)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["exclude"], message: `Duplicate slug ${slug}` });
      }
      excludeDupes.add(slug);
    }
    const pinnedSlugs = new Set<string>();
    for (const [id, slug] of Object.entries(config.pins)) {
      if (!STOP_IDS.has(id)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["pins", id], message: `Unknown stop ${id}` });
      }
      if (pinnedSlugs.has(slug)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["pins", id], message: `${slug} is pinned on more than one stop` });
      }
      pinnedSlugs.add(slug);
      if (config.exclude.includes(slug)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["pins", id], message: `${slug} is pinned and excluded` });
      }
    }
    if (config.order.length) {
      const seen = new Set<string>();
      for (const id of config.order) {
        if (!STOP_IDS.has(id)) {
          ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["order"], message: `Unknown stop ${id}` });
        }
        if (seen.has(id)) {
          ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["order"], message: `Duplicate stop ${id}` });
        }
        seen.add(id);
      }
      for (const id of STOP_IDS) {
        if (!seen.has(id)) {
          ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["order"], message: `order is missing ${id}` });
        }
      }
    }
  });

export type NewYearEditorConfig = z.infer<typeof editorSchema>;

export type NewYearSource = {
  slug: string;
  title: string;
  dek: string;
  body?: string;
  date: string;
  country: string;
  state?: string;
  alsoStates?: string[];
  city?: string;
  place?: string;
  tags?: string[];
  draft?: boolean;
  kidFriendly?: boolean;
  kidSummary?: string;
  kidQuestions?: string[];
  featured?: boolean;
  top5?: number;
  worldPick?: boolean;
  image?: string;
  imageAlt?: string;
  imageCaption?: string;
  imageReuseReason?: string;
  sourceName?: string;
  correction?: string;
  shortTitle?: string;
  emphasis?: string;
};

export type NewYearStopView<T> = {
  id: string;
  place: string;
  detail?: string;
  country: string;
  timeZone: string;
  instant: string;
  offsetMinutes: number;
  mountain: string;
  utc: string;
  story?: T;
  pinned: boolean;
};

export type NewYearLiveGroup<T> = {
  code: string;
  name: string;
  stories: T[];
};

export type NewYearLive<T> = {
  open: boolean;
  note: string;
  groups: NewYearLiveGroup<T>[];
};

export type NewYearPage<T> = {
  year: number;
  /** Stops that have a story, in display order. */
  stops: NewYearStopView<T>[];
  /** Stops with no qualifying story. They stay off the page. */
  dropped: NewYearStopView<T>[];
  /** Display order, including dropped stops. */
  allStops: NewYearStopView<T>[];
  live: NewYearLive<T>;
  stories: T[];
  pinErrors: string[];
  latest?: string;
};

export function parseNewYearEditorConfig(value: unknown): NewYearEditorConfig {
  return editorSchema.parse(value);
}

export function loadNewYearEditorConfig(): NewYearEditorConfig {
  return parseNewYearEditorConfig(JSON.parse(fs.readFileSync(CONFIG_PATH, "utf8")));
}

/** Local clock minus UTC, in milliseconds, at this instant. */
export function timeZoneOffsetMs(timeZone: string, instant: Date): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(instant);
  const value = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? "";
  let hour = Number(value("hour"));
  if (hour === 24) hour = 0;
  const asUtc = Date.UTC(Number(value("year")), Number(value("month")) - 1, Number(value("day")), hour, Number(value("minute")), Number(value("second")));
  return asUtc - instant.getTime();
}

/**
 * The UTC instant when the wall clock in `timeZone` reads the given time.
 * A second pass covers a guess that landed on the other side of a DST change.
 */
export function zonedWallTimeToUtc(timeZone: string, year: number, month: number, day: number, hour: number, minute: number): Date {
  const guess = Date.UTC(year, month - 1, day, hour, minute, 0);
  const first = timeZoneOffsetMs(timeZone, new Date(guess));
  let instant = new Date(guess - first);
  const second = timeZoneOffsetMs(timeZone, instant);
  if (second !== first) instant = new Date(guess - second);
  return instant;
}

/** Local midnight on January 1 of `year` in `timeZone`. */
export function newYearInstant(timeZone: string, year = NEW_YEAR_YEAR): Date {
  return zonedWallTimeToUtc(timeZone, year, 1, 1, 0, 0);
}

export function formatUtcOffset(minutes: number): string {
  const sign = minutes < 0 ? "-" : "+";
  const abs = Math.abs(minutes);
  const hours = Math.floor(abs / 60);
  const mins = abs % 60;
  if (mins === 0) return `UTC${sign}${hours}`;
  return `UTC${sign}${hours}:${String(mins).padStart(2, "0")}`;
}

function dayPeriodLabel(value: string): string {
  const lower = value.toLowerCase().replace(/\./g, "").replace(/\s/g, "");
  if (lower === "am") return "a.m.";
  if (lower === "pm") return "p.m.";
  return value;
}

/** "Dec 31, 3:00 a.m. MT" */
export function formatNewYearClock(instant: Date, timeZone: string, suffix: string): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).formatToParts(instant);
  const value = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? "";
  return `${value("month")} ${value("day")}, ${value("hour")}:${value("minute")} ${dayPeriodLabel(value("dayPeriod"))} ${suffix}`;
}

export function newYearBlockReason(story: NewYearSource): string | undefined {
  if (story.draft) return "draft";
  if (CONFLICT.has(story.country)) return "conflict-zone";
  const heavy = heavyNewsReason(story);
  if (heavy) return heavy;
  const text = [story.title, story.dek, story.body, story.kidSummary, ...(story.kidQuestions ?? [])].filter(Boolean).join("\n");
  const harm = text.match(EXTRA_HARM);
  if (harm?.[0]) return harm[0];
  if (TITLE_TRAGEDY.test(story.title)) return story.title.match(TITLE_TRAGEDY)?.[0];
  return undefined;
}

export function hasPeopleMomentPhoto(story: Pick<NewYearSource, "imageAlt" | "imageCaption">): boolean {
  const alt = (story.imageAlt ?? "").trim();
  if (alt.length < 20) return false;
  if (/\billustrative\b/i.test(story.imageCaption ?? "")) return false;
  return PEOPLE_MOMENT.test(alt);
}

function filedStates(story: NewYearSource): Set<string> {
  return new Set([story.state, ...(story.alsoStates ?? [])].filter((code): code is string => Boolean(code)));
}

function matchesStop(story: NewYearSource, stop: StopDef): boolean {
  if (story.country !== stop.country) return false;
  const states = "states" in stop ? stop.states : undefined;
  if (states && states.length && !states.some((code) => filedStates(story).has(code))) return false;
  return true;
}

function cityMatches(story: NewYearSource, cities: readonly string[]): boolean {
  const city = (story.city ?? "").trim().toLowerCase();
  const place = (story.place ?? "").trim().toLowerCase();
  return cities.some((name) => {
    const needle = name.toLowerCase();
    return city === needle || place === needle;
  });
}

export function qualifiesForStop(story: NewYearSource, stopId: string): boolean {
  const stop = NEW_YEAR_STOPS.find((item) => item.id === stopId);
  if (!stop) return false;
  if (newYearBlockReason(story)) return false;
  return matchesStop(story, stop);
}

function storyScore(story: NewYearSource, stop: StopDef): number {
  let score = 0;
  if (story.date.startsWith("2026")) score += 80;
  else if (story.date.startsWith("2025")) score += 10;
  if (story.kidFriendly) score += 36;
  if (hasPeopleMomentPhoto(story)) score += 28;
  if (stop.cities.length && cityMatches(story, stop.cities)) score += 16;
  if ((story.imageAlt ?? "").trim().length >= 40) score += 8;
  if (story.image && !story.imageReuseReason) score += 12;
  if (/\billustrative\b/i.test(story.imageCaption ?? "")) score -= 24;
  if (story.featured) score += 10;
  if (story.worldPick) score += 6;
  const month = Number(story.date.slice(5, 7));
  const day = Number(story.date.slice(8, 10));
  if (month >= 1 && month <= 12 && day >= 1) score += Math.min(6, Math.floor(((month - 1) * 31 + day) / 62));
  return score;
}

function compareStories(stop: StopDef, a: NewYearSource, b: NewYearSource): number {
  const score = storyScore(b, stop) - storyScore(a, stop);
  if (score) return score;
  if (a.date !== b.date) return a.date < b.date ? 1 : -1;
  return a.slug.localeCompare(b.slug);
}

function byNewest(a: NewYearSource, b: NewYearSource): number {
  if (a.date !== b.date) return a.date < b.date ? 1 : -1;
  return a.slug.localeCompare(b.slug);
}

function clockFor(stop: StopDef): { instant: Date; offsetMinutes: number; mountain: string; utc: string } {
  const instant = newYearInstant(stop.timeZone);
  const offsetMinutes = Math.round(timeZoneOffsetMs(stop.timeZone, instant) / 60000);
  return {
    instant,
    offsetMinutes,
    mountain: formatNewYearClock(instant, DENVER, "MT"),
    utc: formatNewYearClock(instant, "UTC", "UTC"),
  };
}

function viewFor<T extends NewYearSource>(stop: StopDef, story: T | undefined, pinned: boolean): NewYearStopView<T> {
  const clock = clockFor(stop);
  return {
    id: stop.id,
    place: stop.place,
    detail: "detail" in stop ? stop.detail : undefined,
    country: stop.country,
    timeZone: stop.timeZone,
    instant: clock.instant.toISOString(),
    offsetMinutes: clock.offsetMinutes,
    mountain: clock.mountain,
    utc: clock.utc,
    story,
    pinned,
  };
}

function displayStops(config: NewYearEditorConfig): StopDef[] {
  if (!config.order.length) {
    return [...NEW_YEAR_STOPS].sort((a, b) => {
      const delta = newYearInstant(a.timeZone).getTime() - newYearInstant(b.timeZone).getTime();
      if (delta) return delta;
      return NEW_YEAR_STOPS.findIndex((stop) => stop.id === a.id) - NEW_YEAR_STOPS.findIndex((stop) => stop.id === b.id);
    });
  }
  const byId = new Map(NEW_YEAR_STOPS.map((stop) => [stop.id, stop]));
  return config.order.map((id) => byId.get(id as NewYearStopId)).filter((stop): stop is StopDef => Boolean(stop));
}

function candidatePool<T extends NewYearSource>(stop: StopDef, available: readonly T[]): T[] {
  const matching = available.filter((story) => !newYearBlockReason(story) && matchesStop(story, stop));
  const excluded = "excludeCities" in stop ? stop.excludeCities : undefined;
  if (!excluded?.length) return matching;
  const kept = matching.filter((story) => !cityMatches(story, excluded));
  return kept.length ? kept : matching;
}

export function buildNewYearLive<T extends NewYearSource>(stories: readonly T[], now: Date, used: ReadonlySet<string> = new Set()): NewYearLive<T> {
  const denver = calendarDay(DENVER, now);
  const open = denver >= "2027-01-01";
  if (!open) return { open: false, note: NEW_YEAR_LIVE_NOTE, groups: [] };
  const picked = stories
    .filter((story) => !used.has(story.slug) && !story.draft && !newYearBlockReason(story) && (NEW_YEAR_LIVE_DATES as readonly string[]).includes(story.date))
    .sort(byNewest);
  const groups: NewYearLiveGroup<T>[] = [];
  for (const story of picked) {
    const existing = groups.find((group) => group.code === story.country);
    if (existing) existing.stories.push(story);
    else {
      const info = getCountry(story.country);
      groups.push({ code: story.country, name: info?.name ?? story.country, stories: [story] });
    }
  }
  return {
    open: true,
    note: groups.length ? "" : NEW_YEAR_LIVE_EMPTY,
    groups,
  };
}

export function buildNewYear<T extends NewYearSource>(stories: readonly T[], config: NewYearEditorConfig, now = new Date()): NewYearPage<T> {
  const pinErrors: string[] = [];
  const published = stories.filter((story) => !story.draft);
  const bySlug = new Map(published.map((story) => [story.slug, story]));
  for (const slug of config.exclude) {
    if (!bySlug.has(slug)) pinErrors.push(`exclude: ${slug} is not a published story.`);
  }
  const excluded = new Set(config.exclude);
  const used = new Set<string>();
  const allStops: NewYearStopView<T>[] = [];

  for (const stop of displayStops(config)) {
    const pin = config.pins[stop.id];
    if (pin) {
      if (excluded.has(pin)) {
        pinErrors.push(`${stop.id}: pinned slug ${pin} is on the exclude list.`);
        allStops.push(viewFor<T>(stop, undefined, false));
        continue;
      }
      const story = bySlug.get(pin);
      if (!story) {
        pinErrors.push(`${stop.id}: pinned slug ${pin} is not a published story.`);
        allStops.push(viewFor<T>(stop, undefined, false));
        continue;
      }
      const blocked = newYearBlockReason(story);
      if (blocked) {
        pinErrors.push(`${stop.id}: pinned slug ${pin} is excluded by the content filter (${blocked}).`);
        allStops.push(viewFor<T>(stop, undefined, false));
        continue;
      }
      if (!matchesStop(story, stop)) {
        pinErrors.push(`${stop.id}: pinned slug ${pin} does not belong to this stop.`);
        allStops.push(viewFor<T>(stop, undefined, false));
        continue;
      }
      if (used.has(pin)) {
        pinErrors.push(`${stop.id}: pinned slug ${pin} is already used on another stop.`);
        allStops.push(viewFor<T>(stop, undefined, false));
        continue;
      }
      used.add(pin);
      allStops.push(viewFor(stop, story, true));
      continue;
    }
    const pool = candidatePool(stop, published.filter((story) => !used.has(story.slug) && !excluded.has(story.slug)));
    pool.sort((a, b) => compareStories(stop, a, b));
    const story = pool[0];
    if (story) used.add(story.slug);
    allStops.push(viewFor(stop, story, false));
  }

  const live = buildNewYearLive(published, now, used);
  for (const group of live.groups) {
    for (const story of group.stories) used.add(story.slug);
  }
  const stops = allStops.filter((stop) => stop.story);
  const dropped = allStops.filter((stop) => !stop.story);
  const listed = [
    ...stops.flatMap((stop) => (stop.story ? [stop.story] : [])),
    ...live.groups.flatMap((group) => group.stories),
  ];
  const latest = listed.map((story) => story.date).sort().at(-1);
  return {
    year: NEW_YEAR_YEAR,
    stops,
    dropped,
    allStops,
    live,
    stories: listed,
    pinErrors,
    latest,
  };
}

let cache: NewYearPage<Story> | null = null;

export function getNewYear(): NewYearPage<Story> {
  if (process.env.NODE_ENV === "production" && cache) return cache;
  const page = buildNewYear(getPublishedStories(), loadNewYearEditorConfig());
  if (page.pinErrors.length) {
    throw new Error(`New Year ${NEW_YEAR_YEAR} config:\n- ${page.pinErrors.join("\n- ")}`);
  }
  cache = page;
  return page;
}

export function newYearIntro(page: Pick<NewYearPage<NewYearSource>, "allStops" | "dropped">): string {
  const first = [...page.allStops].sort((a, b) => Date.parse(a.instant) - Date.parse(b.instant))[0];
  const lead = first
    ? `The new year arrives first at ${first.place}${first.detail ? ` (${first.detail})` : ""}, ${formatUtcOffset(first.offsetMinutes)}. That midnight is ${first.mountain} (${first.utc}).`
    : "The timeline follows local midnight west around the world.";
  const gap = page.dropped.length
    ? ` The archive does not yet have a story for ${page.dropped.map((stop) => stop.place).join(" or ")}, so ${page.dropped.length === 1 ? "that stop is" : "those stops are"} left off.`
    : "";
  return `${lead} From there the page follows midnight west. Each time is computed from that place's time zone, and each story was already in the archive.${gap}`;
}

export function formatNewYearGapReport(page: Pick<NewYearPage<NewYearSource>, "year" | "allStops" | "dropped">): string {
  const lines = [
    `New Year ${page.year}: ${NEW_YEAR_TITLE}`,
    ...page.allStops.map((stop) => {
      const when = `${stop.mountain} / ${stop.utc} / ${formatUtcOffset(stop.offsetMinutes)}`;
      if (!stop.story) return `${stop.place} — ${when} — no candidate`;
      const pinned = stop.pinned ? " pinned" : "";
      return `${stop.place} — ${when} — ${stop.story.slug}${pinned} — ${stop.story.title}`;
    }),
  ];
  lines.push(
    page.dropped.length
      ? `Dropped stops: ${page.dropped.map((stop) => stop.place).join("; ")}`
      : "Dropped stops: none",
  );
  return lines.join("\n");
}

export function newYearJsonLd(page: NewYearPage<Pick<Story, "slug" | "title" | "date">>) {
  const url = absoluteUrl(NEW_YEAR_PATH);
  const listed = page.stories.slice(0, 40);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["Article", "CollectionPage"],
        "@id": `${url}#article`,
        headline: NEW_YEAR_TITLE,
        name: NEW_YEAR_TITLE,
        description: NEW_YEAR_DESCRIPTION,
        url,
        mainEntityOfPage: url,
        inLanguage: "en-US",
        isAccessibleForFree: true,
        isPartOf: { "@id": `${siteConfig.url}/#website` },
        publisher: { "@id": `${siteConfig.url}/#organization` },
        author: {
          "@type": "Organization",
          name: siteConfig.editor.name,
          url: absoluteUrl("/about#masthead"),
        },
        ...(page.latest ? { datePublished: publishedIso(page.latest), dateModified: publishedIso(page.latest) } : {}),
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: page.stories.length,
          itemListElement: listed.map((story, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: story.title,
            url: absoluteUrl(`/story/${story.slug}`),
          })),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Today", item: absoluteUrl("/") },
          { "@type": "ListItem", position: 2, name: "World", item: absoluteUrl("/world") },
          { "@type": "ListItem", position: 3, name: NEW_YEAR_TITLE, item: url },
        ],
      },
    ],
  };
}
