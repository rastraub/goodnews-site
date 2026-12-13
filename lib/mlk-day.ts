/**
 * MLK Day of Service hub at /mlk-day/2027.
 * /mlk-day redirects to the edition for the upcoming holiday, or the latest
 * edition that exists when the next year is not published yet.
 *
 * State cards are 2026 archive stories about volunteering and neighborly
 * service, one per state. Editor pins and excludes live in
 * data/mlk-day-2027-pins.json. A pin cannot put back a story the content
 * filter rejected. See ADDING_STORIES.md.
 *
 * VolunteerMatch is not linked. Its site did not answer a request. The
 * finders that did answer are listed in SERVICE_FINDERS.
 */
import fs from "fs";
import path from "path";
import { z } from "zod";
import { currentHelp } from "./follow-ups";
import { dateInRange, MLK_BANNER_WINDOW } from "./homepage-banner";
import { getKidStories } from "./kids";
import { heavyNewsReason } from "./news-break";
import { listingJsonLd } from "./seo";
import { pickStateStories, type StateHubSlot } from "./state-story-hub";
import { getPublishedStories, type Story } from "./stories";
import { getStateByCode, stateName } from "./states";
import { mountainDay } from "./weeks";
import { formatLongDate } from "./format";

export const MLK_DAY_PATH = "/mlk-day";

export const MLK_CALENDAR_SLUG = "mlk-day";

/** Classroom shelf size. Pins past this fail the build so the section stays one short list. */
export const MLK_KIDS_MIN = 6;
export const MLK_KIDS_MAX = 8;

export const MLK_EDITIONS = [
  {
    year: 2027,
    date: "2027-01-18",
    archiveYear: 2026,
    pinsFile: "mlk-day-2027-pins.json",
  },
] as const;

export type MlkEdition = (typeof MLK_EDITIONS)[number];

const SERVICE_TAGS = [
  "volunteers",
  "cleanups",
  "food-banks",
  "food-rescue",
  "community-meals",
  "school-lunch",
  "community-garden",
  "home-repairs",
  "neighbors",
] as const;

const TAG_POINTS: Record<string, number> = {
  volunteers: 24,
  cleanups: 16,
  "food-banks": 14,
  "food-rescue": 14,
  "community-meals": 14,
  "school-lunch": 12,
  "community-garden": 8,
  "home-repairs": 8,
  neighbors: 10,
};

const LEAD_POINTS: { pattern: RegExp; points: number }[] = [
  { pattern: /\bday of service\b/i, points: 20 },
  { pattern: /\bservice projects?\b/i, points: 18 },
  { pattern: /\b(?:mentors?|mentoring|mentored)\b/i, points: 16 },
  { pattern: /\bvolunteers?\b|\bvolunteering\b/i, points: 12 },
  { pattern: /\bfood drives?\b/i, points: 12 },
  { pattern: /\bclean-?ups?\b|\bcleaned up\b|\bcleaning up\b/i, points: 10 },
  { pattern: /\b(?:neighbou?rs helping|helped (?:a |their |the )?neighbou?r|helping (?:a |their |the )?neighbou?r)\b/i, points: 10 },
];

/** Title and deck only. A passing mention in the body does not qualify a story. */
const SERVICE_LEAD =
  /\b(?:volunteers?|volunteering|service projects?|day of service|clean-?ups?|cleaned up|cleaning up|food drives?|mentors?|mentoring|mentored|neighbou?rs helping|helped (?:a |their |the )?neighbou?r|helping (?:a |their |the )?neighbou?r)\b/i;

const slugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use a story slug");

const editorSchema = z
  .object({
    exclude: z.array(slugSchema),
    states: z.record(z.string().regex(/^[A-Z]{2}$/, "Use a two-letter USPS code"), slugSchema),
    kids: z.array(slugSchema),
  })
  .strict()
  .superRefine((data, ctx) => {
    const seenExclude = new Set<string>();
    for (const slug of data.exclude) {
      if (seenExclude.has(slug)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["exclude"], message: `Duplicate slug ${slug}` });
      }
      seenExclude.add(slug);
    }
    const seenKids = new Set<string>();
    for (const slug of data.kids) {
      if (seenKids.has(slug)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["kids"], message: `Duplicate slug ${slug}` });
      }
      seenKids.add(slug);
      if (seenExclude.has(slug)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["kids"], message: `${slug} is also on the exclude list` });
      }
    }
    for (const [code, slug] of Object.entries(data.states)) {
      if (seenExclude.has(slug)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["states", code],
          message: `${slug} is also on the exclude list`,
        });
      }
    }
    if (data.kids.length > MLK_KIDS_MAX) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["kids"],
        message: `Pin at most ${MLK_KIDS_MAX} classroom stories`,
      });
    }
  });

