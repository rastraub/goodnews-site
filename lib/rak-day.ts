/**
 * Random Acts of Kindness Day hub at /kindness/2027.
 * /kindness redirects to the edition for the upcoming day, or the latest
 * edition in the repo when the next year is not published yet.
 *
 * State cards are everyday kindness stories already in the archive, one per
 * state. The picker prefers a story in which a kid, a neighbor, or a stranger
 * did something small enough to copy. Editor pins and excludes live in
 * data/rak-day-2027-pins.json. A pin cannot put back a story the content
 * filter rejected. See ADDING_STORIES.md.
 *
 * Dates below were read from the Random Acts of Kindness Foundation's public
 * site (the footer on randomactsofkindness.org): RAK Week Feb. 14-20, 2027
 * and RAK Day Feb. 17, 2027. This site is not part of that foundation.
 */
import fs from "fs";
import path from "path";
import { z } from "zod";
import { dateInRange, RAK_BANNER_WINDOW } from "./homepage-banner";
import { getKidStories } from "./kids";
import { listingJsonLd } from "./seo";
import { pickStateStories, type StateHubSlot } from "./state-story-hub";
import { getPublishedStories, type Story } from "./stories";
import { getStateByCode, stateName } from "./states";
import { addDays, mountainDay } from "./weeks";
import { formatLongDate } from "./format";
import {
  kindnessBlockReason,
  kindnessQuality,
  kindnessThemes,
  type KindnessSource,
} from "./world-kindness-day";
import { siteConfig } from "@/site.config";

export const RAK_DAY_PATH = "/kindness";

export const RAK_CALENDAR_SLUG = "random-acts-of-kindness-day";

export const RAK_WEEK_CALENDAR_SLUG = "random-acts-of-kindness-week";

/** The foundation's public pages. Linked as outside resources. */
export const RAK_FOUNDATION_HOME = "https://www.randomactsofkindness.org/";

export const RAK_WEEK_URL = "https://www.randomactsofkindness.org/rak-week";

export const RAK_DAY_URL = "https://www.randomactsofkindness.org/rak-day";

/** Classroom shelf size. Pins past this fail the build so the section stays one short list. */
export const RAK_KIDS_MIN = 6;
export const RAK_KIDS_MAX = 8;

export const RAK_EDITIONS = [
  {
    year: 2027,
    date: "2027-02-17",
    weekStart: "2027-02-14",
    weekEnd: "2027-02-20",
    pinsFile: "rak-day-2027-pins.json",
  },
] as const;

export type RakEdition = (typeof RAK_EDITIONS)[number];

/**
 * A thing a person handed over or made. "Gave" alone is too broad: a program
 * that "gives training" is not a random act.
 */
const COPYABLE =
  /\b(?:thank-?yous?|handwritten notes?|flowers?|dahlias?|coats?|scarves?|hats?|socks?|gloves?|lunches?|snacks?|groceries|meals?|dinners?|muffins?|books?|litter|cookies|letters?|backpacks?|toys?|blankets?|pajamas?|haircuts?|costumes?|shoes)\b/i;

/** An invitation a classmate can copy without spending money. */
const INCLUDE = /\basked (?:him|her|them|a (?:boy|girl|classmate)) to (?:play|sit)\b/i;

const GIVING =
  /\b(?:donat\w*|collected|collecting|delivered|packed|handed|handing|shared|pay it forward)\b/i;

const ORDINARY =
  /\b(?:strangers?|neighbou?rs?|kids?|children|child|students?|classmates?|graders?|teens?|teen)\b/i;

/**
 * Extraordinary, official, or unsafe-to-copy events. A passing kindness tag
 * does not make a rescue, a surgery, or an adoption ceremony a random act.
 */
const NOT_EVERYDAY =
  /\b(?:adopt(?:ed|ion|s)?|forever families|kidney|surgery|cpr|runaway|flood|rescued|rescue|million|unicef|officer|deputy|sheriff|police|firefighter|paramedic|hospital|arrest|crash|drowning|overdose|time capsule|reunites|mural|radiothon|defibrillator)\b|\$\d/i;

