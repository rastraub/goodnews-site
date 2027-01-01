/**
 * 100th Day of School list at /classroom/100-good-things.
 *
 * One hundred published classroom stories, in ten groups of ten.
 * The line under each title is that story's kid summary, or its dek when
 * the summary is missing. Nothing here is rewritten.
 *
 * Editor pins and excludes live in data/100-good-things-pins.json.
 * A pin is placed in that group even when the tags would file it elsewhere.
 * An exclude wins over a pin. The rest of each group is filled at build time
 * from stories the classroom filter already accepts.
 */
import fs from "fs";
import path from "path";
import { z } from "zod";
import { monthDayInRange } from "./homepage-banner";
import { placeLabel } from "./present";
import { getPublishedStories } from "./stories";

export const HUNDRED_GOOD_THINGS_PATH = "/classroom/100-good-things";

export const HUNDRED_GOOD_THINGS_TITLE = "100 good things for the 100th day of school";

export const HUNDRED_GOOD_THINGS_DESCRIPTION =
  "100 real classroom stories for the 100th day of school, in ten groups of ten. Print a checklist, a favorite-story sheet, and a kindness grid.";

/** Shown on the kids and classroom hubs. America/Denver, every year. */
export const HUNDRED_CALLOUT_START = "01-11";
export const HUNDRED_CALLOUT_END = "02-19";

export const GOOD_THING_GROUP_SIZE = 10;

export const GOOD_THING_GROUPS = [
  { id: "animals", title: "Ten animal rescues", day: 1 },
  { id: "kids", title: "Ten kids helping", day: 2 },
  { id: "science", title: "Ten science stories", day: 3 },
  { id: "nature", title: "Ten nature stories", day: 4 },
  { id: "sports", title: "Ten sports stories", day: 5 },
  { id: "community", title: "Ten community stories", day: 6 },
  { id: "wildlife", title: "Ten wildlife comebacks", day: 7 },
  { id: "libraries", title: "Ten library stories", day: 8 },
  { id: "schools", title: "Ten school stories", day: 9 },
  { id: "heroes", title: "Ten people who helped", day: 10 },
] as const;

export type GoodThingGroupId = (typeof GOOD_THING_GROUPS)[number]["id"];

/**
 * First match wins, so a story is filed once.
 * Community is the remainder, including stories with no narrower tag.
 * Sports and science are early because those tags are scarcer.
 * Community is the broad set that is left after the narrower groups.
 */
const HOME_ORDER: readonly GoodThingGroupId[] = [
  "sports",
  "science",
  "libraries",
  "animals",
  "wildlife",
  "nature",
  "schools",
  "heroes",
  "kids",
  "community",
];

const PINS_PATH = path.join(process.cwd(), "data", "100-good-things-pins.json");

const slugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use a story slug");

const groupPins = z.array(slugSchema).max(GOOD_THING_GROUP_SIZE, `Pin at most ${GOOD_THING_GROUP_SIZE} stories in one group`);

const pinsSchema = z
  .object({
    exclude: z.array(slugSchema),
    pins: z
      .object({
        animals: groupPins,
        kids: groupPins,
        science: groupPins,
        nature: groupPins,
        sports: groupPins,
        community: groupPins,
        wildlife: groupPins,
        libraries: groupPins,
        schools: groupPins,
        heroes: groupPins,
      })
      .strict(),
  })
  .strict();

export type HundredPins = z.infer<typeof pinsSchema>;

export type GoodThingSource = {
  slug: string;
  title: string;
  dek: string;
  date: string;
  city: string;
  country: string;
  state?: string;
  alsoStates?: string[];
  place?: string;
  category: string;
  tags: readonly string[];
  sourceName: string;
  sourceUrl: string;
  kidFriendly?: boolean;
  kidSummary?: string;
  kidQuestions?: readonly string[];
  draft?: boolean;
};

export type GoodThing = {
  number: number;
  slug: string;
  title: string;
  line: string;
  date: string;
  place: string;
  city: string;
  country: string;
  state?: string;
  alsoStates: string[];
  sourceName: string;
  sourceUrl: string;
  pinned: boolean;
};

export type GoodThingGroup = {
  id: GoodThingGroupId;
  title: string;
  day: number;
  items: GoodThing[];
};