export type MlkEditorConfig = z.infer<typeof editorSchema>;

export type MlkPinnedStory = { story: Story; pinned: boolean };

export type MlkDayHub = {
  year: number;
  date: string;
  archiveYear: number;
  slots: StateHubSlot<Story>[];
  covered: StateHubSlot<Story>[];
  gaps: StateHubSlot<Story>[];
  kids: MlkPinnedStory[];
  pinErrors: string[];
  stories: Story[];
  latest?: string;
};

/**
 * Plain links to free project finders that answered a request.
 * No embeds. VolunteerMatch is omitted because volunteermatch.org did not answer.
 */
export const SERVICE_FINDERS: {
  id: string;
  label: string;
  href: string;
  note: string;
}[] = [
  {
    id: "americorps",
    label: "AmeriCorps MLK Day of Service",
    href: "https://www.americorps.gov/serve/volunteer/mlk-day",
    note: "The federal page for the national day of service, including how a group registers a project.",
  },
  {
    id: "justserve",
    label: "JustServe",
    href: "https://www.justserve.org/",
    note: "A free search for local volunteer projects.",
  },
  {
    id: "points-of-light",
    label: "Points of Light",
    href: "https://www.pointsoflight.org/volunteer/",
    note: "A free search for volunteer opportunities.",
  },
  {
    id: "united-way",
    label: "Your local United Way",
    href: "https://www.unitedway.org/find-your-united-way",
    note: "Find the United Way that serves your area. The lookup stays on unitedway.org.",
  },
];

/** The third Monday of January, as YYYY-MM-DD. Martin Luther King Jr. Day uses that rule. */
export function thirdMondayOfJanuary(year: number): string {
  const first = new Date(Date.UTC(year, 0, 1)).getUTCDay();
  const day = 1 + ((1 - first + 7) % 7) + 14;
  return `${year}-01-${String(day).padStart(2, "0")}`;
}

for (const edition of MLK_EDITIONS) {
  const computed = thirdMondayOfJanuary(edition.year);
  if (edition.date !== computed) {
    throw new Error(`MLK Day ${edition.year} falls on ${computed}, not ${edition.date}.`);
  }
}

export function isMlkEdition(year: number): year is MlkEdition["year"] {
  return MLK_EDITIONS.some((edition) => edition.year === year);
}

export function mlkEdition(year: number): MlkEdition | undefined {
  return MLK_EDITIONS.find((edition) => edition.year === year);
}

export function mlkDayPath(year: number): string {
  return `${MLK_DAY_PATH}/${year}`;
}

/**
 * Year of the MLK Day still ahead, including the holiday itself.
 * After that Monday, the year rolls forward. If that edition is not in the
 * repo yet, stay on the latest published edition so /mlk-day still opens a page.
 */
export function currentMlkYear(day = mountainDay()): number {
  const year = Number(day.slice(0, 4));
  const fallback = MLK_EDITIONS[MLK_EDITIONS.length - 1]?.year ?? 2027;
  if (!Number.isInteger(year) || year < 1970) return fallback;
  const upcoming = day <= thirdMondayOfJanuary(year) ? year : year + 1;
  if (isMlkEdition(upcoming)) return upcoming;
  const earlier = MLK_EDITIONS.filter((edition) => edition.year <= upcoming);
  return earlier.at(-1)?.year ?? MLK_EDITIONS[0].year;
}

export function currentMlkPath(day = mountainDay()): string {
  return mlkDayPath(currentMlkYear(day));
}

export function mlkDayTitle(year: number): string {
  return `MLK Day of Service ${year}: A Day On, Not a Day Off`;
}

export function mlkDayDateLabel(iso: string): string {
  const weekday = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    timeZone: "UTC",
  }).format(new Date(`${iso}T12:00:00Z`));
  return `${weekday}, ${formatLongDate(iso)}`;
}

export function mlkDayDescription(edition: MlkEdition): string {
  return `${mlkDayDateLabel(edition.date)} is Martin Luther King Jr. Day, a national day of service. Verified ${edition.archiveYear} stories of volunteering and neighbors helping, one for each state the archive can match, plus a one-page plan for schools and families.`;
}