const PEOPLE_TAGS = ["kindness", "neighbors", "kids", "students"] as const;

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
    if (data.kids.length > RAK_KIDS_MAX) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["kids"],
        message: `Pin at most ${RAK_KIDS_MAX} classroom stories`,
      });
    }
  });

export type RakEditorConfig = z.infer<typeof editorSchema>;

export type RakPinnedStory = { story: Story; pinned: boolean };

export type RakChallengeDay = {
  date: string;
  weekday: string;
  title: string;
  action: string;
  slug: string;
  story?: Story;
};

export type RakDayHub = {
  year: number;
  date: string;
  weekStart: string;
  weekEnd: string;
  slots: StateHubSlot<Story>[];
  covered: StateHubSlot<Story>[];
  gaps: StateHubSlot<Story>[];
  kids: RakPinnedStory[];
  days: RakChallengeDay[];
  pinErrors: string[];
  stories: Story[];
  latest?: string;
};

/**
 * One free, safe prompt for each day of RAK Week. The wording is ours.
 * The story is the archive report that suggested the prompt. Do not add a
 * fact, a quote, or a number that is not already in that story.
 */
export const RAK_CHALLENGE: { offset: number; title: string; action: string; slug: string }[] = [
  {
    offset: 0,
    title: "Write a short note",
    action: "Write two or three kind sentences to someone you already know, such as a classmate, a relative, or a neighbor your family knows.",
    slug: "manchester-dahlias",
  },
  {
    offset: 1,
    title: "Pass one thing on",
    action: "If you have two of something small you can share, keep one and give one to someone you know. A drawing or a snack you already have is enough. Do not buy anything.",
    slug: "bangor-petal-it-forward",
  },
  {
    offset: 2,
    title: "Invite someone in",
    action: "If a classmate is sitting alone, ask if they want to sit or play with you. They can say no. That answer is fine.",
    slug: "milford-teens-autism-kindness",
  },
  {
    offset: 3,
    title: "Thank someone who helps",
    action: "Thank one person who helps your day. Name one specific thing they do. If you are a child, say it at school or at home while a grown-up you know is with you.",
    slug: "lisbon-harvest-thank-yous",
  },
  {
    offset: 4,
    title: "Share food you already have",
    action: "With a grown-up, set aside one pantry item your family can spare for a food drive that is already running. If there is no drive, share a snack you already packed. A no is a fine answer.",
    slug: "chandler-thanksgiving-boxes",
  },
  {
    offset: 5,
    title: "Pass on one warm thing",
    action: "Find one clean hat, pair of socks, or pair of gloves you have outgrown. With a grown-up, add it to a collection your school or congregation is already running.",
    slug: "adams-township-donation-drive",
  },
  {
    offset: 6,
    title: "Help at home",
    action: "Do one helpful job at home, or help a grown-up you live with make a snack to share in your own home. Stay home.",
    slug: "wilmington-dottie-muffins",
  },
];

for (const edition of RAK_EDITIONS) {
  if (edition.date !== `${edition.year}-02-17`) {
    throw new Error(`Random Acts of Kindness Day is February 17. ${edition.year} is set to ${edition.date}.`);
  }
  if (edition.weekStart !== `${edition.year}-02-14` || edition.weekEnd !== `${edition.year}-02-20`) {
    throw new Error(`Random Acts of Kindness Week ${edition.year} should be February 14 through February 20.`);
  }
  if (addDays(edition.weekStart, 6) !== edition.weekEnd) {
    throw new Error(`RAK Week ${edition.year} is not seven days.`);
  }
  if (edition.date < edition.weekStart || edition.date > edition.weekEnd) {
    throw new Error(`RAK Day ${edition.year} falls outside RAK Week.`);
  }
}