export type GoodThingsPage = {
  groups: GoodThingGroup[];
  items: GoodThing[];
  states: number;
  countries: number;
  stateCodes: string[];
  countryCodes: string[];
  latest?: string;
  pinErrors: string[];
};

const SPORTS = new Set(["youth-sports", "running", "bikes"]);
const SCIENCE = new Set(["stem", "space", "archaeology", "medical-research", "public-health"]);
const LIBRARIES = new Set(["libraries", "literacy", "little-free-libraries"]);
const ANIMALS = new Set(["animal-rescue", "pet-adoption", "dogs", "cats", "horses", "service-dogs", "therapy-animals"]);
const WILDLIFE = new Set(["wildlife-conservation", "sea-turtles", "zoos", "birds"]);
const NATURE = new Set(["parks", "trees", "rivers", "trails", "pollinators", "cleanups", "farming", "recycling"]);
const SCHOOLS = new Set(["schools", "teachers", "playgrounds", "school-lunch", "scholarships"]);
const HEROES = new Set(["first-responders", "firefighters", "police", "ems", "dispatch", "search-and-rescue"]);
const KIDS = new Set(["kids", "students"]);
const COMMUNITY = new Set([
  "kindness",
  "neighbors",
  "volunteers",
  "community-meals",
  "food-banks",
  "food-rescue",
  "community-garden",
  "toys",
  "winter-clothes",
  "festivals",
  "art",
  "music",
  "inclusion",
  "accessibility",
  "seniors",
  "housing",
  "home-repairs",
  "indigenous-communities",
]);

function hasTag(story: GoodThingSource, tags: Set<string>): boolean {
  return story.tags.some((tag) => tags.has(tag));
}

/** Same classroom filter as getKidStories, plus drafts stay off. */
export function isHundredCandidate(story: GoodThingSource): boolean {
  return Boolean(
    !story.draft && story.kidFriendly && story.kidSummary && story.kidQuestions && story.kidQuestions.length >= 2,
  );
}

export function goodThingLine(story: Pick<GoodThingSource, "kidSummary" | "dek">): string {
  return (story.kidSummary || story.dek).replace(/\s+/g, " ").trim();
}

export function matchesGoodThingGroup(id: GoodThingGroupId, story: GoodThingSource): boolean {
  switch (id) {
    case "sports":
      return hasTag(story, SPORTS);
    case "science":
      return story.category === "science" || story.category === "health-tech" || hasTag(story, SCIENCE);
    case "libraries":
      return hasTag(story, LIBRARIES);
    case "animals":
      return hasTag(story, ANIMALS);
    case "wildlife":
      return hasTag(story, WILDLIFE);
    case "nature":
      return hasTag(story, NATURE);
    case "schools":
      return hasTag(story, SCHOOLS);
    case "heroes":
      return story.category === "heroes" || hasTag(story, HEROES);
    case "kids":
      return hasTag(story, KIDS);
    case "community":
      return story.category === "community" || hasTag(story, COMMUNITY);
    default:
      return false;
  }
}

/**
 * The one group a story is filed in before pins move it.
 * Earlier groups win. A story that matches none of them is left off
 * unless an editor pins it.
 */
export function homeGroupId(story: GoodThingSource): GoodThingGroupId | undefined {
  for (const id of HOME_ORDER) {
    if (matchesGoodThingGroup(id, story)) return id;
  }
  return undefined;
}

export function hundredDayCalloutVisible(day: string): boolean {
  return monthDayInRange(day, HUNDRED_CALLOUT_START, HUNDRED_CALLOUT_END);
}