export const MLK_DAY_TITLE = mlkDayTitle(MLK_EDITIONS[0].year);
export const MLK_DAY_DESCRIPTION = mlkDayDescription(MLK_EDITIONS[0]);

/** January 4 through January 18, 2027, America/Denver. The page itself stays up. */
export function mlkDayInSeason(day = mountainDay()): boolean {
  return dateInRange(day, MLK_BANNER_WINDOW.start, MLK_BANNER_WINDOW.end);
}

export function isServiceStory(story: { tags: readonly string[]; title: string; dek: string }): boolean {
  if (SERVICE_TAGS.some((tag) => story.tags.includes(tag))) return true;
  return SERVICE_LEAD.test(`${story.title}\n${story.dek}`);
}

export function serviceQuality(story: {
  tags: readonly string[];
  title: string;
  dek: string;
  kidFriendly?: boolean;
  howToHelp?: readonly { kind: string }[];
}): number {
  let score = 0;
  for (const tag of story.tags) score += TAG_POINTS[tag] ?? 0;
  const lead = `${story.title}\n${story.dek}`;
  for (const rule of LEAD_POINTS) {
    if (rule.pattern.test(lead)) score += rule.points;
  }
  if (story.kidFriendly) score += 2;
  if (story.howToHelp?.some((item) => item.kind === "volunteer")) score += 4;
  return score;
}

export function storyQualifies(story: Story, config: MlkEditorConfig, archiveYear: number): boolean {
  if (story.draft || story.country !== "US") return false;
  if (!story.date.startsWith(`${archiveYear}-`)) return false;
  if (config.exclude.includes(story.slug)) return false;
  if (heavyNewsReason(story)) return false;
  return isServiceStory(story);
}

export function emptyMlkEditorConfig(): MlkEditorConfig {
  return { exclude: [], states: {}, kids: [] };
}