if (RAK_CHALLENGE.length !== 7) {
  throw new Error("The kindness challenge needs one prompt for each day of the week.");
}

const challengeOffsets = new Set<number>();
const challengeSlugs = new Set<string>();
for (const day of RAK_CHALLENGE) {
  if (day.offset < 0 || day.offset > 6 || challengeOffsets.has(day.offset)) {
    throw new Error(`Challenge offset ${day.offset} is not one unique day of the week.`);
  }
  challengeOffsets.add(day.offset);
  if (challengeSlugs.has(day.slug)) throw new Error(`Challenge story ${day.slug} is used twice.`);
  challengeSlugs.add(day.slug);
  if (day.action.length < 40 || day.action.length > 280) {
    throw new Error(`Challenge prompt “${day.title}” should stay one or two sentences.`);
  }
}

export function isRakEdition(year: number): year is RakEdition["year"] {
  return RAK_EDITIONS.some((edition) => edition.year === year);
}

export function rakEdition(year: number): RakEdition | undefined {
  return RAK_EDITIONS.find((edition) => edition.year === year);
}

export function rakDayPath(year: number): string {
  return `${RAK_DAY_PATH}/${year}`;
}

export function rakWeekday(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    timeZone: "UTC",
  }).format(new Date(`${iso}T12:00:00Z`));
}

/**
 * Year of the Random Acts of Kindness Day still ahead, including the day itself.
 * After February 17, the year rolls forward. If that edition is not in the
 * repo yet, stay on the latest published edition.
 */
export function currentRakYear(day = mountainDay()): number {
  const year = Number(day.slice(0, 4));
  const fallback = RAK_EDITIONS[RAK_EDITIONS.length - 1]?.year ?? 2027;
  if (!Number.isInteger(year) || year < 1970) return fallback;
  const upcoming = day <= `${year}-02-17` ? year : year + 1;
  if (isRakEdition(upcoming)) return upcoming;
  const earlier = RAK_EDITIONS.filter((edition) => edition.year <= upcoming);
  return earlier.at(-1)?.year ?? RAK_EDITIONS[0].year;
}

export function currentRakPath(day = mountainDay()): string {
  return rakDayPath(currentRakYear(day));
}

export function rakDayTitle(year: number): string {
  return `Random Acts of Kindness Day ${year}`;
}

export function rakDayDateLabel(iso: string): string {
  return `${rakWeekday(iso)}, ${formatLongDate(iso)}`;
}

export function rakDayDescription(edition: RakEdition): string {
  return `${rakDayDateLabel(edition.date)} is Random Acts of Kindness Day. Random Acts of Kindness Week is ${formatLongDate(edition.weekStart)} through ${formatLongDate(edition.weekEnd)}. Verified everyday-kindness stories from the archive, one for each state the archive can match, plus a free 7-day challenge.`;
}

export function rakShareLine(year: number): string {
  const edition = rakEdition(year);
  const when = edition ? rakDayDateLabel(edition.date) : "February 17";
  return `Random Acts of Kindness Day is ${when}. Verified stories of everyday kindness, plus a free 7-day challenge for families and classrooms. ${siteConfig.url}${rakDayPath(year)}`;
}

export const RAK_DAY_TITLE = rakDayTitle(RAK_EDITIONS[0].year);
export const RAK_DAY_DESCRIPTION = rakDayDescription(RAK_EDITIONS[0]);

/** February 8 through February 21, 2027, America/Denver. The page itself stays up. */
export function rakDayInSeason(day = mountainDay()): boolean {
  return dateInRange(day, RAK_BANNER_WINDOW.start, RAK_BANNER_WINDOW.end);
}

function leadOf(story: Pick<KindnessSource, "title" | "dek">): string {
  return `${story.title}\n${story.dek}`;
}

function hasPeopleTag(story: { tags: readonly string[] }): boolean {
  return PEOPLE_TAGS.some((tag) => story.tags.includes(tag));
}