export function parseHundredPins(value: unknown): HundredPins {
  const result = pinsSchema.safeParse(value);
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join(".") || "(root)"}: ${issue.message}`)
      .join("; ");
    throw new Error(`100 good things pins: ${details}`);
  }
  return result.data;
}

export function loadHundredPins(): HundredPins {
  const raw = fs.readFileSync(PINS_PATH, "utf8");
  return parseHundredPins(JSON.parse(raw));
}

function placeKey(story: Pick<GoodThingSource, "country" | "state">): string {
  if (story.country === "US") return `US:${story.state ?? ""}`;
  return story.country;
}

function byFreshness(a: GoodThingSource, b: GoodThingSource): number {
  if (a.date !== b.date) return a.date < b.date ? 1 : -1;
  return a.slug.localeCompare(b.slug);
}

function pickFrom(
  pool: GoodThingSource[],
  usedSlugs: Set<string>,
  usedPlaces: Set<string>,
  reusePlaces: boolean,
): GoodThingSource | undefined {
  const open = pool.filter((story) => !usedSlugs.has(story.slug));
  if (!open.length) return undefined;
  const fresh = reusePlaces ? open : open.filter((story) => !usedPlaces.has(placeKey(story)));
  if (!fresh.length) return undefined;
  return fresh.slice().sort(byFreshness)[0];
}

function emptyPins(): Record<GoodThingGroupId, string[]> {
  return {
    animals: [],
    kids: [],
    science: [],
    nature: [],
    sports: [],
    community: [],
    wildlife: [],
    libraries: [],
    schools: [],
    heroes: [],
  };
}

function joinParts(parts: string[]): string {
  if (parts.length <= 1) return parts[0] ?? "";
  if (parts.length === 2) return `${parts[0]} and ${parts[1]}`;
  return `${parts.slice(0, -1).join(", ")}, and ${parts[parts.length - 1]}`;
}

export function placeCountCopy(stateCodes: readonly string[], countryCodes: readonly string[]): string {
  const dc = stateCodes.includes("DC");
  const stateCount = stateCodes.filter((code) => code !== "DC").length;
  const parts: string[] = [];
  if (stateCount) parts.push(`${stateCount} ${stateCount === 1 ? "state" : "states"}`);
  if (dc) parts.push("Washington, D.C.");
  if (countryCodes.length) parts.push(`${countryCodes.length} ${countryCodes.length === 1 ? "country" : "countries"}`);
  if (!parts.length) return "These stories do not have a place filed yet.";
  return `These stories are filed in ${joinParts(parts)}.`;
}

export function buildGoodThings(stories: GoodThingSource[], pins: HundredPins): GoodThingsPage {
  const bySlug = new Map(stories.map((story) => [story.slug, story]));
  const pinErrors: string[] = [];
  const excluded = new Set<string>();

  for (const slug of pins.exclude) {
    if (excluded.has(slug)) pinErrors.push(`exclude: ${slug} is listed twice.`);
    excluded.add(slug);
    if (!bySlug.has(slug)) pinErrors.push(`exclude: ${slug} is not a published story.`);
  }

  const pinned = emptyPins();
  const seenPins = new Set<string>();
  for (const group of GOOD_THING_GROUPS) {
    for (const slug of pins.pins[group.id]) {
      if (seenPins.has(slug)) pinErrors.push(`pins: ${slug} is pinned more than once.`);
      seenPins.add(slug);
      pinned[group.id].push(slug);
      if (excluded.has(slug)) pinErrors.push(`pins: ${slug} is also excluded.`);
      const story = bySlug.get(slug);
      if (!story) pinErrors.push(`pins: ${slug} is not a published story.`);
      else if (!isHundredCandidate(story)) pinErrors.push(`pins: ${slug} is not a classroom story.`);
    }
  }

  const blank = blankPage(pinErrors);
  if (pinErrors.length) return blank;

  const pools = new Map<GoodThingGroupId, GoodThingSource[]>(GOOD_THING_GROUPS.map((group) => [group.id, []]));
  for (const story of stories) {
    if (!isHundredCandidate(story) || excluded.has(story.slug)) continue;
    const home = homeGroupId(story);
    if (home) pools.get(home)?.push(story);
  }

  const usedSlugs = new Set<string>();
  const usedPlaces = new Set<string>();
  const chosen = new Map<GoodThingGroupId, GoodThingSource[]>(GOOD_THING_GROUPS.map((group) => [group.id, []]));

  for (const group of GOOD_THING_GROUPS) {
    const bucket = chosen.get(group.id);
    if (!bucket) continue;
    for (const slug of pinned[group.id]) {
      const story = bySlug.get(slug);
      if (!story || usedSlugs.has(slug)) continue;
      bucket.push(story);
      usedSlugs.add(slug);
      usedPlaces.add(placeKey(story));
    }
  }

  let reusePlaces = false;
  let guard = 0;
  while (GOOD_THING_GROUPS.some((group) => (chosen.get(group.id)?.length ?? 0) < GOOD_THING_GROUP_SIZE)) {
    guard += 1;
    if (guard > GOOD_THING_GROUPS.length * GOOD_THING_GROUP_SIZE * 3) break;
    let progressed = false;
    for (const group of GOOD_THING_GROUPS) {
      const bucket = chosen.get(group.id);
      const pool = pools.get(group.id);
      if (!bucket || !pool || bucket.length >= GOOD_THING_GROUP_SIZE) continue;
      const pick = pickFrom(pool, usedSlugs, usedPlaces, reusePlaces);
      if (!pick) continue;
      bucket.push(pick);
      usedSlugs.add(pick.slug);
      usedPlaces.add(placeKey(pick));
      progressed = true;
    }
    if (progressed) continue;
    if (!reusePlaces) {
      reusePlaces = true;
      continue;
    }
    break;
  }

  for (const group of GOOD_THING_GROUPS) {
    const count = chosen.get(group.id)?.length ?? 0;
    if (count !== GOOD_THING_GROUP_SIZE) {
      pinErrors.push(`${group.title} has ${count} classroom ${count === 1 ? "story" : "stories"}. It needs ${GOOD_THING_GROUP_SIZE}.`);
    }
  }
  if (pinErrors.length) return blankPage(pinErrors);

  const pinSets = new Map<GoodThingGroupId, Set<string>>(
    GOOD_THING_GROUPS.map((group) => [group.id, new Set(pinned[group.id])]),
  );
  let number = 0;
  const groups: GoodThingGroup[] = GOOD_THING_GROUPS.map((group) => {
    const bucket = chosen.get(group.id) ?? [];
    const pinSet = pinSets.get(group.id) ?? new Set<string>();
    const pinOrder = new Map(pinned[group.id].map((slug, index) => [slug, index]));
    const ordered = bucket.slice().sort((a, b) => {
      const aPin = pinSet.has(a.slug);
      const bPin = pinSet.has(b.slug);
      if (aPin !== bPin) return aPin ? -1 : 1;
      if (aPin && bPin) return (pinOrder.get(a.slug) ?? 0) - (pinOrder.get(b.slug) ?? 0);
      const place = placeLabel(a).localeCompare(placeLabel(b));
      if (place) return place;
      return a.slug.localeCompare(b.slug);
    });
    const items = ordered.map((story) => {
      number += 1;
      return toGoodThing(story, number, pinSet.has(story.slug));
    });
    return { id: group.id, title: group.title, day: group.day, items };
  });

  const items = groups.flatMap((group) => group.items);
  const counted = countPlaces(items);
  return {
    groups,
    items,
    ...counted,
    latest: items.reduce<string | undefined>((latest, item) => (!latest || item.date > latest ? item.date : latest), undefined),
    pinErrors,
  };
}

function toGoodThing(story: GoodThingSource, number: number, pinned: boolean): GoodThing {
  return {
    number,
    slug: story.slug,
    title: story.title,
    line: goodThingLine(story),
    date: story.date,
    place: placeLabel(story),
    city: story.city,
    country: story.country,
    state: story.state,
    alsoStates: story.alsoStates ?? [],
    sourceName: story.sourceName,
    sourceUrl: story.sourceUrl,
    pinned,
  };
}

function countPlaces(items: GoodThing[]): Pick<GoodThingsPage, "states" | "countries" | "stateCodes" | "countryCodes"> {
  const states = new Set<string>();
  const countries = new Set<string>();
  for (const item of items) {
    if (item.country === "US") {
      if (item.state) states.add(item.state);
      for (const extra of item.alsoStates) states.add(extra);
    } else if (item.country) {
      countries.add(item.country);
    }
  }
  const stateCodes = [...states].sort();
  const countryCodes = [...countries].sort();
  return { states: stateCodes.length, countries: countryCodes.length, stateCodes, countryCodes };
}

function blankPage(pinErrors: string[]): GoodThingsPage {
  return {
    groups: GOOD_THING_GROUPS.map((group) => ({ ...group, items: [] })),
    items: [],
    states: 0,
    countries: 0,
    stateCodes: [],
    countryCodes: [],
    pinErrors,
  };
}

let cache: GoodThingsPage | null = null;

export function getHundredGoodThings(): GoodThingsPage {
  if (process.env.NODE_ENV === "production" && cache) return cache;
  const page = buildGoodThings(getPublishedStories(), loadHundredPins());
  if (page.pinErrors.length) {
    throw new Error(`100 good things:\n- ${page.pinErrors.join("\n- ")}`);
  }
  cache = page;
  return page;
}