export function parseMlkEditorConfig(value: unknown): MlkEditorConfig {
  const result = editorSchema.safeParse(value);
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join(".") || "(root)"}: ${issue.message}`)
      .join("; ");
    throw new Error(`MLK Day pins: ${details}`);
  }
  return result.data;
}

export function mlkPinsPath(edition: MlkEdition): string {
  return path.join(process.cwd(), "data", edition.pinsFile);
}

export function loadMlkEditorConfig(edition: MlkEdition): MlkEditorConfig {
  const raw = fs.readFileSync(mlkPinsPath(edition), "utf8");
  return parseMlkEditorConfig(JSON.parse(raw));
}

function byService(a: Story, b: Story): number {
  const quality = serviceQuality(b) - serviceQuality(a);
  if (quality) return quality;
  if (a.date !== b.date) return a.date < b.date ? 1 : -1;
  const featured = Number(Boolean(b.featured)) - Number(Boolean(a.featured));
  if (featured) return featured;
  return a.slug.localeCompare(b.slug);
}

function compareService(code: string, a: Story, b: Story): number {
  const home = Number(b.state === code) - Number(a.state === code);
  if (home) return home;
  return byService(a, b);
}

function kidSafe(story: Story): boolean {
  return getKidStories([story]).length === 1;
}

export function buildMlkDayHub(stories: Story[], config: MlkEditorConfig, edition: MlkEdition): MlkDayHub {
  const pinErrors: string[] = [];
  const published = stories.filter((story) => !story.draft);
  const bySlug = new Map(published.map((story) => [story.slug, story]));
  const qualifies = (story: Story) => storyQualifies(story, config, edition.archiveYear);

  for (const slug of config.exclude) {
    if (!bySlug.has(slug)) pinErrors.push(`exclude: ${slug} is not a published story.`);
  }

  const statePins = { ...config.states };
  for (const [code, slug] of Object.entries(config.states)) {
    const story = bySlug.get(slug);
    if (!story) continue;
    if (config.exclude.includes(slug)) {
      pinErrors.push(`${code}: pinned slug ${slug} is on the exclude list.`);
      delete statePins[code];
      continue;
    }
    const blocked = heavyNewsReason(story);
    if (blocked) {
      pinErrors.push(`${code}: pinned slug ${slug} is excluded by the content filter (${blocked}).`);
      delete statePins[code];
      continue;
    }
    if (!story.date.startsWith(`${edition.archiveYear}-`)) {
      pinErrors.push(`${code}: pinned slug ${slug} is not a ${edition.archiveYear} story.`);
      delete statePins[code];
    }
  }

  const statePick = pickStateStories({
    stories,
    pins: statePins,
    qualifies,
    quality: serviceQuality,
    compare: compareService,
  });
  pinErrors.push(...statePick.pinErrors);

  const kids: MlkPinnedStory[] = [];
  const kidSeen = new Set<string>();
  for (const slug of config.kids) {
    const story = bySlug.get(slug);
    if (!story) {
      pinErrors.push(`kids: pinned slug ${slug} is not a published story.`);
      continue;
    }
    if (config.exclude.includes(slug)) {
      pinErrors.push(`kids: pinned slug ${slug} is on the exclude list.`);
      continue;
    }
    const blocked = heavyNewsReason(story);
    if (blocked) {
      pinErrors.push(`kids: pinned slug ${slug} is excluded by the content filter (${blocked}).`);
      continue;
    }
    if (!qualifies(story)) {
      pinErrors.push(`kids: pinned slug ${slug} does not qualify for this hub.`);
      continue;
    }
    if (!kidSafe(story)) {
      pinErrors.push(`kids: pinned slug ${slug} is not marked kid-friendly.`);
      continue;
    }
    kids.push({ story, pinned: true });
    kidSeen.add(story.slug);
  }

  const kidAuto = published
    .filter((story) => qualifies(story) && kidSafe(story) && !kidSeen.has(story.slug))
    .sort(byService);
  const usedStates = new Set(kids.map((item) => item.story.state).filter((code): code is string => Boolean(code)));
  const diverse: Story[] = [];
  const rest: Story[] = [];
  for (const story of kidAuto) {
    if (story.state && !usedStates.has(story.state)) {
      diverse.push(story);
      usedStates.add(story.state);
    } else {
      rest.push(story);
    }
  }
  for (const story of [...diverse, ...rest]) {
    if (kids.length >= MLK_KIDS_MAX) break;
    kids.push({ story, pinned: false });
  }

  const covered = statePick.slots.filter((slot) => slot.story);
  const gaps = statePick.slots.filter((slot) => !slot.story);
  const listed = mlkListedStories({ covered, kids });
  const latest = listed.map((story) => story.date).sort().at(-1);

  return {
    year: edition.year,
    date: edition.date,
    archiveYear: edition.archiveYear,
    slots: statePick.slots,
    covered,
    gaps,
    kids,
    pinErrors,
    stories: listed,
    latest,
  };
}

export function mlkListedStories(hub: Pick<MlkDayHub, "covered" | "kids">): Story[] {
  const seen = new Set<string>();
  const listed: Story[] = [];
  function add(story?: Story) {
    if (!story || seen.has(story.slug)) return;
    seen.add(story.slug);
    listed.push(story);
  }
  for (const slot of hub.covered) add(slot.story);
  for (const item of hub.kids) add(item.story);
  return listed;
}

const cache = new Map<number, MlkDayHub>();

export function getMlkDayHub(year: number = currentMlkYear()): MlkDayHub {
  const edition = mlkEdition(year);
  if (!edition) throw new Error(`No MLK Day edition for ${year}.`);
  const cached = cache.get(year);
  if (process.env.NODE_ENV === "production" && cached) return cached;
  const hub = buildMlkDayHub(getPublishedStories(), loadMlkEditorConfig(edition), edition);
  if (hub.pinErrors.length) {
    throw new Error(`MLK Day pins:\n- ${hub.pinErrors.join("\n- ")}`);
  }
  cache.set(year, hub);
  return hub;
}

export function mlkDayJsonLd(hub: MlkDayHub) {
  const edition = mlkEdition(hub.year);
  const path = mlkDayPath(hub.year);
  return listingJsonLd({
    name: mlkDayTitle(hub.year),
    description: edition ? mlkDayDescription(edition) : MLK_DAY_DESCRIPTION,
    path,
    crumbs: [
      { name: "Today", path: "/" },
      { name: "MLK Day of Service", path },
    ],
    stories: hub.stories,
  });
}

/** Where the story was filed, when the card is standing in for another state. */
export function mlkCrossFileNote(slotCode: string, story: Story): string | undefined {
  if (!story.state || story.state === slotCode) return undefined;
  const home = stateName(story.state);
  const slot = getStateByCode(slotCode)?.name ?? slotCode;
  return `Reported in ${home}. Also names ${slot}.`;
}

export function mlkHelpAvailable(story: Story): boolean {
  return currentHelp(story).links.length > 0;
}