/** A published United States story about an everyday kindness a person did. */
export function isEverydayKindness(story: KindnessSource): boolean {
  if (story.draft || story.country !== "US") return false;
  if (kindnessBlockReason(story)) return false;
  const lead = leadOf(story);
  if (NOT_EVERYDAY.test(lead)) return false;
  const themes = kindnessThemes(story);
  if (themes.length === 0) return false;
  const ordinary =
    themes.includes("strangers") || themes.includes("kids") || themes.includes("neighbors") || ORDINARY.test(lead);
  const people = hasPeopleTag(story) || themes.includes("community");
  if (INCLUDE.test(lead) && (ordinary || people)) return true;
  if (COPYABLE.test(lead) && (ordinary || people)) return true;
  if (GIVING.test(lead) && ordinary) return true;
  return false;
}

/** Higher means a closer match for a small act by a kid, a neighbor, or a stranger. */
export function everydayQuality(story: KindnessSource): number {
  let score = kindnessQuality(story);
  const themes = kindnessThemes(story);
  const lead = leadOf(story);
  if (themes.includes("strangers")) score += 18;
  if (themes.includes("kids")) score += 14;
  if (themes.includes("neighbors")) score += 12;
  if (ORDINARY.test(lead)) score += 16;
  if (COPYABLE.test(lead)) score += 24;
  if (INCLUDE.test(lead)) score += 28;
  if (story.kidFriendly && story.kidSummary && (story.kidQuestions?.length ?? 0) >= 2) score += 6;
  return score;
}

export function storyQualifies(story: Story, config: RakEditorConfig): boolean {
  if (config.exclude.includes(story.slug)) return false;
  return isEverydayKindness(story);
}

export function emptyRakEditorConfig(): RakEditorConfig {
  return { exclude: [], states: {}, kids: [] };
}

export function parseRakEditorConfig(value: unknown): RakEditorConfig {
  const result = editorSchema.safeParse(value);
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join(".") || "(root)"}: ${issue.message}`)
      .join("; ");
    throw new Error(`Random Acts of Kindness Day pins: ${details}`);
  }
  return result.data;
}

export function rakPinsPath(edition: RakEdition): string {
  return path.join(process.cwd(), "data", edition.pinsFile);
}

export function loadRakEditorConfig(edition: RakEdition): RakEditorConfig {
  const raw = fs.readFileSync(rakPinsPath(edition), "utf8");
  return parseRakEditorConfig(JSON.parse(raw));
}

function compareEveryday(code: string, a: Story, b: Story): number {
  const home = Number(b.state === code) - Number(a.state === code);
  if (home) return home;
  const score = everydayQuality(b) - everydayQuality(a);
  if (score) return score;
  if (a.date !== b.date) return a.date < b.date ? 1 : -1;
  return a.slug.localeCompare(b.slug);
}

function kidSafe(story: Story): boolean {
  return getKidStories([story]).length === 1;
}

export function buildRakDayHub(stories: Story[], config: RakEditorConfig, edition: RakEdition): RakDayHub {
  const pinErrors: string[] = [];
  const published = stories.filter((story) => !story.draft);
  const bySlug = new Map(published.map((story) => [story.slug, story]));
  const qualifies = (story: Story) => storyQualifies(story, config);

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
    const blocked = kindnessBlockReason(story);
    if (blocked) {
      pinErrors.push(`${code}: pinned slug ${slug} is excluded by the content filter (${blocked}).`);
      delete statePins[code];
    }
  }

  const statePick = pickStateStories({
    stories,
    pins: statePins,
    qualifies,
    quality: everydayQuality,
    compare: compareEveryday,
  });
  pinErrors.push(...statePick.pinErrors);

  const kids: RakPinnedStory[] = [];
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
    const blocked = kindnessBlockReason(story);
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
    .sort((a, b) => everydayQuality(b) - everydayQuality(a) || (a.date < b.date ? 1 : a.date > b.date ? -1 : a.slug.localeCompare(b.slug)));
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
    if (kids.length >= RAK_KIDS_MAX) break;
    kids.push({ story, pinned: false });
  }

  const days: RakChallengeDay[] = RAK_CHALLENGE.map((prompt) => {
    const date = addDays(edition.weekStart, prompt.offset);
    const story = bySlug.get(prompt.slug);
    const day: RakChallengeDay = {
      date,
      weekday: rakWeekday(date),
      title: prompt.title,
      action: prompt.action,
      slug: prompt.slug,
      story,
    };
    if (!story) {
      pinErrors.push(`challenge: ${prompt.slug} is not a published story.`);
      return day;
    }
    if (config.exclude.includes(prompt.slug)) {
      pinErrors.push(`challenge: ${prompt.slug} is on the exclude list.`);
    }
    const blocked = kindnessBlockReason(story);
    if (blocked) pinErrors.push(`challenge: ${prompt.slug} is excluded by the content filter (${blocked}).`);
    if (!qualifies(story)) pinErrors.push(`challenge: ${prompt.slug} does not qualify as everyday kindness.`);
    if (!kidSafe(story)) pinErrors.push(`challenge: ${prompt.slug} is not marked kid-friendly.`);
    if ((story.kidQuestions?.length ?? 0) < 2) {
      pinErrors.push(`challenge: ${prompt.slug} is missing discussion questions.`);
    }
    return day;
  });

  const covered = statePick.slots.filter((slot) => slot.story);
  const gaps = statePick.slots.filter((slot) => !slot.story);
  const listed = rakListedStories({ covered, kids, days });
  const latest = listed.map((story) => story.date).sort().at(-1);

  return {
    year: edition.year,
    date: edition.date,
    weekStart: edition.weekStart,
    weekEnd: edition.weekEnd,
    slots: statePick.slots,
    covered,
    gaps,
    kids,
    days,
    pinErrors,
    stories: listed,
    latest,
  };
}

export function rakListedStories(hub: Pick<RakDayHub, "covered" | "kids" | "days">): Story[] {
  const seen = new Set<string>();
  const listed: Story[] = [];
  function add(story?: Story) {
    if (!story || seen.has(story.slug)) return;
    seen.add(story.slug);
    listed.push(story);
  }
  for (const slot of hub.covered) add(slot.story);
  for (const day of hub.days) add(day.story);
  for (const item of hub.kids) add(item.story);
  return listed;
}

const cache = new Map<number, RakDayHub>();

export function getRakDayHub(year: number = currentRakYear()): RakDayHub {
  const edition = rakEdition(year);
  if (!edition) throw new Error(`No Random Acts of Kindness Day edition for ${year}.`);
  const cached = cache.get(year);
  if (process.env.NODE_ENV === "production" && cached) return cached;
  const hub = buildRakDayHub(getPublishedStories(), loadRakEditorConfig(edition), edition);
  if (hub.pinErrors.length) {
    throw new Error(`Random Acts of Kindness Day pins:\n- ${hub.pinErrors.join("\n- ")}`);
  }
  cache.set(year, hub);
  return hub;
}

export function rakDayJsonLd(hub: RakDayHub) {
  const edition = rakEdition(hub.year);
  const path = rakDayPath(hub.year);
  return listingJsonLd({
    name: rakDayTitle(hub.year),
    description: edition ? rakDayDescription(edition) : RAK_DAY_DESCRIPTION,
    path,
    crumbs: [
      { name: "Today", path: "/" },
      { name: "Random Acts of Kindness Day", path },
    ],
    stories: hub.stories,
    listLimit: 80,
  });
}

/** Where the story was filed, when the card is standing in for another state. */
export function rakCrossFileNote(slotCode: string, story: Story): string | undefined {
  if (!story.state || story.state === slotCode) return undefined;
  const home = stateName(story.state);
  const slot = getStateByCode(slotCode)?.name ?? slotCode;
  return `Reported in ${home}. Also names ${slot}.`;
}
